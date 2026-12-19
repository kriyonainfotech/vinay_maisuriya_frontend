import { apiRequest } from './client';
import { submitAppointment } from './razorpayCheckout';

export const appointmentsApi = {
  list(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'All') params.set('status', filters.status);
    if (filters.serviceType && filters.serviceType !== 'All') {
      params.set('serviceType', filters.serviceType);
    }
    if (filters.date) params.set('date', filters.date);
    if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());

    const query = params.toString();
    return apiRequest(`/appointments${query ? `?${query}` : ''}`);
  },

  getBookedSlots(date, excludeId = '') {
    const params = new URLSearchParams({ date });
    if (excludeId) params.set('excludeId', excludeId);
    return apiRequest(`/appointments/booked-slots?${params.toString()}`);
  },

  getCourseSession(programId) {
    return apiRequest('/appointments/course-session?' + new URLSearchParams({ programId }), { cache: 'no-store' });
  },

  create: submitAppointment,

  update(id, data) {
    return apiRequest(`/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  remove(id) {
    return apiRequest(`/appointments/${id}`, {
      method: 'DELETE',
    });
  },
};
