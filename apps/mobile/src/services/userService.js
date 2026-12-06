import { profileService } from '../lib/api/services/profileService';

export const userService = {
  async getCurrentUser() {
    return profileService.getProfile();
  },
};
