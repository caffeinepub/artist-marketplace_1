import { useGetCallerOrders } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Loader2 } from 'lucide-react';
import OrderList from '../components/OrderList';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function BuyerOrderHistory() {
  const { identity } = useInternetIdentity();
  const { data: orders, isLoading } = useGetCallerOrders();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-display font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground">
            Please log in to view your order history.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">My Orders</h1>
          <p className="text-lg text-muted-foreground">
            Track your purchases
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order History</CardTitle>
            <CardDescription>
              View all items you've purchased
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <OrderList orders={orders || []} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
