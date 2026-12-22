import { ApiError } from '../utils/ApiError.js';

export const validateContactMessage = (body) => {
  const { name, email, subject, message } = body;
  if (!name || name.trim().length < 2) {
    throw new ApiError(400, 'Name must be at least 2 characters.');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new ApiError(400, 'Valid email is required.');
  }
  if (!subject || subject.trim().length < 3) {
    throw new ApiError(400, 'Subject must be at least 3 characters.');
  }
  if (!message || message.trim().length < 10) {
    throw new ApiError(400, 'Message must be at least 10 characters.');
  }
};
