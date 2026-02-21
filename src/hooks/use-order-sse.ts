import { useEffect, useRef, useState, useCallback } from 'react';
import type { Order } from '@/types/index.ts';

interface OrderSSEEvent {
  type: string;
  data: Order;
}

interface UseOrderSSEOptions {
  onNewOrder?: (order: Order) => void;
  maxRecentOrders?: number;
}

export function useOrderSSE({ onNewOrder, maxRecentOrders = 20 }: UseOrderSSEOptions = {}) {
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const onNewOrderRef = useRef(onNewOrder);

  onNewOrderRef.current = onNewOrder;

  const clearRecentOrders = useCallback(() => {
    setRecentOrders([]);
  }, []);

  useEffect(() => {
    const url = `${import.meta.env.VITE_API_BASE_URL}/sse/orders`;
    const eventSource = new EventSource(url, { withCredentials: true });
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const parsed: OrderSSEEvent = JSON.parse(event.data);
        const order = parsed.data;

        setRecentOrders((prev) => [order, ...prev].slice(0, maxRecentOrders));
        onNewOrderRef.current?.(order);
      } catch {}
    };

    eventSource.onerror = () => {
      setIsConnected(false);
    };

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
      setIsConnected(false);
    };
  }, [maxRecentOrders]);

  return { recentOrders, isConnected, clearRecentOrders };
}
