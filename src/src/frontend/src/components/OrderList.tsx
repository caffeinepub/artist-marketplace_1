import { Order } from '../backend';
import { Badge } from './ui/badge';
import { Package } from 'lucide-react';

interface OrderListProps {
  orders: Order[];
  showBuyer?: boolean;
}

export default function OrderList({ orders, showBuyer = false }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const timestamp = new Date(Number(order.createdAt) / 1000000);
        const timeAgo = formatTimeAgo(timestamp);

        return (
          <div
            key={order.id}
            className="flex items-center space-x-4 p-4 border rounded-lg"
          >
            <div className="p-2 bg-primary/10 rounded-md">
              <Package className="h-5 w-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">Order #{order.id.slice(0, 8)}</p>
              <p className="text-sm text-muted-foreground">
                Item: {order.itemId.slice(0, 12)}...
              </p>
              {showBuyer && (
                <p className="text-sm text-muted-foreground">
                  Buyer: {order.buyerPrincipal.toString().slice(0, 12)}...
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">{timeAgo}</p>
            </div>

            <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
              {order.status}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
