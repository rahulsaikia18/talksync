import { ContactMessage } from '../models/ContactMessage.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateContactMessage } from '../validators/contactValidator.js';

export const submitContact = asyncHandler(async (req, res) => {
  validateContactMessage(req.body);
  const { name, email, subject, message } = req.body;

  const entry = await ContactMessage.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting TalkSync AI. We have received your message.',
    data: { id: entry._id },
  });
});
