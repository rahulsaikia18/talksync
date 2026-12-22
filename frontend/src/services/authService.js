import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  verifyEmail: (data) => api.post('/auth/verify-email', data).then((r) => r.data),
  resendOtp: (data) => api.post('/auth/resend-otp', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  verifyResetOtp: (data) => api.post('/auth/verify-reset-otp', data).then((r) => r.data),
  resetPassword: (data) => api.post('/auth/reset-password', data).then((r) => r.data),
};
