import type { ApiResponse, LoginDto, User } from '@/types/index.ts'
import api from './axios.ts'

export const authApi = {
  login: (data: LoginDto) =>
    api.post<ApiResponse<User>>('/auth/login', data),

  logout: () =>
    api.delete<ApiResponse<User>>('/auth/logout'),

  getUser: () =>
    api.get<ApiResponse<User>>('/auth/user'),

  refresh: () =>
    api.post<ApiResponse<User>>('/auth/refresh'),
}
