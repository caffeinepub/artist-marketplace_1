import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useCreateItem, useUpdateItem } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Loader2, Upload, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ExternalBlob, Item } from '../backend';

const CATEGORIES = ['3D Print', 'Ceramic', 'Painting', 'Music', 'Video'];

interface ItemFormProps {
  item?: Item;
  onClose: () => void;
}

export default function ItemForm({ item, onClose }: ItemFormProps) {
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [images, setImages] = useState<ExternalBlob[]>([]);
  const [uploadProgress, setUploadProgress] = useState<{ [key: number]: number }>({});
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (item) {
      setTitle(item.title);
      setDescription(item.description);
      setCategory(item.category);
      setPrice((Number(item.priceInCents) / 100).toString());
      setImages(item.imageUrls);
    }
  }, [item]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const imageFiles = files.filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      toast.error('Please upload image files');
      return;
    }

    if (images.length + imageFiles.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setIsUploading(true);

    try {
      const uploadPromises = imageFiles.map(async (file, idx) => {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 5MB)`);
          return null;
        }

        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const startIdx = images.length + idx;

        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress((prev) => ({ ...prev, [startIdx]: percentage }));
        });

        return blob;
      });

      const uploadedBlobs = (await Promise.all(uploadPromises)).filter(
        (blob): blob is ExternalBlob => blob !== null
      );

      setImages((prev) => [...prev, ...uploadedBlobs]);
      toast.success(`${uploadedBlobs.length} image(s) uploaded`);
    } catch (error) {
      toast.error('Failed to upload images');
      console.error(error);
    } finally {
      setIsUploading(false);
      setUploadProgress({});
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!category) {
      toast.error('Category is required');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Valid price is required');
      return;
    }

    if (images.length === 0) {
      toast.error('At least one image is required');
      return;
    }

    const priceInCents = BigInt(Math.round(priceNum * 100));

    try {
      if (item) {
        await updateItem.mutateAsync({
          itemId: item.id,
          title: title.trim(),
          description: description.trim(),
          category,
          priceInCents,
          imageUrls: images,
        });
        toast.success('Item updated successfully');
      } else {
        await createItem.mutateAsync({
          title: title.trim(),
          description: description.trim(),
          category,
          priceInCents,
          imageUrls: images,
        });
        toast.success('Item created successfully');
      }
      onClose();
    } catch (error) {
      toast.error(`Failed to ${item ? 'update' : 'create'} item`);
      console.error(error);
    }
  };

  const isPending = createItem.isPending || updateItem.isPending;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            {item ? 'Edit Item' : 'Add New Item'}
          </DialogTitle>
          <DialogDescription>
            {item ? 'Update your item details' : 'Create a new marketplace listing'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Name of your artwork"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe materials, dimensions, creation process..."
              rows={5}
              required
            />
            <p className="text-xs text-muted-foreground">
              Tell buyers about the materials, size, techniques used, and what makes this piece special.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (USD) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Images * (3-5 recommended)</Label>
            
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-md overflow-hidden border-2 border-border">
                    <img
                      src={img.getDirectURL()}
                      alt={`Upload ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {images.length < 5 && (
              <div>
                <label
                  htmlFor="images"
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {isUploading
                    ? `Uploading... ${Object.values(uploadProgress)[0] || 0}%`
                    : `Upload Images (${images.length}/5)`}
                </label>
                <input
                  type="file"
                  id="images"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? (item ? 'Updating...' : 'Creating...') : (item ? 'Update Item' : 'Create Item')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
