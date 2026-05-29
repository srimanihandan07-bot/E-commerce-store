import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface CartItem {
  id?: number; // DB cart item ID
  product_id: number;
  quantity: number;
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

interface CartContextType {
  cartItems: CartItem[];
  loading: boolean;
  addToCart: (productId: number, quantity?: number) => Promise<{ success: boolean; error?: string }>;
  updateQuantity: (id: number, quantity: number) => Promise<{ success: boolean; error?: string }>;
  removeFromCart: (id: number) => Promise<{ success: boolean; error?: string }>;
  clearCart: () => Promise<{ success: boolean; error?: string }>;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    if (!session) {
      // Load from localStorage for guest
      const localCart = localStorage.getItem('guest_cart');
      if (localCart) {
        try {
          setCartItems(JSON.parse(localCart));
        } catch {
          setCartItems([]);
        }
      } else {
        setCartItems([]);
      }
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/cart', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart on session change
  useEffect(() => {
    fetchCart();
  }, [session]);

  // Sync local cart to DB on login
  useEffect(() => {
    if (session && user) {
      const localCartStr = localStorage.getItem('guest_cart');
      if (localCartStr) {
        try {
          const localCart = JSON.parse(localCartStr) as CartItem[];
          if (localCart.length > 0) {
            // Push local items to DB
            const syncItems = async () => {
              for (const item of localCart) {
                await fetch('/api/cart', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                  },
                  body: JSON.stringify({
                    product_id: item.product_id,
                    quantity: item.quantity
                  })
                });
              }
              localStorage.removeItem('guest_cart');
              fetchCart();
            };
            syncItems();
          }
        } catch (e) {
          console.error('Error syncing local cart:', e);
        }
      }
    }
  }, [session, user]);

  const addToCart = async (productId: number, quantity = 1) => {
    if (!session) {
      // Guest local storage logic
      try {
        // Fetch product details for guest cart display
        const res = await fetch(`/api/products`);
        if (!res.ok) throw new Error('Failed to fetch products');
        const products = await res.json();
        const product = products.find((p: any) => p.id === productId);
        if (!product) return { success: false, error: 'Product not found' };

        if (product.stock < quantity) {
          return { success: false, error: `Insufficient stock. Only ${product.stock} left.` };
        }

        const updated = [...cartItems];
        const existingIdx = updated.findIndex(item => item.product_id === productId);

        if (existingIdx > -1) {
          const newQty = updated[existingIdx].quantity + quantity;
          if (newQty > product.stock) {
            return { success: false, error: `Insufficient stock. Only ${product.stock} left.` };
          }
          updated[existingIdx].quantity = newQty;
        } else {
          updated.push({
            product_id: productId,
            quantity,
            product
          });
        }

        setCartItems(updated);
        localStorage.setItem('guest_cart', JSON.stringify(updated));
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ product_id: productId, quantity })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to add to cart' };
      }

      await fetchCart();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Server error' };
    }
  };

  const updateQuantity = async (id: number, quantity: number) => {
    if (!session) {
      const updated = cartItems.map(item => {
        if (item.product_id === id) {
          if (quantity > item.product.stock) return item; // limit to stock
          return { ...item, quantity };
        }
        return item;
      }).filter(item => item.quantity > 0);

      setCartItems(updated);
      localStorage.setItem('guest_cart', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ id, quantity })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to update quantity' };
      }

      await fetchCart();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const removeFromCart = async (id: number) => {
    if (!session) {
      const updated = cartItems.filter(item => item.product_id !== id);
      setCartItems(updated);
      localStorage.setItem('guest_cart', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ id })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to remove item' };
      }

      await fetchCart();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const clearCart = async () => {
    if (!session) {
      setCartItems([]);
      localStorage.removeItem('guest_cart');
      return { success: true };
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ clearAll: true })
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to clear cart' };
      }

      setCartItems([]);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product.discount_price || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  const shippingFee = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const total = parseFloat((subtotal + shippingFee + tax).toFixed(2));
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      subtotal,
      shippingFee,
      tax,
      total,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
