import { apiRequest } from './client';

export const authApi = {
  login(email, password) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  me() {
    return apiRequest('/auth/me');
  },
};
