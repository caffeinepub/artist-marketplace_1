import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useSetStripeConfiguration } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

export default function StripeOnboardingModal() {
  const setConfig = useSetStripeConfiguration();
  const [secretKey, setSecretKey] = useState('');
  const [countries, setCountries] = useState('US');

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
    } catch (error) {
      toast.error('Failed to configure Stripe');
      console.error(error);
    }
  };

  return (
    <Dialog open modal>
      <DialogContent className="max-w-2xl" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Configure Stripe Account</DialogTitle>
          <DialogDescription>
            Configure your Stripe account to buy and sell in the marketplace
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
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

          <DialogFooter>
            <Button type="submit" disabled={setConfig.isPending} className="w-full sm:w-auto">
              {setConfig.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {setConfig.isPending ? 'Configuring...' : 'Save & Continue'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
