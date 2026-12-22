import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { OTP } from '../../models/OTP.js';
import { sendEmail } from '../../config/mail.js';
import { ApiError } from '../../utils/ApiError.js';

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

export const generateOtpCode = () => {
  return String(crypto.randomInt(100000, 999999));
};

export const createAndSendOtp = async ({ email, purpose, pendingData = null }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const otpCode = generateOtpCode();
  const otpHash = await bcrypt.hash(otpCode, 10);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Invalidate previous unverified OTPs for the same email & purpose
  await OTP.deleteMany({ email: normalizedEmail, purpose });

  await OTP.create({
    email: normalizedEmail,
    otpHash,
    purpose,
    pendingData,
    expiresAt,
    attempts: 0,
    verified: false,
  });

  const purposeLabel =
    purpose === 'register'
      ? 'Verify your TalkSync AI account'
      : purpose === 'reset-password'
        ? 'Reset your TalkSync AI password'
        : 'Verify your new email address';

  await sendEmail({
    to: normalizedEmail,
    subject: `${purposeLabel} — Code: ${otpCode}`,
    text: `Your TalkSync AI verification code is ${otpCode}. It expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #0f172a;">TalkSync AI</h2>
        <p style="color: #475569; font-size: 15px;">${purposeLabel}</p>
        <div style="margin: 24px 0; padding: 16px; background: #f1f5f9; border-radius: 8px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #2563eb;">
          ${otpCode}
        </div>
        <p style="color: #64748b; font-size: 13px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes and can only be used once.</p>
      </div>
    `,
  });

  return { expiresAt };
};

export const verifyOtpRecord = async ({ email, otp, purpose, consume = true }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const record = await OTP.findOne({ email: normalizedEmail, purpose }).sort({ createdAt: -1 });

  if (!record) {
    throw new ApiError(400, 'OTP not found or expired. Please request a new code.');
  }

  if (record.verified) {
    throw new ApiError(400, 'This OTP has already been used.');
  }

  if (record.expiresAt < new Date()) {
    await OTP.deleteOne({ _id: record._id });
    throw new ApiError(400, 'OTP has expired. Please request a new code.');
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    throw new ApiError(429, 'Too many invalid OTP attempts. Please request a new code.');
  }

  const isMatch = await bcrypt.compare(String(otp).trim(), record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    await record.save();
    throw new ApiError(400, 'Invalid verification code.');
  }

  if (consume) {
    record.verified = true;
    await record.save();
  }

  return record;
};
