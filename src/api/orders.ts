import type { ApiResponse, PaginatedApiResponse, Order, CreateOrderDto, UpdateOrderDto } from '@/types/index.ts';
import api from './axios.ts';

export const ordersApi = {
  findAll: () => api.get<PaginatedApiResponse<Order>>('/orders?limit=100&orderBy=createdAt:desc'),

  findById: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`),

  findByUserId: (userId: string) => api.get<PaginatedApiResponse<Order>>(`/users/${userId}/orders`),

  create: (data: CreateOrderDto) => api.post<ApiResponse<Order>>('/orders', data),

  update: (id: string, data: UpdateOrderDto) => api.put<ApiResponse<Order>>(`/orders/${id}`, data),

  remove: (id: string) => api.delete<ApiResponse<Order>>(`/orders/${id}`),
};
