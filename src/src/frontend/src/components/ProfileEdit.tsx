import { UserProfile, ExternalBlob } from '../backend';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2, Upload } from 'lucide-react';
import { useState } from 'react';

interface ProfileEditProps {
  profile: UserProfile;
}

export default function ProfileEdit({ profile }: ProfileEditProps) {
  const saveProfile = useSaveCallerUserProfile();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [artistStatement, setArtistStatement] = useState(profile.artistStatement);
  const [profilePhoto, setProfilePhoto] = useState<ExternalBlob | undefined>(profile.profilePhotoUrl);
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
        profilePhotoUrl: profilePhoto,
        termsAccepted: true,
      });
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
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
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profilePhoto">Profile Photo</Label>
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
              {isUploading ? `Uploading ${uploadProgress}%` : 'Change Photo'}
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
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="artistStatement">Artist Statement</Label>
        <Textarea
          id="artistStatement"
          value={artistStatement}
          onChange={(e) => setArtistStatement(e.target.value)}
          rows={4}
        />
      </div>

      <Button type="submit" disabled={saveProfile.isPending || isUploading}>
        {saveProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {saveProfile.isPending ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}
