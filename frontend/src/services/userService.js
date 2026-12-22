import api from './api';

export const userService = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => {
    if (payload instanceof FormData) {
      return api
        .put('/users/profile', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((r) => r.data);
    }
    return api.put('/users/profile', payload).then((r) => r.data);
  },
  changePassword: (data) => api.put('/users/password', data).then((r) => r.data),
  updatePreferences: (data) => api.put('/users/preferences', data).then((r) => r.data),
  deleteAccount: () => api.delete('/users/account').then((r) => r.data),
};
