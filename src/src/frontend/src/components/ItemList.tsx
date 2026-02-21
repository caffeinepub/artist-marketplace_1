import { Item } from '../backend';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import ItemForm from './ItemForm';
import { useDeleteItem } from '../hooks/useQueries';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface ItemListProps {
  items: Item[];
}

export default function ItemList({ items }: ItemListProps) {
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);
  const deleteItem = useDeleteItem();

  const handleDelete = async () => {
    if (!deletingItem) return;

    try {
      await deleteItem.mutateAsync(deletingItem.id);
      toast.success('Item deleted');
      setDeletingItem(null);
    } catch (error) {
      toast.error('Failed to delete item');
      console.error(error);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No items yet. Create your first listing!</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {items.map((item) => {
          const priceUSD = Number(item.priceInCents) / 100;
          const imageUrl = item.imageUrls[0]?.getDirectURL();

          return (
            <div
              key={item.id}
              className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="w-20 h-20 rounded-md overflow-hidden bg-muted shrink-0">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                    No image
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-semibold truncate">{item.title}</h3>
                  <Badge variant={item.active ? 'default' : 'secondary'} className="shrink-0">
                    {item.active ? (
                      <>
                        <Eye className="h-3 w-3 mr-1" />
                        Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3 mr-1" />
                        Inactive
                      </>
                    )}
                  </Badge>
                  <Badge variant="outline" className="shrink-0">
                    {item.category}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {item.description}
                </p>
                <p className="text-sm font-semibold text-primary mt-1">
                  ${priceUSD.toFixed(2)}
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingItem(item)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeletingItem(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {editingItem && (
        <ItemForm item={editingItem} onClose={() => setEditingItem(null)} />
      )}

      <AlertDialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove "{deletingItem?.title}" from the marketplace.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleteItem.isPending}>
              {deleteItem.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
