import { client } from '../client.js';
import {
  mapCampaignFromApi,
  mapCampaignToApi,
} from '../mappers.js';

export const campaignService = {
  /**
   * List all campaigns
   */
  async getCampaigns(params = {}) {
    const res = await client.get('/admin/campaigns');
    const items = res?.data || res || [];
    return items.map(mapCampaignFromApi);
  },

  /**
   * Get single campaign by ID
   */
  async getCampaign(id) {
    const res = await client.get(`/admin/campaigns/${id}`);
    const item = res?.data || res;
    return mapCampaignFromApi(item);
  },

  /**
   * Create campaign
   */
  async createCampaign(data) {
    const payload = mapCampaignToApi(data);
    const res = await client.post('/admin/campaigns', payload);
    const item = res?.data || res;
    return mapCampaignFromApi(item);
  },

  /**
   * Update campaign
   */
  async updateCampaign(id, data) {
    const payload = mapCampaignToApi(data);
    const res = await client.put(`/admin/campaigns/${id}`, payload);
    const item = res?.data || res;
    return mapCampaignFromApi(item);
  },

  /**
   * Toggle campaign status (ACTIVE / INACTIVE)
   */
  async toggleCampaignStatus(id, isActive) {
    const status = isActive ? 'ACTIVE' : 'INACTIVE';
    const res = await client.patch(`/admin/campaigns/${id}/status`, { status });
    const item = res?.data || res;
    return mapCampaignFromApi(item);
  },
};

export default campaignService;
