import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface WishlistItem {
  id?: number;
  product_id: number;
  product: {
    id: number;
    name: string;
    description: string;
    category: string;
    price: number;
    discount_price: number | null;
    stock: number;
    image_url: string;
    rating: number;
    reviews_count: number;
  };
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  loading: boolean;
  toggleWishlist: (productId: number) => Promise<{ success: boolean; added?: boolean; error?: string }>;
  isInWishlist: (productId: number) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!session) {
      const localWish = localStorage.getItem('guest_wishlist');
      if (localWish) {
        try {
          setWishlistItems(JSON.parse(localWish));
        } catch {
          setWishlistItems([]);
        }
      } else {
        setWishlistItems([]);
      }
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/wishlist', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistItems(data);
      }
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [session]);

  const toggleWishlist = async (productId: number) => {
    if (!session) {
      try {
        const res = await fetch(`/api/products`);
        if (!res.ok) throw new Error('Failed to fetch products');
        const products = await res.json();
        const product = products.find((p: any) => p.id === productId);
        if (!product) return { success: false, error: 'Product not found' };

        const updated = [...wishlistItems];
        const existingIdx = updated.findIndex(item => item.product_id === productId);

        let added = false;
        if (existingIdx > -1) {
          updated.splice(existingIdx, 1);
        } else {
          updated.push({
            product_id: productId,
            product
          });
          added = true;
        }

        setWishlistItems(updated);
        localStorage.setItem('guest_wishlist', JSON.stringify(updated));
        return { success: true, added };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ product_id: productId })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to toggle wishlist' };
      }

      await fetchWishlist();
      return { success: true, added: data.added };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlistItems.some(item => item.product_id === productId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      loading,
      toggleWishlist,
      isInWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
