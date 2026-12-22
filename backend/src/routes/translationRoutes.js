import { Router } from 'express';
import { transcribe, translate, synthesize } from '../controllers/translationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadAudio } from '../middleware/uploadMiddleware.js';
import { translationLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect, translationLimiter);

router.post('/transcribe', uploadAudio.single('audio'), transcribe);
router.post('/translate', translate);
router.post('/synthesize', synthesize);

export default router;
