import { ApiError } from '../utils/ApiError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegister = (body) => {
  const { name, email, password, confirmPassword } = body;
  if (!name || name.trim().length < 2) {
    throw new ApiError(400, 'Full name must be at least 2 characters.');
  }
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters long.');
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match.');
  }
};

export const validateLogin = (body) => {
  const { email, password } = body;
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }
  if (!password) {
    throw new ApiError(400, 'Password is required.');
  }
};

export const validateOtpPayload = (body) => {
  const { email, otp } = body;
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    throw new ApiError(400, 'Valid email is required.');
  }
  if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
    throw new ApiError(400, 'Please enter a valid 6-digit OTP.');
  }
};

export const validateResetPassword = (body) => {
  const { email, otp, newPassword, confirmPassword } = body;
  validateOtpPayload({ email, otp });
  if (!newPassword || newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters.');
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    throw new ApiError(400, 'Passwords do not match.');
  }
};
