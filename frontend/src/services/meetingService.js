import api from './api';

export const meetingService = {
  createMeeting: (data = {}) => api.post('/meetings/create', data).then((r) => r.data),
  joinMeeting: (data) => api.post('/meetings/join', data).then((r) => r.data),
  getMeetingById: (meetingId) => api.get(`/meetings/${meetingId}`).then((r) => r.data),
  leaveMeeting: (meetingId) => api.post(`/meetings/${meetingId}/leave`).then((r) => r.data),
  endMeeting: (meetingId) => api.post(`/meetings/${meetingId}/end`).then((r) => r.data),
  getHistory: (params = {}) => api.get('/meetings/history', { params }).then((r) => r.data),
  deleteHistory: (id) => api.delete(`/meetings/history/${id}`).then((r) => r.data),
};
