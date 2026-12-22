import { Meeting } from '../models/Meeting.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateJoinMeeting } from '../validators/meetingValidator.js';
import {
  createMeetingRoom,
  joinMeetingRoom,
  leaveMeetingRoom,
  endMeetingRoom,
} from '../services/meeting/meetingService.js';

export const createMeeting = asyncHandler(async (req, res) => {
  const meeting = await createMeetingRoom({
    user: req.user,
    title: req.body.title,
  });

  res.status(201).json({
    success: true,
    message: 'Meeting room created.',
    data: { meeting },
  });
});

export const joinMeeting = asyncHandler(async (req, res) => {
  validateJoinMeeting(req.body);
  const { meetingId, displayName, speakingLanguage, listeningLanguage } = req.body;

  const meeting = await joinMeetingRoom({
    meetingId: meetingId.trim(),
    user: req.user,
    displayName,
    speakingLanguage,
    listeningLanguage,
  });

  res.status(200).json({
    success: true,
    message: 'Joined meeting successfully.',
    data: { meeting },
  });
});

export const getMeetingHistory = asyncHandler(async (req, res) => {
  const { search = '', date = '', sort = 'newest' } = req.query;
  const userId = req.user._id;

  const query = {
    $or: [{ createdBy: userId }, { 'participants.user': userId }],
    hiddenForUsers: { $ne: userId },
  };

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$and = [
      {
        $or: [
          { meetingId: regex },
          { title: regex },
          { 'participants.name': regex },
        ],
      },
    ];
  }

  if (date) {
    const start = new Date(date);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      query.startTime = { $gte: start, $lt: end };
    }
  }

  const sortDir = sort === 'oldest' ? 1 : -1;
  const meetings = await Meeting.find(query)
    .sort({ startTime: sortDir })
    .limit(100)
    .lean();

  const totalMeetings = meetings.length;
  const totalDuration = meetings.reduce((acc, m) => acc + (m.duration || 0), 0);

  res.status(200).json({
    success: true,
    data: {
      meetings,
      stats: {
        totalMeetings,
        totalDuration,
      },
    },
  });
});

export const getMeetingById = asyncHandler(async (req, res) => {
  const { meetingId } = req.params;
  const meeting = await Meeting.findOne({ meetingId }).lean();
  if (!meeting) {
    throw new ApiError(404, 'Meeting not found.');
  }

  res.status(200).json({
    success: true,
    data: { meeting },
  });
});

export const leaveMeeting = asyncHandler(async (req, res) => {
  const { meetingId } = req.params;
  const meeting = await leaveMeetingRoom({
    meetingId,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: 'Left meeting.',
    data: { meeting },
  });
});

export const endMeeting = asyncHandler(async (req, res) => {
  const { meetingId } = req.params;
  const meeting = await endMeetingRoom({
    meetingId,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: 'Meeting ended.',
    data: { meeting },
  });
});

export const deleteMeetingHistory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const meeting = await Meeting.findById(id);
  if (!meeting) {
    throw new ApiError(404, 'Meeting record not found.');
  }

  const isMember =
    String(meeting.createdBy) === String(req.user._id) ||
    meeting.participants.some((p) => String(p.user) === String(req.user._id));

  if (!isMember) {
    throw new ApiError(403, 'Not authorized to remove this meeting history.');
  }

  await Meeting.updateOne(
    { _id: id },
    { $addToSet: { hiddenForUsers: req.user._id } }
  );

  res.status(200).json({
    success: true,
    message: 'Meeting removed from your personal history.',
  });
});
