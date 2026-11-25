import { client } from '../client.js';

export const uploadService = {
  /**
   * Upload an image file to backend storage
   * @param {File | Blob} file - Image file
   * @returns {Promise<{ url: string, filename: string, size: number, mimeType: string }>}
   */
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await client.upload('/admin/uploads', formData);
    return res?.data || res;
  },
};

export default uploadService;
