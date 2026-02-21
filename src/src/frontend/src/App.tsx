import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useHasAcceptedTerms, useIsCallerAdmin } from './hooks/useQueries';
import { ThemeProvider } from 'next-themes';
import { Toaster } from './components/ui/sonner';
import { Router, Route, RootRoute, RouterProvider } from '@tanstack/react-router';
import Header from './components/Header';
import TermsModal from './components/TermsModal';
import ProfileSetupModal from './components/ProfileSetupModal';
import MarketplacePage from './pages/MarketplacePage';
import ItemDetailPage from './pages/ItemDetailPage';
import ArtistDashboard from './pages/ArtistDashboard';
import BuyerOrderHistory from './pages/BuyerOrderHistory';
import AdminDashboard from './pages/AdminDashboard';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import StripeSetupModal from './components/StripeSetupModal';

const rootRoute = new RootRoute({
  component: () => <Root />,
});

const marketplaceRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/',
  component: MarketplacePage,
});

const itemDetailRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/item/$itemId',
  component: ItemDetailPage,
});

const artistDashboardRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: ArtistDashboard,
});

const buyerOrdersRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/orders',
  component: BuyerOrderHistory,
});

const adminDashboardRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminDashboard,
});

const paymentSuccessRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccess,
});

const paymentFailureRoute = new Route({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailure,
});

const routeTree = rootRoute.addChildren([
  marketplaceRoute,
  itemDetailRoute,
  artistDashboardRoute,
  buyerOrdersRoute,
  adminDashboardRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
]);

const router = new Router({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function Root() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const { data: termsAccepted, isLoading: termsLoading } = useHasAcceptedTerms();
  const { data: isAdmin } = useIsCallerAdmin();

  const showTermsModal = isAuthenticated && !termsLoading && termsAccepted === false;
  const showProfileSetup = isAuthenticated && !profileLoading && profileFetched && userProfile === null && termsAccepted === true;
  const showStripeSetup = isAuthenticated && isAdmin && termsAccepted === true && userProfile !== null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <RouterProvider router={router} />
      </main>
      <Footer />
      {showTermsModal && <TermsModal />}
      {showProfileSetup && <ProfileSetupModal />}
      {showStripeSetup && <StripeSetupModal />}
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-card py-8 mt-auto">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        <p>
          © 2026. Built with love using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <Root />
      <Toaster />
    </ThemeProvider>
  );
}
