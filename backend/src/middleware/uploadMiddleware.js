import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const memoryStorage = multer.memoryStorage();

export const uploadAudio = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per chunk
  },
});

export const uploadImage = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB profile picture
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new ApiError(400, 'Only image files are allowed.'));
    }
    cb(null, true);
  },
});
