import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2, Upload } from 'lucide-react';
import { useState } from 'react';
import { ExternalBlob } from '../backend';

export default function ProfileSetupModal() {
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
    <Dialog open modal>
      <DialogContent className="max-w-xl" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Create Your Artist Profile</DialogTitle>
          <DialogDescription>
            Tell us about yourself and your artistic practice.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <DialogFooter>
            <Button type="submit" disabled={saveProfile.isPending || isUploading} className="w-full sm:w-auto">
              {saveProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {saveProfile.isPending ? 'Creating Profile...' : 'Create Profile'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
