export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'

export interface Product {
  id: string
  name: string
  skuNumber: string
  createdAt: string
  updatedAt: string
}

export interface ProductToOrder {
  productId: string
  orderId: string
  quantity: number
  price: string
  createdAt: string
  updatedAt: string
  product?: Product
  order?: Order
}

export interface Order {
  id: string
  userId: string
  status: OrderStatus
  tax: string
  shippingCost: string
  shippingAddress: string
  billingAddress: string
  notes: string | null
  trackingNumber: string | null
  estimatedDelivery: string
  createdAt: string
  updatedAt: string
  products?: ProductToOrder[]
}

export interface CreateOrderProductDto {
  productId: string
  quantity: number
  price: string
}

export interface CreateOrderDto {
  shippingAddress: string
  billingAddress: string
  notes?: string
  estimatedDelivery: string
  tax: string
  shippingCost: string
  products: CreateOrderProductDto[]
}

export interface UpdateOrderDto {
  status?: OrderStatus
  shippingAddress?: string
  billingAddress?: string
  trackingNumber?: string | null
  notes?: string
}
