import { User } from '../models/User.js';
import { Meeting } from '../models/Meeting.js';
import { MeetingParticipant } from '../models/MeetingParticipant.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeUser } from '../services/auth/tokenService.js';
import { uploadProfileImage } from '../config/cloudinary.js';
import { createAndSendOtp, verifyOtpRecord } from '../services/auth/otpService.js';
import {
  validateProfileUpdate,
  validatePasswordChange,
  validatePreferences,
} from '../validators/userValidator.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: sanitizeUser(req.user) },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  validateProfileUpdate(req.body);
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (req.body.name !== undefined) {
    user.name = req.body.name.trim();
  }

  if (req.file) {
    user.profilePicture = await uploadProfileImage(req.file.buffer);
  } else if (req.body.profilePicture !== undefined) {
    user.profilePicture = req.body.profilePicture;
  }

  // Handle email change with OTP verification
  if (req.body.email && req.body.email.toLowerCase().trim() !== user.email) {
    const newEmail = req.body.email.toLowerCase().trim();
    const exists = await User.findOne({ email: newEmail });
    if (exists) {
      throw new ApiError(409, 'Email is already in use by another account.');
    }

    if (!req.body.emailOtp) {
      await createAndSendOtp({
        email: newEmail,
        purpose: 'email-change',
        pendingData: { userId: user._id, newEmail },
      });
      await user.save();
      return res.status(200).json({
        success: true,
        requiresEmailVerification: true,
        message: 'Verification OTP sent to your new email address.',
        data: { user: sanitizeUser(user), pendingEmail: newEmail },
      });
    }

    await verifyOtpRecord({
      email: newEmail,
      otp: req.body.emailOtp,
      purpose: 'email-change',
      consume: true,
    });
    user.email = newEmail;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: sanitizeUser(user) },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  validatePasswordChange(req.body);
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  validatePreferences(req.body);
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (req.body.defaultLanguage) {
    user.defaultLanguage = req.body.defaultLanguage;
  }
  if (req.body.preferredVoice) {
    user.preferredVoice = req.body.preferredVoice;
  }
  if (req.body.translationPreferences) {
    user.translationPreferences = {
      ...user.translationPreferences.toObject?.(),
      ...user.translationPreferences,
      ...req.body.translationPreferences,
    };
  }
  if (req.body.notificationSettings) {
    user.notificationSettings = {
      ...user.notificationSettings.toObject?.(),
      ...user.notificationSettings,
      ...req.body.notificationSettings,
    };
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Preferences saved successfully.',
    data: { user: sanitizeUser(user) },
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await MeetingParticipant.deleteMany({ userId });
  await Meeting.updateMany(
    { 'participants.user': userId },
    { $addToSet: { hiddenForUsers: userId } }
  );
  await User.findByIdAndDelete(userId);

  res.status(200).json({
    success: true,
    message: 'Your account has been permanently deleted.',
  });
});
