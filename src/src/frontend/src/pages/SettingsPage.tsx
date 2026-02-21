import { useGetCallerUserProfile, useSaveCallerUserProfile, useIsStripeConfigured, useSetStripeConfiguration } from '../hooks/useQueries';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Loader2, Upload, Settings as SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { ExternalBlob, StripeConfiguration } from '../backend';
import ProfileEdit from '../components/ProfileEdit';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useGetCallerUserProfile();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-display font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground">
            Please log in to access settings.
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <SettingsIcon className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-display font-bold">Settings</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Manage your artist profile and payment configuration
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Artist Profile</CardTitle>
                <CardDescription>
                  {profile ? 'Update your public artist profile' : 'Create your artist profile to start listing items'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile ? (
                  <ProfileEdit profile={profile} />
                ) : (
                  <ProfileCreationForm />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment Configuration</CardTitle>
                <CardDescription>
                  Configure Stripe to enable marketplace transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile ? (
                  <StripeConfigurationForm />
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      Create your artist profile first to configure payments
                    </p>
                    <Button asChild variant="outline">
                      <a href="#profile" onClick={(e) => {
                        e.preventDefault();
                        const profileTab = document.querySelector('[value="profile"]') as HTMLElement;
                        profileTab?.click();
                      }}>
                        Go to Profile
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ProfileCreationForm() {
  const saveProfile = useSaveCallerUserProfile();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [artistStatement, setArtistStatement] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<ExternalBlob | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      setProfilePhoto(blob);
      toast.success('Photo uploaded');
    } catch (error) {
      toast.error('Failed to upload photo');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error('Display name is required');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        bio: bio.trim(),
        artistStatement: artistStatement.trim(),
        profilePhotoUrl: profilePhoto || undefined,
        termsAccepted: true,
      });
      toast.success('Profile created successfully');
    } catch (error) {
      toast.error('Failed to create profile');
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="displayName">Display Name *</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Your name or studio name"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profilePhoto">Profile Photo (optional)</Label>
        <div className="flex items-center space-x-4">
          {profilePhoto && (
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-border">
              <img
                src={profilePhoto.getDirectURL()}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1">
            <label
              htmlFor="profilePhoto"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
            >
              <Upload className="mr-2 h-4 w-4" />
              {isUploading ? `Uploading ${uploadProgress}%` : 'Upload Photo'}
            </label>
            <input
              type="file"
              id="profilePhoto"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio (optional)</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="A brief introduction about yourself..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="artistStatement">Artist Statement (optional)</Label>
        <Textarea
          id="artistStatement"
          value={artistStatement}
          onChange={(e) => setArtistStatement(e.target.value)}
          placeholder="Describe your artistic practice, inspirations, and creative process..."
          rows={4}
        />
      </div>

      <Button type="submit" disabled={saveProfile.isPending || isUploading} className="w-full sm:w-auto">
        {saveProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {saveProfile.isPending ? 'Creating Profile...' : 'Create Profile'}
      </Button>
    </form>
  );
}

function StripeConfigurationForm() {
  const { data: isConfigured, isLoading } = useIsStripeConfigured();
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
      setSecretKey('');
    } catch (error) {
      toast.error('Failed to configure Stripe');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (isConfigured) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold mb-2">Stripe is Configured</h3>
        <p className="text-muted-foreground mb-4">
          Payment processing is active for your marketplace
        </p>
        <Button onClick={() => window.location.reload()} variant="outline">
          Reconfigure
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      <Button type="submit" disabled={setConfig.isPending} className="w-full sm:w-auto">
        {setConfig.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {setConfig.isPending ? 'Configuring...' : 'Save Configuration'}
      </Button>
    </form>
  );
}
