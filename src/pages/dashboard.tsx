import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context.tsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.tsx';
import { Badge } from '@/components/ui/badge.tsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.tsx';
import { Users, ShoppingCart, Activity, Radio } from 'lucide-react';
import { usersApi } from '@/api/index.ts';
import { ordersApi } from '@/api/index.ts';
import { useOrderSSE } from '@/hooks/use-order-sse.ts';
import type { Order } from '@/types/index.ts';
import { toast } from 'sonner';

const statusVariant = (status: string) => {
  switch (status) {
    case 'Delivered':
      return 'default' as const;
    case 'Cancelled':
      return 'destructive' as const;
    case 'Shipped':
      return 'secondary' as const;
    default:
      return 'outline' as const;
  }
};

const computeTotal = (order: Order) => {
  const productsTotal = order.products?.reduce((sum, p) => sum + Number(p.price) * p.quantity, 0) ?? 0;
  return (productsTotal + Number(order.tax) + Number(order.shippingCost)).toFixed(2);
};

export function DashboardPage() {
  const { user } = useAuth();
  const [userCount, setUserCount] = useState<number>(0);
  const [orderCount, setOrderCount] = useState<number>(0);

  const handleNewOrder = useCallback((order: Order) => {
    setOrderCount((prev) => prev + 1);
    toast.info('New order received', {
      description: `Order ${order.id.slice(0, 8)}... — ${order.status} — $${computeTotal(order)}`,
    });
  }, []);

  const { recentOrders, isConnected } = useOrderSSE({
    onNewOrder: handleNewOrder,
    maxRecentOrders: 10,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [usersRes, ordersRes] = await Promise.all([usersApi.findAll({ page: 1, limit: 1 }), ordersApi.findAll()]);
        setUserCount(usersRes.data.totalCount);
        setOrderCount(ordersRes.data.totalCount);
      } catch {}
    };
    fetchCounts();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.firstName} {user?.lastName}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orderCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Role</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge variant="secondary" className="text-sm">
              {user?.role}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Live Orders Feed</CardTitle>
              <CardDescription>New orders appear here in real time</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Radio className={`h-4 w-4 ${isConnected ? 'text-green-500 animate-pulse' : 'text-muted-foreground'}`} />
              <span className="text-xs text-muted-foreground">{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Waiting for new orders...</p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Shipping Address</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id} className="animate-in fade-in slide-in-from-top-2 duration-300">
                      <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}...</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{order.shippingAddress}</TableCell>
                      <TableCell>{order.products?.length ?? 0} item(s)</TableCell>
                      <TableCell className="font-medium">${computeTotal(order)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your current account details</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Email</dt>
              <dd className="text-sm">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Phone</dt>
              <dd className="text-sm">{user?.phone || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Status</dt>
              <dd>
                <Badge variant={user?.isActive ? 'default' : 'destructive'}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Member since</dt>
              <dd className="text-sm">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
