import { useCallback, useEffect, useState } from 'react'
import { ordersApi } from '@/api/index.ts'
import type { Order, UpdateOrderDto, OrderStatus } from '@/types/index.ts'
import { getApiErrorMessage } from '@/context/auth-context.tsx'
import { useOrderSSE } from '@/hooks/use-order-sse.ts'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Label } from '@/components/ui/label.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import { Loader2, Eye, Pencil, Trash2, Radio } from 'lucide-react'
import { toast } from 'sonner'

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

const statusVariant = (status: string) => {
  switch (status) {
    case 'Delivered':
      return 'default' as const
    case 'Cancelled':
      return 'destructive' as const
    case 'Shipped':
      return 'secondary' as const
    default:
      return 'outline' as const
  }
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [viewOpen, setViewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [editForm, setEditForm] = useState({
    status: 'Pending' as OrderStatus,
    shippingAddress: '',
    billingAddress: '',
    trackingNumber: '',
    notes: '',
  })

  const handleNewOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      if (prev.some((o) => o.id === order.id)) return prev
      return [order, ...prev]
    })
    toast.info('New order received', {
      description: `Order ${order.id.slice(0, 8)}... — ${order.status}`,
    })
  }, [])

  const { isConnected } = useOrderSSE({ onNewOrder: handleNewOrder })

  const fetchOrders = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await ordersApi.findAll()
      setOrders(response.data.data)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleUpdate = async () => {
    if (!selectedOrder) return
    setIsSubmitting(true)
    try {
      const data: UpdateOrderDto = {
        status: editForm.status,
        shippingAddress: editForm.shippingAddress,
        billingAddress: editForm.billingAddress,
        trackingNumber: editForm.trackingNumber || undefined,
        notes: editForm.notes || undefined,
      }
      await ordersApi.update(selectedOrder.id, data)
      toast.success('Order updated successfully')
      setEditOpen(false)
      setSelectedOrder(null)
      fetchOrders()
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedOrder) return
    setIsSubmitting(true)
    try {
      await ordersApi.remove(selectedOrder.id)
      toast.success('Order deleted successfully')
      setDeleteOpen(false)
      setSelectedOrder(null)
      fetchOrders()
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const openView = async (order: Order) => {
    try {
      const response = await ordersApi.findById(order.id)
      setSelectedOrder(response.data.data)
      setViewOpen(true)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const openEdit = (order: Order) => {
    setSelectedOrder(order)
    setEditForm({
      status: order.status,
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      trackingNumber: order.trackingNumber || '',
      notes: order.notes || '',
    })
    setEditOpen(true)
  }

  const openDelete = (order: Order) => {
    setSelectedOrder(order)
    setDeleteOpen(true)
  }

  const computeTotal = (order: Order) => {
    const productsTotal =
      order.products?.reduce(
        (sum, p) => sum + Number(p.price) * p.quantity,
        0,
      ) ?? 0
    return (
      productsTotal + Number(order.tax) + Number(order.shippingCost)
    ).toFixed(2)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage orders in the system ({orders.length} total)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Radio
            className={`h-4 w-4 ${isConnected ? 'text-green-500 animate-pulse' : 'text-muted-foreground'}`}
          />
          <span className="text-xs text-muted-foreground">
            {isConnected ? 'Live' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Shipping Address</TableHead>
              <TableHead>Tax</TableHead>
              <TableHead>Shipping</TableHead>
              <TableHead>Est. Delivery</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[120px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-24 text-center text-muted-foreground"
                >
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">
                    {order.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {order.shippingAddress}
                  </TableCell>
                  <TableCell>${order.tax}</TableCell>
                  <TableCell>${order.shippingCost}</TableCell>
                  <TableCell>
                    {new Date(order.estimatedDelivery).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openView(order)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(order)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDelete(order)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* View Order Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Order ID: {selectedOrder?.id}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">
                    Status
                  </span>
                  <div className="mt-1">
                    <Badge variant={statusVariant(selectedOrder.status)}>
                      {selectedOrder.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Tracking Number
                  </span>
                  <p className="mt-1">
                    {selectedOrder.trackingNumber || '—'}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Shipping Address
                  </span>
                  <p className="mt-1">{selectedOrder.shippingAddress}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Billing Address
                  </span>
                  <p className="mt-1">{selectedOrder.billingAddress}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Tax
                  </span>
                  <p className="mt-1">${selectedOrder.tax}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Shipping Cost
                  </span>
                  <p className="mt-1">${selectedOrder.shippingCost}</p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Est. Delivery
                  </span>
                  <p className="mt-1">
                    {new Date(
                      selectedOrder.estimatedDelivery,
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">
                    Notes
                  </span>
                  <p className="mt-1">{selectedOrder.notes || '—'}</p>
                </div>
              </div>

              {selectedOrder.products && selectedOrder.products.length > 0 && (
                <div>
                  <h4 className="mb-2 font-medium">Products</h4>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Subtotal</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedOrder.products.map((item) => (
                          <TableRow key={item.productId}>
                            <TableCell>
                              {item.product?.name || item.productId.slice(0, 8)}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {item.product?.skuNumber || '—'}
                            </TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>${item.price}</TableCell>
                            <TableCell>
                              $
                              {(Number(item.price) * item.quantity).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="mt-2 text-right text-sm font-medium">
                    Total: ${computeTotal(selectedOrder)}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>Update order details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <select
                id="edit-status"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={editForm.status}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    status: e.target.value as OrderStatus,
                  })
                }
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-shippingAddress">Shipping Address</Label>
              <Input
                id="edit-shippingAddress"
                value={editForm.shippingAddress}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    shippingAddress: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-billingAddress">Billing Address</Label>
              <Input
                id="edit-billingAddress"
                value={editForm.billingAddress}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    billingAddress: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-trackingNumber">Tracking Number</Label>
              <Input
                id="edit-trackingNumber"
                value={editForm.trackingNumber}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    trackingNumber: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm({ ...editForm, notes: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Order Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete order{' '}
              <strong>{selectedOrder?.id.slice(0, 8)}...</strong>? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
