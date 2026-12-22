import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { OTP } from '../models/OTP.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  validateRegister,
  validateLogin,
  validateOtpPayload,
  validateResetPassword,
} from '../validators/authValidator.js';
import { createAndSendOtp, verifyOtpRecord } from '../services/auth/otpService.js';
import { signAuthToken, sanitizeUser } from '../services/auth/tokenService.js';

export const register = asyncHandler(async (req, res) => {
  validateRegister(req.body);
  const { name, email, password, defaultLanguage } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  // Hash password now and store in pending OTP record so account is created only after verification
  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const { expiresAt } = await createAndSendOtp({
    email: normalizedEmail,
    purpose: 'register',
    pendingData: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      defaultLanguage: defaultLanguage || 'en',
    },
  });

  res.status(200).json({
    success: true,
    message: 'Verification OTP sent to your email address.',
    data: { email: normalizedEmail, expiresAt },
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  validateOtpPayload(req.body);
  const { email, otp } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const otpRecord = await verifyOtpRecord({
    email: normalizedEmail,
    otp,
    purpose: 'register',
    consume: true,
  });

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'Account already verified. Please log in.');
  }

  if (!otpRecord.pendingData) {
    throw new ApiError(400, 'Registration session expired. Please register again.');
  }

  // Insert directly with pre-hashed password
  const user = await User.collection.insertOne({
    name: otpRecord.pendingData.name,
    email: normalizedEmail,
    password: otpRecord.pendingData.passwordHash,
    profilePicture: '',
    isVerified: true,
    defaultLanguage: otpRecord.pendingData.defaultLanguage || 'en',
    preferredVoice: 'alloy',
    translationPreferences: {
      enableVoiceTranslation: true,
      enableTranslatedSubtitles: true,
      enableOriginalSubtitles: true,
      voiceSpeed: 1.0,
    },
    notificationSettings: {
      emailUpdates: true,
      meetingAlerts: true,
      soundEffects: true,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  await OTP.deleteMany({ email: normalizedEmail, purpose: 'register' });

  const createdUser = await User.findById(user.insertedId);
  const token = signAuthToken(createdUser._id, true);

  res.status(201).json({
    success: true,
    message: 'Email verified and account created successfully.',
    data: {
      token,
      user: sanitizeUser(createdUser),
    },
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email, purpose = 'register' } = req.body;
  if (!email) {
    throw new ApiError(400, 'Email is required.');
  }
  const normalizedEmail = email.toLowerCase().trim();

  if (purpose === 'register') {
    const existingOtp = await OTP.findOne({ email: normalizedEmail, purpose: 'register' });
    if (!existingOtp || !existingOtp.pendingData) {
      throw new ApiError(400, 'No pending registration found. Please register again.');
    }
    const { expiresAt } = await createAndSendOtp({
      email: normalizedEmail,
      purpose: 'register',
      pendingData: existingOtp.pendingData,
    });
    return res.status(200).json({
      success: true,
      message: 'A new verification OTP has been sent to your email.',
      data: { email: normalizedEmail, expiresAt },
    });
  }

  if (purpose === 'reset-password') {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new ApiError(404, 'No account found with this email.');
    }
    const { expiresAt } = await createAndSendOtp({
      email: normalizedEmail,
      purpose: 'reset-password',
    });
    return res.status(200).json({
      success: true,
      message: 'A new password reset OTP has been sent to your email.',
      data: { email: normalizedEmail, expiresAt },
    });
  }

  throw new ApiError(400, 'Invalid OTP purpose.');
});

export const login = asyncHandler(async (req, res) => {
  validateLogin(req.body);
  const { email, password, rememberMe = true } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isVerified) {
    throw new ApiError(403, 'Please verify your email before logging in.');
  }

  const token = signAuthToken(user._id, rememberMe);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, 'Email is required.');
  }
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new ApiError(404, 'No account found with this email address.');
  }

  const { expiresAt } = await createAndSendOtp({
    email: normalizedEmail,
    purpose: 'reset-password',
  });

  res.status(200).json({
    success: true,
    message: 'Password reset OTP sent to your email.',
    data: { email: normalizedEmail, expiresAt },
  });
});

export const verifyResetOtp = asyncHandler(async (req, res) => {
  validateOtpPayload(req.body);
  const { email, otp } = req.body;

  await verifyOtpRecord({
    email,
    otp,
    purpose: 'reset-password',
    consume: false,
  });

  res.status(200).json({
    success: true,
    message: 'OTP verified. You can now set a new password.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  validateResetPassword(req.body);
  const { email, otp, newPassword } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  await verifyOtpRecord({
    email: normalizedEmail,
    otp,
    purpose: 'reset-password',
    consume: true,
  });

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.password = newPassword;
  await user.save();
  await OTP.deleteMany({ email: normalizedEmail, purpose: 'reset-password' });

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});
