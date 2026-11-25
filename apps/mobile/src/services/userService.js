import { MOCK_USER } from '../data/user';

let currentUser = { ...MOCK_USER };
const NETWORK_DELAY_MS = 250;

export const userService = {
  async getCurrentUser() {
    await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));
    return { ...currentUser };
  },

  async updateUserProfile(updates) {
    await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));
    currentUser = { ...currentUser, ...updates };
    return { ...currentUser };
  },

  async getUserAddresses() {
    await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));
    return [...currentUser.addresses];
  },
};
