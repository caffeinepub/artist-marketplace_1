import { useGetAllActiveItems } from '../hooks/useQueries';
import { Card, CardContent, CardFooter } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Item } from '../backend';

const CATEGORIES = ['All', '3D Print', 'Ceramic', 'Painting', 'Music', 'Video'];

export default function MarketplacePage() {
  const { data: items, isLoading } = useGetAllActiveItems();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredItems = items?.filter((item) => 
    selectedCategory === 'All' || item.category === selectedCategory
  ) || [];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
            Discover Handcrafted Artistry
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Unique, handmade pieces from talented artists around the world.
          </p>

          <div className="flex items-center space-x-3">
            <label htmlFor="category" className="text-sm font-medium">
              Filter by:
            </label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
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
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">
              {selectedCategory === 'All'
                ? 'No items available yet. Check back soon!'
                : `No ${selectedCategory} items available.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item: Item) => {
              const priceUSD = Number(item.priceInCents) / 100;
              const imageUrl = item.imageUrls[0]?.getDirectURL();

              return (
                <Link
                  key={item.id}
                  to="/item/$itemId"
                  params={{ itemId: item.id }}
                  className="group"
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <div className="aspect-square overflow-hidden bg-muted">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-muted-foreground">No image</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-display font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors flex-1">
                          {item.title}
                        </h3>
                        <Badge variant="secondary" className="ml-2 shrink-0">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {item.description}
                      </p>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <p className="text-2xl font-display font-bold text-primary">
                        ${priceUSD.toFixed(2)}
                      </p>
                    </CardFooter>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
