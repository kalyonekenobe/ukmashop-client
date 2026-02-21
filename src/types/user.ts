export type UserRole = 'User' | 'Admin' | 'Manager'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  role: UserRole
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface CreateUserDto {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
  role?: UserRole
}

export interface UpdateUserDto {
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
  role?: UserRole
}

export interface UserFilters {
  ids?: string[]
  emails?: string[]
  firstNames?: string[]
  lastNames?: string[]
  emailContains?: string
  firstNameContains?: string
  lastNameContains?: string
  phoneContains?: string
  orderBy?: string
  page?: number
  limit?: number
  roles?: UserRole[]
}
