import jwt from 'jsonwebtoken';
import env from '../../config/env.js';

export const signAuthToken = (userId, rememberMe = true) => {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: rememberMe ? env.jwtExpiresIn : '12h',
  });
};

export const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  profilePicture: user.profilePicture,
  isVerified: user.isVerified,
  defaultLanguage: user.defaultLanguage,
  preferredVoice: user.preferredVoice,
  translationPreferences: user.translationPreferences,
  notificationSettings: user.notificationSettings,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
