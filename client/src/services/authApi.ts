import { apiClient } from './apiClient';
import { User } from '../types';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  avatar?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface AuthResponseData {
  user: User;
  token: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponseData>('/auth/register', payload),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponseData>('/auth/login', payload),

  logout: () => apiClient.post<null>('/auth/logout'),

  getMe: () => apiClient.get<{ user: User }>('/auth/me'),

  updateProfile: (payload: UpdateProfilePayload) =>
    apiClient.patch<{ user: User }>('/auth/profile', payload),

  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.patch<null>('/auth/password', payload),
};
