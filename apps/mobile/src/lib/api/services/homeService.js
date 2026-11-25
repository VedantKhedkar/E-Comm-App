import { apiClient } from '../client.js';
import { mapApiHomeToMobile } from '../mappers.js';

export const homeService = {
  async getHome() {
    const res = await apiClient('/home');
    const data = res.data || res;
    return mapApiHomeToMobile(data);
  },
};
