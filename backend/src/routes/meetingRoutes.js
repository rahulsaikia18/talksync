import { Router } from 'express';
import {
  createMeeting,
  joinMeeting,
  getMeetingHistory,
  getMeetingById,
  leaveMeeting,
  endMeeting,
  deleteMeetingHistory,
} from '../controllers/meetingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/create', createMeeting);
router.post('/join', joinMeeting);
router.get('/history', getMeetingHistory);
router.delete('/history/:id', deleteMeetingHistory);
router.get('/:meetingId', getMeetingById);
router.post('/:meetingId/leave', leaveMeeting);
router.post('/:meetingId/end', endMeeting);

export default router;
