import { useGetCallerUserProfile, useGetCallerItems, useGetCallerItemOrders, useSaveCallerUserProfile } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Loader2, Plus, User, Package, ShoppingBag, Settings } from 'lucide-react';
import { useState } from 'react';
import ItemForm from '../components/ItemForm';
import ItemList from '../components/ItemList';
import OrderList from '../components/OrderList';
import ProfileEdit from '../components/ProfileEdit';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Link } from '@tanstack/react-router';

export default function ArtistDashboard() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: items, isLoading: itemsLoading } = useGetCallerItems();
  const { data: orders, isLoading: ordersLoading } = useGetCallerItemOrders();
  const [showItemForm, setShowItemForm] = useState(false);

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-display font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground">
            Please log in to access your artist dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-display">Create Your Artist Profile</CardTitle>
              <CardDescription>
                Set up your artist profile to start listing items on the marketplace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                You need to create your artist profile before you can access the dashboard and list items.
              </p>
              <Button asChild>
                <Link to="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Go to Settings
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const activeItems = items?.filter((item) => item.active) || [];
  const inactiveItems = items?.filter((item) => !item.active) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">My Studio</h1>
          <p className="text-lg text-muted-foreground">
            Manage your profile, items, and orders
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-primary/10 rounded-full">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Items</p>
                  <p className="text-2xl font-bold">{activeItems.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-secondary/10 rounded-full">
                  <ShoppingBag className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{orders?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-accent/10 rounded-full">
                  <User className="h-6 w-6 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Profile</p>
                  <p className="text-lg font-semibold">{profile?.displayName}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="items" className="space-y-6">
          <TabsList>
            <TabsTrigger value="items">My Items</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="items" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>My Items</CardTitle>
                    <CardDescription>
                      Manage your marketplace listings
                    </CardDescription>
                  </div>
                  <Button onClick={() => setShowItemForm(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Item
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {itemsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <ItemList items={items || []} />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Orders for My Items</CardTitle>
                <CardDescription>
                  Track purchases of your artwork
                </CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <OrderList orders={orders || []} showBuyer />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
                <CardDescription>
                  Update your public artist profile
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile && <ProfileEdit profile={profile} />}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {showItemForm && (
          <ItemForm onClose={() => setShowItemForm(false)} />
        )}
      </div>
    </div>
  );
}
