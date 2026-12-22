import { ApiError } from '../utils/ApiError.js';
import { isValidLanguageCode } from '../utils/languages.js';

export const validateProfileUpdate = (body) => {
  if (body.name !== undefined && body.name.trim().length < 2) {
    throw new ApiError(400, 'Full name must be at least 2 characters.');
  }
  if (body.email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }
};

export const validatePasswordChange = (body) => {
  const { currentPassword, newPassword, confirmPassword } = body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters.');
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    throw new ApiError(400, 'New passwords do not match.');
  }
};

export const validatePreferences = (body) => {
  if (body.defaultLanguage && !isValidLanguageCode(body.defaultLanguage)) {
    throw new ApiError(400, 'Unsupported default language.');
  }
  if (body.translationPreferences?.voiceSpeed !== undefined) {
    const speed = Number(body.translationPreferences.voiceSpeed);
    if (Number.isNaN(speed) || speed < 0.75 || speed > 1.5) {
      throw new ApiError(400, 'Voice speed must be between 0.75 and 1.5.');
    }
  }
};
