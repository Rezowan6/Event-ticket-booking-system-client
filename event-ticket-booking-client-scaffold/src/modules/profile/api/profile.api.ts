import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type { PublicUser } from '@/shared/types/domain.types';

export interface UpdateMyProfileRequest { name: string }

export const profileApi = {
  getMe() {
    return apiRequest<PublicUser>({ method: 'GET', url: API_ENDPOINTS.users.me });
  },
  updateMe(payload: UpdateMyProfileRequest) {
    return apiRequest<PublicUser>({ method: 'PATCH', url: API_ENDPOINTS.users.me, data: payload });
  },
};
