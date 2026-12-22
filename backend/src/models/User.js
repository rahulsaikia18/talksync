import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    profilePicture: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    defaultLanguage: {
      type: String,
      default: 'en',
    },
    preferredVoice: {
      type: String,
      default: 'female',
    },
    translationPreferences: {
      enableVoiceTranslation: { type: Boolean, default: true },
      enableTranslatedSubtitles: { type: Boolean, default: true },
      enableOriginalSubtitles: { type: Boolean, default: true },
      voiceSpeed: { type: Number, default: 1.0, min: 0.75, max: 1.5 },
    },
    notificationSettings: {
      emailUpdates: { type: Boolean, default: true },
      meetingAlerts: { type: Boolean, default: true },
      soundEffects: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);
