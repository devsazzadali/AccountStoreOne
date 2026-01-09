import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, Order, User, AdminAlert, Subscription, ProductType, Category, StoreSettings } from '../types';
import { INITIAL_PRODUCTS, DEMO_ADMIN_USER, DEMO_CUSTOMER_USER } from '../constants';

// CONSTANTS FOR LOCAL STORAGE KEYS (Fallback)
const LS_PRODUCTS = 'gv_products';
const LS_ORDERS = 'gv_orders';
const LS_ALERTS = 'gv_alerts';
const LS_SUBS = 'gv_subs';
const LS_USERS_DB = 'gv_users_db';
const LS_CATEGORIES = 'gv_categories';
const LS_SETTINGS = 'gv_settings';

// !!! IMPORTANT: REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS !!!
const SUPABASE_URL = 'https://bcbflypnxfwmdrfeabzj.supabase.co' as string;
const SUPABASE_ANON_KEY = 'sb_publishable_v4KlxLyTprg0c-DAq7b4lQ_Nbxm4APN' as string;

const isConfigured = SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_URL.startsWith('http');

export const supabase: SupabaseClient | null = isConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;

if (!isConfigured) {
  // Initialize Mock Data
  if (!localStorage.getItem(LS_PRODUCTS)) localStorage.setItem(LS_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  if (!localStorage.getItem(LS_ORDERS)) localStorage.setItem(LS_ORDERS, JSON.stringify([]));
  if (!localStorage.getItem(LS_ALERTS)) localStorage.setItem(LS_ALERTS, JSON.stringify([]));
  if (!localStorage.getItem(LS_SUBS)) localStorage.setItem(LS_SUBS, JSON.stringify([]));
  
  // Initialize Default Categories
  if (!localStorage.getItem(LS_CATEGORIES)) {
    const defaultCats: Category[] = [
      { id: '1', name: 'Valorant', slug: 'valorant', image: 'https://picsum.photos/seed/valorant/300/200' },
      { id: '2', name: 'World of Warcraft', slug: 'wow', image: 'https://picsum.photos/seed/wow/300/200' },
      { id: '3', name: 'League of Legends', slug: 'lol', image: 'https://picsum.photos/seed/lol/300/200' },
      { id: '4', name: 'Streaming', slug: 'streaming', image: 'https://picsum.photos/seed/netflix/300/200' },
    ];
    localStorage.setItem(LS_CATEGORIES, JSON.stringify(defaultCats));
  }
}

const getLocal = <T>(key: string, defaultVal: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultVal;
};

// --- PRODUCTS ---

export const getProducts = async (): Promise<Product[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('products').select('*');
    if (error) { console.error(error); return []; }
    return data.map((p: any) => ({
      ...p,
      deliveryMethod: p.delivery_method,
      subscriptionDurationDays: p.subscription_duration_days
    })) as Product[];
  } else {
    await new Promise(r => setTimeout(r, 500));
    return getLocal(LS_PRODUCTS, []);
  }
};

export const saveProduct = async (product: Product): Promise<void> => {
  if (supabase) {
    const dbProduct = {
      title: product.title,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      type: product.type,
      delivery_method: product.deliveryMethod,
      stock: product.stock,
      featured: product.featured,
      subscription_duration_days: product.subscriptionDurationDays
    };
    if (product.id && product.id.length > 10) {
       await supabase.from('products').update(dbProduct).eq('id', product.id);
    } else {
       await supabase.from('products').insert([dbProduct]);
    }
  } else {
    await new Promise(r => setTimeout(r, 500));
    const products = getLocal<Product[]>(LS_PRODUCTS, []);
    const index = products.findIndex((p) => p.id === product.id);
    if (index >= 0) products[index] = product;
    else products.push({ ...product, id: Math.random().toString(36).substr(2, 9) });
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(products));
  }
};

export const deleteProduct = async (id: string): Promise<void> => {
  if (supabase) {
    await supabase.from('products').delete().eq('id', id);
  } else {
    const products = getLocal<Product[]>(LS_PRODUCTS, []);
    const filtered = products.filter(p => p.id !== id);
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(filtered));
  }
};

// --- CATEGORIES ---

export const getCategories = async (): Promise<Category[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('categories').select('*');
    if (error) return [];
    return data as Category[];
  } else {
    return getLocal(LS_CATEGORIES, []);
  }
};

export const saveCategory = async (category: Category): Promise<void> => {
  if (supabase) {
    const dbCat = {
      name: category.name,
      image: category.image,
      slug: category.slug
    };
    if (category.id && category.id.length > 10) {
      await supabase.from('categories').update(dbCat).eq('id', category.id);
    } else {
      await supabase.from('categories').insert([dbCat]);
    }
  } else {
    const cats = getLocal<Category[]>(LS_CATEGORIES, []);
    const index = cats.findIndex(c => c.id === category.id);
    if (index >= 0) cats[index] = category;
    else cats.push({ ...category, id: Math.random().toString(36).substr(2, 9) });
    localStorage.setItem(LS_CATEGORIES, JSON.stringify(cats));
  }
};

export const deleteCategory = async (id: string): Promise<void> => {
  if (supabase) {
    await supabase.from('categories').delete().eq('id', id);
  } else {
    const cats = getLocal<Category[]>(LS_CATEGORIES, []);
    const filtered = cats.filter(c => c.id !== id);
    localStorage.setItem(LS_CATEGORIES, JSON.stringify(filtered));
  }
};

// --- SETTINGS (STRIPE) ---

export const getSettings = async (): Promise<StoreSettings> => {
  if (supabase) {
    const { data } = await supabase.from('store_settings').select('*').eq('id', 'config').single();
    if (data) {
      return {
        stripePublicKey: data.stripe_public_key || '',
        stripeSecretKey: data.stripe_secret_key || '',
        siteName: data.site_name || 'GameVault'
      };
    }
    return { stripePublicKey: '', stripeSecretKey: '', siteName: 'GameVault' };
  } else {
    return getLocal(LS_SETTINGS, { stripePublicKey: '', stripeSecretKey: '', siteName: 'GameVault' });
  }
};

export const saveSettings = async (settings: StoreSettings): Promise<void> => {
  if (supabase) {
    const dbSettings = {
      id: 'config',
      stripe_public_key: settings.stripePublicKey,
      stripe_secret_key: settings.stripeSecretKey,
      site_name: settings.siteName
    };
    const { error } = await supabase.from('store_settings').upsert(dbSettings);
    if (error) console.error(error);
  } else {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
  }
};

// --- ORDERS ---

export const createOrder = async (order: Order): Promise<void> => {
  if (supabase) {
    const dbOrder = {
      user_id: order.userId,
      items: order.items,
      total: order.total,
      status: order.status,
      date: order.date,
      payment_method: order.paymentMethod
    };
    const { error } = await supabase.from('orders').insert([dbOrder]);
    if (error) throw error;

    const subsToCreate: any[] = [];
    order.items.forEach(item => {
      if (item.type === ProductType.SUBSCRIPTION && item.subscriptionDurationDays) {
        const now = new Date();
        const expiry = new Date();
        expiry.setDate(now.getDate() + item.subscriptionDurationDays);
        subsToCreate.push({
          user_id: order.userId,
          product_id: item.id,
          product_name: item.title,
          start_date: now.toISOString(),
          expiry_date: expiry.toISOString(),
          is_active: true
        });
      }
    });
    if (subsToCreate.length > 0) {
      await supabase.from('subscriptions').insert(subsToCreate);
    }
  } else {
    const orders = getLocal<Order[]>(LS_ORDERS, []);
    orders.unshift(order);
    localStorage.setItem(LS_ORDERS, JSON.stringify(orders));

    const subs = getLocal<Subscription[]>(LS_SUBS, []);
    order.items.forEach(item => {
      if (item.type === ProductType.SUBSCRIPTION && item.subscriptionDurationDays) {
        const now = new Date();
        const expiry = new Date();
        expiry.setDate(now.getDate() + item.subscriptionDurationDays);
        subs.push({
          id: Math.random().toString(36).substr(2, 9),
          userId: order.userId,
          productId: item.id,
          productName: item.title,
          startDate: now.toISOString(),
          expiryDate: expiry.toISOString(),
          isActive: true
        });
      }
    });
    localStorage.setItem(LS_SUBS, JSON.stringify(subs));
  }
};

export const getOrders = async (): Promise<Order[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('orders').select('*').order('date', { ascending: false });
    if (error) return [];
    return data.map((o: any) => ({
      id: o.id,
      userId: o.user_id,
      items: o.items,
      total: o.total,
      status: o.status,
      date: o.date,
      paymentMethod: o.payment_method
    }));
  } else {
    return getLocal(LS_ORDERS, []);
  }
};

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('orders').select('*').eq('user_id', userId).order('date', { ascending: false });
    if (error) return [];
    return data.map((o: any) => ({
      id: o.id,
      userId: o.user_id,
      items: o.items,
      total: o.total,
      status: o.status,
      date: o.date,
      paymentMethod: o.payment_method
    }));
  } else {
    const orders = getLocal<Order[]>(LS_ORDERS, []);
    return orders.filter(o => o.userId === userId);
  }
};

// --- SUBSCRIPTIONS ---

export const getSubscriptions = async (userId: string): Promise<Subscription[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('subscriptions').select('*').eq('user_id', userId);
    if (error) return [];
    const now = new Date();
    return data.map((s: any) => ({
      id: s.id,
      userId: s.user_id,
      productId: s.product_id,
      productName: s.product_name,
      startDate: s.start_date,
      expiryDate: s.expiry_date,
      isActive: new Date(s.expiry_date) > now
    }));
  } else {
    const subs = getLocal<Subscription[]>(LS_SUBS, []);
    const now = new Date();
    return subs.filter(s => s.userId === userId).map(s => ({
      ...s,
      isActive: new Date(s.expiryDate) > now
    }));
  }
};

// --- ALERTS ---

export const createAlert = async (alert: AdminAlert): Promise<void> => {
  if (supabase) {
    await supabase.from('admin_alerts').insert([{
      user_id: alert.userId,
      message: alert.message,
      date: alert.date,
      is_read: alert.isRead,
      type: alert.type
    }]);
  } else {
    const alerts = getLocal<AdminAlert[]>(LS_ALERTS, []);
    alerts.unshift(alert);
    localStorage.setItem(LS_ALERTS, JSON.stringify(alerts));
  }
};

export const getUserAlerts = async (userId: string): Promise<AdminAlert[]> => {
  if (supabase) {
    const { data, error } = await supabase.from('admin_alerts').select('*').or(`user_id.eq.${userId},user_id.eq.all`).order('date', { ascending: false });
    if (error) return [];
    return data.map((a: any) => ({
      id: a.id,
      userId: a.user_id,
      message: a.message,
      date: a.date,
      isRead: a.is_read,
      type: a.type
    }));
  } else {
    const alerts = getLocal<AdminAlert[]>(LS_ALERTS, []);
    return alerts.filter(a => a.userId === userId || a.userId === 'all');
  }
};

// --- AUTH HELPERS ---

export const mockLogin = async (email: string): Promise<User> => {
  await new Promise(r => setTimeout(r, 800));
  
  if (email === 'org.sajjadali@gmail.com' || email.includes('admin')) {
      return DEMO_ADMIN_USER as User;
  }

  const usersDB = getLocal<any[]>(LS_USERS_DB, []);
  const foundUser = usersDB.find(u => u.email === email);
  if (foundUser) {
    return foundUser as User;
  }

  if (email === 'customer@gmail.com') {
    return DEMO_CUSTOMER_USER as User;
  }

  throw new Error("User not found in mock DB. Try signing up!");
};

export const registerUser = async (email: string, password: string, name: string): Promise<User> => {
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name } 
      }
    });
    if (error) throw error;
    if (!data.user) throw new Error("Registration failed");
    
    return {
      id: data.user.id,
      email: data.user.email!,
      name: name,
      role: 'user',
      balance: 0
    };
  } else {
    await new Promise(r => setTimeout(r, 800));
    const usersDB = getLocal<any[]>(LS_USERS_DB, []);
    
    if (usersDB.find(u => u.email === email)) {
      throw new Error("User already exists");
    }

    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      role: 'user',
      balance: 0
    };
    
    usersDB.push(newUser);
    localStorage.setItem(LS_USERS_DB, JSON.stringify(usersDB));
    return newUser as User;
  }
};