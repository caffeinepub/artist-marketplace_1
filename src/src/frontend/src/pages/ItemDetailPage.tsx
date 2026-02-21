import { useParams } from '@tanstack/react-router';
import { useGetItem, useCreateCheckoutSession } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Loader2, ArrowLeft, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Link } from '@tanstack/react-router';
import { ShoppingItem } from '../backend';

export default function ItemDetailPage() {
  const { itemId } = useParams({ from: '/item/$itemId' });
  const { data: item, isLoading } = useGetItem(itemId);
  const createCheckout = useCreateCheckoutSession();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const handlePurchase = async () => {
    if (!item) return;

    const shoppingItem: ShoppingItem = {
      productName: item.title,
      productDescription: item.description,
      priceInCents: item.priceInCents,
      quantity: 1n,
      currency: 'USD',
    };

    try {
      const session = await createCheckout.mutateAsync([shoppingItem]);
      if (!session?.url) throw new Error('Stripe session missing url');
      window.location.href = session.url;
    } catch (error) {
      toast.error('Failed to start checkout');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-display font-bold mb-4">Item Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The item you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Marketplace
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const priceUSD = Number(item.priceInCents) / 100;
  const currentImage = item.imageUrls[selectedImageIndex]?.getDirectURL();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-muted">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-muted-foreground">No image</span>
                </div>
              )}
            </div>

            {item.imageUrls.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {item.imageUrls.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square rounded-md overflow-hidden border-2 transition-all ${
                      idx === selectedImageIndex ? 'border-primary' : 'border-transparent hover:border-border'
                    }`}
                  >
                    <img
                      src={img.getDirectURL()}
                      alt={`${item.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Item Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-3xl md:text-4xl font-display font-bold flex-1">
                  {item.title}
                </h1>
                <Badge variant="secondary" className="ml-4">
                  {item.category}
                </Badge>
              </div>
              <p className="text-3xl font-display font-bold text-primary">
                ${priceUSD.toFixed(2)}
              </p>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-2">Description</h2>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {item.description}
              </p>
            </div>

            <Separator />

            <Button
              size="lg"
              className="w-full"
              onClick={handlePurchase}
              disabled={createCheckout.isPending}
            >
              {createCheckout.isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Purchase Now
                </>
              )}
            </Button>

            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-sm">Secure Payment</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                All payments are processed securely through Stripe.
                Your payment information is never stored on our servers.
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
