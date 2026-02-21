import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useIsStripeConfigured, useSetStripeConfiguration } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2, X } from 'lucide-react';
import { useState } from 'react';

export default function StripeSetupModal() {
  const { data: isConfigured, isLoading } = useIsStripeConfigured();
  const setConfig = useSetStripeConfiguration();
  const [open, setOpen] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const [countries, setCountries] = useState('US');

  if (isLoading || isConfigured) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!secretKey.trim()) {
      toast.error('Secret key is required');
      return;
    }

    const countryList = countries.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);

    if (countryList.length === 0) {
      toast.error('At least one country is required');
      return;
    }

    try {
      await setConfig.mutateAsync({
        secretKey: secretKey.trim(),
        allowedCountries: countryList,
      });
      toast.success('Stripe configured successfully');
      setOpen(false);
    } catch (error) {
      toast.error('Failed to configure Stripe');
      console.error(error);
    }
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-4 right-4 z-50 bg-destructive text-destructive-foreground p-4 rounded-lg shadow-lg max-w-sm">
          <div className="flex items-start justify-between space-x-4">
            <div className="flex-1">
              <h4 className="font-semibold mb-1">Stripe Not Configured</h4>
              <p className="text-sm opacity-90 mb-3">
                Payment processing is not set up. Configure Stripe to enable marketplace transactions.
              </p>
              <Button
                onClick={() => setOpen(true)}
                variant="secondary"
                size="sm"
              >
                Configure Now
              </Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">Configure Stripe</DialogTitle>
            <DialogDescription>
              Set up payment processing for your marketplace.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="secretKey">Stripe Secret Key *</Label>
              <Input
                id="secretKey"
                type="password"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="sk_test_..."
                required
              />
              <p className="text-xs text-muted-foreground">
                Get your secret key from the{' '}
                <a
                  href="https://dashboard.stripe.com/apikeys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Stripe Dashboard
                </a>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="countries">Allowed Countries *</Label>
              <Input
                id="countries"
                value={countries}
                onChange={(e) => setCountries(e.target.value)}
                placeholder="US, CA, GB"
                required
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated list of country codes (e.g., US, CA, GB)
              </p>
            </div>

            <Button type="submit" disabled={setConfig.isPending} className="w-full">
              {setConfig.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {setConfig.isPending ? 'Configuring...' : 'Save Configuration'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
