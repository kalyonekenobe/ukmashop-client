import type {
  ApiResponse,
  PaginatedApiResponse,
  User,
  CreateUserDto,
  UpdateUserDto,
  UserFilters,
} from '@/types/index.ts'
import api from './axios.ts'

export const usersApi = {
  findAll: (filters?: UserFilters) =>
    api.get<PaginatedApiResponse<User>>('/users', { params: filters }),

  findById: (id: string) =>
    api.get<ApiResponse<User>>(`/users/${id}`),

  create: (data: CreateUserDto) =>
    api.post<ApiResponse<User>>('/users', data),

  update: (id: string, data: UpdateUserDto) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data),

  remove: (id: string) =>
    api.delete<ApiResponse<User>>(`/users/${id}`),
}
