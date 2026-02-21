export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string | string[]>
}

export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  page: number
  limit: number
  totalCount: number
}

export interface ApiErrorResponse {
  timestamp: string
  path: string
  success: false
  message: string
  data: null
  errors: Record<string, string[]>
}
