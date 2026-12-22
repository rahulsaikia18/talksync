import crypto from 'crypto';
import { Meeting } from '../../models/Meeting.js';
import { MeetingParticipant } from '../../models/MeetingParticipant.js';
import { ApiError } from '../../utils/ApiError.js';

export const generateMeetingId = () => {
  const part = () => crypto.randomBytes(2).toString('hex').slice(0, 3);
  return `${part()}-${part()}-${part()}`;
};

export const createMeetingRoom = async ({ user, title }) => {
  let meetingId = generateMeetingId();
  while (await Meeting.exists({ meetingId })) {
    meetingId = generateMeetingId();
  }

  const meeting = await Meeting.create({
    meetingId,
    title: title?.trim() || 'TalkSync AI Meeting',
    createdBy: user._id,
    participants: [
      {
        user: user._id,
        name: user.name,
        speakingLanguage: user.defaultLanguage || 'en',
        listeningLanguage: user.defaultLanguage || 'en',
        joinedAt: new Date(),
      },
    ],
    status: 'waiting',
    startTime: new Date(),
  });

  await MeetingParticipant.create({
    meetingId,
    userId: user._id,
    displayName: user.name,
    speakingLanguage: user.defaultLanguage || 'en',
    listeningLanguage: user.defaultLanguage || 'en',
    joinedAt: new Date(),
  });

  return meeting;
};

export const joinMeetingRoom = async ({
  meetingId,
  user,
  displayName,
  speakingLanguage,
  listeningLanguage,
}) => {
  const meeting = await Meeting.findOne({ meetingId });
  if (!meeting) {
    throw new ApiError(404, 'Meeting not found. Please check the meeting ID.');
  }
  if (meeting.status === 'ended') {
    throw new ApiError(400, 'This meeting has already ended.');
  }

  const activeParticipants = meeting.participants.filter((p) => !p.leftAt);
  const existingIndex = meeting.participants.findIndex(
    (p) => String(p.user) === String(user._id)
  );

  // Enforce strict 2-participant maximum
  if (existingIndex === -1 && activeParticipants.length >= 2) {
    throw new ApiError(403, 'Meeting is full. Maximum of 2 participants allowed.');
  }
  if (
    existingIndex !== -1 &&
    meeting.participants[existingIndex].leftAt &&
    activeParticipants.length >= 2
  ) {
    throw new ApiError(403, 'Meeting is full. Maximum of 2 participants allowed.');
  }

  const speakLang = speakingLanguage || user.defaultLanguage || 'en';
  const listenLang = listeningLanguage || user.defaultLanguage || 'en';
  const nameToUse = displayName?.trim() || user.name;

  if (existingIndex !== -1) {
    meeting.participants[existingIndex].name = nameToUse;
    meeting.participants[existingIndex].speakingLanguage = speakLang;
    meeting.participants[existingIndex].listeningLanguage = listenLang;
    meeting.participants[existingIndex].leftAt = null;
    meeting.participants[existingIndex].joinedAt = new Date();
  } else {
    meeting.participants.push({
      user: user._id,
      name: nameToUse,
      speakingLanguage: speakLang,
      listeningLanguage: listenLang,
      joinedAt: new Date(),
      leftAt: null,
    });
  }

  if (meeting.participants.filter((p) => !p.leftAt).length >= 2) {
    meeting.status = 'active';
  }

  await meeting.save();

  await MeetingParticipant.findOneAndUpdate(
    { meetingId, userId: user._id },
    {
      displayName: nameToUse,
      speakingLanguage: speakLang,
      listeningLanguage: listenLang,
      joinedAt: new Date(),
      leftAt: null,
    },
    { upsert: true, new: true }
  );

  return meeting;
};

export const leaveMeetingRoom = async ({ meetingId, userId }) => {
  const meeting = await Meeting.findOne({ meetingId });
  if (!meeting) return null;

  const participant = meeting.participants.find(
    (p) => String(p.user) === String(userId)
  );
  if (participant && !participant.leftAt) {
    participant.leftAt = new Date();
  }

  const remaining = meeting.participants.filter((p) => !p.leftAt);
  if (remaining.length === 0 && meeting.status !== 'ended') {
    meeting.status = 'ended';
    meeting.endTime = new Date();
    meeting.duration = Math.max(
      1,
      Math.round((meeting.endTime.getTime() - meeting.startTime.getTime()) / 1000)
    );
  }

  await meeting.save();
  await MeetingParticipant.updateOne(
    { meetingId, userId },
    { $set: { leftAt: new Date() } }
  );

  return meeting;
};

export const endMeetingRoom = async ({ meetingId, userId }) => {
  const meeting = await Meeting.findOne({ meetingId });
  if (!meeting) {
    throw new ApiError(404, 'Meeting not found.');
  }

  const isParticipant = meeting.participants.some(
    (p) => String(p.user) === String(userId)
  );
  if (String(meeting.createdBy) !== String(userId) && !isParticipant) {
    throw new ApiError(403, 'You are not authorized to end this meeting.');
  }

  if (meeting.status !== 'ended') {
    const now = new Date();
    meeting.status = 'ended';
    meeting.endTime = now;
    meeting.duration = Math.max(
      1,
      Math.round((now.getTime() - meeting.startTime.getTime()) / 1000)
    );
    meeting.participants.forEach((p) => {
      if (!p.leftAt) p.leftAt = now;
    });
    await meeting.save();

    await MeetingParticipant.updateMany(
      { meetingId, leftAt: null },
      { $set: { leftAt: now } }
    );
  }

  return meeting;
};
