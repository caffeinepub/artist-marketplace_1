import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { useAcceptTerms } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function TermsModal() {
  const acceptTerms = useAcceptTerms();

  const handleAccept = async () => {
    try {
      await acceptTerms.mutateAsync();
      toast.success('Terms accepted');
    } catch (error) {
      toast.error('Failed to accept terms');
      console.error(error);
    }
  };

  return (
    <Dialog open modal>
      <DialogContent className="max-w-2xl" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Terms & Conditions</DialogTitle>
          <DialogDescription>
            Please read and accept our terms and conditions to continue.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[400px] rounded-md border p-4">
          <div className="space-y-4 text-sm">
            <section>
              <h3 className="font-semibold mb-2">1. Acceptance of Terms</h3>
              <p className="text-muted-foreground">
                By accessing and using Artisan Market, you accept and agree to be bound by the terms and provisions of this agreement.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">2. Artist Responsibilities</h3>
              <p className="text-muted-foreground">
                Artists are responsible for accurately describing their items, setting fair prices, and fulfilling orders in a timely manner.
                All items must be handmade or designed by the artist.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">3. Buyer Protections</h3>
              <p className="text-muted-foreground">
                Buyers have the right to receive items as described. Disputes should be resolved directly with the artist.
                Payment processing is handled securely through Stripe.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">4. Payment Processing</h3>
              <p className="text-muted-foreground">
                All payments are processed through Stripe. Platform fees may apply to transactions.
                Artists are responsible for their own tax obligations.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">5. Content Guidelines</h3>
              <p className="text-muted-foreground">
                All content must be appropriate and legal. The platform reserves the right to remove content that violates these terms.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">6. Privacy & Data</h3>
              <p className="text-muted-foreground">
                We respect your privacy. Your profile information and transaction data are stored securely on the Internet Computer blockchain.
                We do not sell your personal information to third parties.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">7. Termination</h3>
              <p className="text-muted-foreground">
                We reserve the right to terminate accounts that violate these terms or engage in fraudulent activity.
              </p>
            </section>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button onClick={handleAccept} disabled={acceptTerms.isPending} className="w-full sm:w-auto">
            {acceptTerms.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {acceptTerms.isPending ? 'Accepting...' : 'Accept & Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
