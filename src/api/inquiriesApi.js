import { apiRequest } from './client';

export const inquiriesApi = {
  list() {
    return apiRequest('/inquiries');
  },

  create(data) {
    return apiRequest('/inquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateStatus(id, status) {
    return apiRequest(`/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  remove(id) {
    return apiRequest(`/inquiries/${id}`, {
      method: 'DELETE',
    });
  },
};
