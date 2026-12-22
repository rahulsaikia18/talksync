import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: envPath });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: (process.env.MONGODB_URI || 'mongodb://localhost:27017/talksync').trim(),
  jwtSecret: (process.env.JWT_SECRET || 'dev_talksync_secret_change_me').trim(),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d').trim(),
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  smtpHost: (process.env.SMTP_HOST || '').trim(),
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: (process.env.SMTP_USER || '').trim(),
  smtpPass: (process.env.SMTP_PASS || '').trim(),
  ttsApiKey: (process.env.TTS_API_KEY || '').trim(),
  ttsProvider: (process.env.TTS_PROVIDER || 'elevenlabs').trim().toLowerCase(),
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').trim(),
  cloudinaryCloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  cloudinaryApiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
  cloudinaryApiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
};

console.log(
  `[Config] Loaded .env from ${envPath} | GROQ_API_KEY: ${env.groqApiKey ? 'configured' : 'MISSING'} | TTS_PROVIDER: ${env.ttsProvider} | TTS_API_KEY: ${env.ttsApiKey ? 'configured' : 'MISSING (browser fallback)'}`
);

export default env;
