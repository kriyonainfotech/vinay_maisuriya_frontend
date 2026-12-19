import { apiRequest } from './client';

export const siteContentApi = {
  get() {
    return apiRequest('/site-content', { cache: 'no-store' });
  },

  update(content) {
    return apiRequest('/site-content', {
      method: 'PUT',
      body: JSON.stringify(content),
    });
  },

  reset() {
    return apiRequest('/site-content/reset', {
      method: 'POST',
    });
  },

  uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/site-content/upload', {
      method: 'POST',
      body: formData,
    });
  },

  uploadVideo(file) {
    const formData = new FormData();
    formData.append('video', file);
    return apiRequest('/site-content/upload-video', {
      method: 'POST',
      body: formData,
    });
  },
};
