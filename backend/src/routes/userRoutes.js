import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  updatePreferences,
  deleteAccount,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', uploadImage.single('profilePicture'), updateProfile);
router.put('/password', changePassword);
router.put('/preferences', updatePreferences);
router.delete('/account', deleteAccount);

export default router;
