import { apiClient } from './apiClient';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  ProfileDto,
  UserDto,
  AddressDto,
  AddressRequest,
} from '@/types/api';

export const authService = {
  async login(request: LoginRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/api/auth/login', request);
    if (typeof window !== 'undefined') {
      localStorage.setItem('mes_access_token', res.accessToken);
      localStorage.setItem('mes_refresh_token', res.refreshToken);
      localStorage.setItem('mes_user', JSON.stringify(res.user));
    }
    return res;
  },

  async register(request: RegisterRequest): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/api/auth/register', request);
    if (typeof window !== 'undefined') {
      localStorage.setItem('mes_access_token', res.accessToken);
      localStorage.setItem('mes_refresh_token', res.refreshToken);
      localStorage.setItem('mes_user', JSON.stringify(res.user));
    }
    return res;
  },

  async logout(): Promise<void> {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('mes_refresh_token') : null;
    if (refreshToken) {
      try {
        await apiClient.post('/api/auth/logout', { refreshToken });
      } catch {
        // ignore logout errors
      }
    }
    apiClient.clearTokens();
  },

  async getProfile(): Promise<ProfileDto> {
    return apiClient.get<ProfileDto>('/api/me');
  },

  async updateProfile(fullName: string, phone: string): Promise<ProfileDto> {
    return apiClient.put<ProfileDto>('/api/me', { fullName, phone });
  },

  // Addresses
  async getAddresses(): Promise<AddressDto[]> {
    return apiClient.get<AddressDto[]>('/api/me/addresses');
  },

  async addAddress(request: AddressRequest): Promise<AddressDto> {
    return apiClient.post<AddressDto>('/api/me/addresses', request);
  },

  async updateAddress(id: string, request: AddressRequest): Promise<void> {
    return apiClient.put(`/api/me/addresses/${id}`, request);
  },

  async deleteAddress(id: string): Promise<void> {
    return apiClient.delete(`/api/me/addresses/${id}`);
  },

  async setDefaultAddress(id: string): Promise<void> {
    return apiClient.put(`/api/me/addresses/${id}/default`);
  },
};
