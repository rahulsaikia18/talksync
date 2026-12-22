import { ApiError } from '../utils/ApiError.js';

export const validateJoinMeeting = (body) => {
  const { meetingId } = body;
  if (!meetingId || String(meetingId).trim().length < 4) {
    throw new ApiError(400, 'A valid meeting ID is required.');
  }
};
