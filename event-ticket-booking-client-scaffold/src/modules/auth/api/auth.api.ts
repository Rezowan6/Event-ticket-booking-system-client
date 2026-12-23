import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';
import type {
  AuthSessionData,
  GoogleLoginRequest,
  LoginRequest,
  LogoutResponse,
  PublicUser,
  RegisterRequest,
} from '@/shared/types/domain.types';

export const authApi = {
  register(payload: RegisterRequest) {
    return apiRequest<PublicUser>({
      method: 'POST',
      url: API_ENDPOINTS.auth.register,
      data: payload,
    });
  },

  login(payload: LoginRequest) {
    return apiRequest<AuthSessionData>({
      method: 'POST',
      url: API_ENDPOINTS.auth.login,
      data: payload,
    });
  },

  googleLogin(payload: GoogleLoginRequest) {
    return apiRequest<AuthSessionData>({
      method: 'POST',
      url: API_ENDPOINTS.auth.google,
      data: payload,
    });
  },

  refresh() {
    return apiRequest<AuthSessionData>({
      method: 'POST',
      url: API_ENDPOINTS.auth.refresh,
    });
  },

  logout() {
    return apiRequest<LogoutResponse>({
      method: 'POST',
      url: API_ENDPOINTS.auth.logout,
    });
  },

  me() {
    return apiRequest<PublicUser>({
      method: 'GET',
      url: API_ENDPOINTS.auth.me,
    });
  },
};
