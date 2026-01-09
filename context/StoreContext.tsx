import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Order, AdminAlert, OrderStatus, Category, StoreSettings } from '../types';
import { getProducts, createOrder, getUserAlerts, getCategories, getSettings } from '../services/supabaseService';
import { useAuth } from './AuthContext';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  alerts: AdminAlert[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  cartTotal: number;
  storeSettings: StoreSettings | null;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [alerts, setAlerts] = useState<AdminAlert[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const { user } = useAuth();

  const refreshProducts = async () => {
    const data = await getProducts();
    setProducts(data);
  };

  const refreshCategories = async () => {
    const data = await getCategories();
    setCategories(data);
  };

  const refreshAlerts = async () => {
    if (user) {
      const data = await getUserAlerts(user.id);
      setAlerts(data);
    } else {
      setAlerts([]);
    }
  };

  const loadSettings = async () => {
    const s = await getSettings();
    setStoreSettings(s);
  };

  useEffect(() => {
    refreshProducts();
    refreshCategories();
    loadSettings();
  }, []);

  useEffect(() => {
    refreshAlerts();
    // Poll for alerts every 10 seconds (Simulating Real-time)
    const interval = setInterval(refreshAlerts, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  };

  const clearCart = () => setCart([]);

  const checkout = async () => {
    if (!user) throw new Error("Must be logged in");
    
    // Simulate Payment Gateway Check
    if (storeSettings?.stripePublicKey) {
      console.log("Initializing Stripe with key:", storeSettings.stripePublicKey);
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing
    }

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      items: cart,
      total: cart.reduce((acc, item) => acc + (item.price * item.quantity), 0),
      status: OrderStatus.PENDING,
      date: new Date().toISOString(),
      paymentMethod: storeSettings?.stripePublicKey ? 'Stripe (Credit Card)' : 'Mock Payment'
    };

    await createOrder(newOrder);
    clearCart();
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <StoreContext.Provider value={{ 
      products, 
      categories,
      cart, 
      addToCart, 
      removeFromCart, 
      clearCart, 
      checkout, 
      cartTotal,
      refreshProducts,
      refreshCategories,
      alerts,
      storeSettings
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};