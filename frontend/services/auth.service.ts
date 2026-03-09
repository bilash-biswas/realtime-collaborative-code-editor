import { api } from './api';
import { AuthResponse, LoginDto, RegisterDto } from '@/models/auth.model';

export const authService = {
  register: (dto: RegisterDto) =>
    api.post<AuthResponse>('/auth/register', dto).then((r) => r.data),

  login: (dto: LoginDto) =>
    api.post<AuthResponse>('/auth/login', dto).then((r) => r.data),

  logout: () => api.post('/auth/logout').then((r) => r.data),
};
