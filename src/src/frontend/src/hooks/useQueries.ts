import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { UserProfile, Item, Order, UserRole, ShoppingItem, StripeConfiguration } from '../backend';
import { ExternalBlob } from '../backend';

// ============ User Profile ============

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ============ Terms ============

export function useHasAcceptedTerms() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['termsAccepted'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.hasAcceptedTerms();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAcceptTerms() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.acceptTerms();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['termsAccepted'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ============ Items ============

export function useGetAllActiveItems() {
  const { actor } = useActor();

  return useQuery<Item[]>({
    queryKey: ['items', 'active'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActiveItems();
    },
    enabled: !!actor,
  });
}

export function useGetCallerItems() {
  const { actor } = useActor();

  return useQuery<Item[]>({
    queryKey: ['items', 'caller'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerItems();
    },
    enabled: !!actor,
  });
}

export function useGetItem(itemId: string | undefined) {
  const { actor } = useActor();

  return useQuery<Item | null>({
    queryKey: ['item', itemId],
    queryFn: async () => {
      if (!actor || !itemId) return null;
      return actor.getItem(itemId);
    },
    enabled: !!actor && !!itemId,
  });
}

export function useCreateItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      category: string;
      priceInCents: bigint;
      imageUrls: ExternalBlob[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createItem(
        data.title,
        data.description,
        data.category,
        data.priceInCents,
        data.imageUrls
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useUpdateItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      itemId: string;
      title: string;
      description: string;
      category: string;
      priceInCents: bigint;
      imageUrls: ExternalBlob[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateItem(
        data.itemId,
        data.title,
        data.description,
        data.category,
        data.priceInCents,
        data.imageUrls
      );
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['item', vars.itemId] });
    },
  });
}

export function useDeleteItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useToggleItemActive() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.toggleItemActive(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

// ============ Orders ============

export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { itemId: string; stripeSessionId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOrder(data.itemId, data.stripeSessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useGetCallerOrders() {
  const { actor } = useActor();

  return useQuery<Order[]>({
    queryKey: ['orders', 'buyer'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerOrders();
    },
    enabled: !!actor,
  });
}

export function useGetCallerItemOrders() {
  const { actor } = useActor();

  return useQuery<Order[]>({
    queryKey: ['orders', 'seller'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerItemOrders();
    },
    enabled: !!actor,
  });
}

export function useGetAllOrders() {
  const { actor } = useActor();

  return useQuery<Order[]>({
    queryKey: ['orders', 'all'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor,
  });
}

// ============ Admin ============

export function useGetAllUsers() {
  const { actor } = useActor();

  return useQuery<Array<{ principal: any; role: UserRole; profile?: UserProfile }>>({
    queryKey: ['users', 'all'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor,
  });
}

export function useGetStats() {
  const { actor } = useActor();

  return useQuery<{ userCount: bigint; itemCount: bigint; orderCount: bigint }>({
    queryKey: ['stats'],
    queryFn: async () => {
      if (!actor) return { userCount: 0n, itemCount: 0n, orderCount: 0n };
      return actor.getStats();
    },
    enabled: !!actor,
  });
}

export function useGetCallerUserRole() {
  const { actor } = useActor();

  return useQuery<UserRole>({
    queryKey: ['userRole'],
    queryFn: async () => {
      if (!actor) return 'guest' as UserRole;
      return actor.getCallerUserRole();
    },
    enabled: !!actor,
  });
}

export function useIsCallerAdmin() {
  const { actor } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor,
  });
}

// ============ Stripe ============

export type CheckoutSession = {
  id: string;
  url: string;
};

export function useIsStripeConfigured() {
  const { actor } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error('Actor not available');
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as CheckoutSession;
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      return session;
    },
  });
}
