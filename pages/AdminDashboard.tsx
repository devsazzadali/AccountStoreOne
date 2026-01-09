import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Product, ProductType, DeliveryMethod, Order, AdminAlert, Category, StoreSettings } from '../types';
import { saveProduct, deleteProduct, getOrders, createAlert, saveCategory, deleteCategory, saveSettings, getSettings } from '../services/supabaseService';
import { Plus, Trash2, Edit, Send, Package, Users, DollarSign, Settings, Layers, ShoppingBag, Bell, Save, Image as ImageIcon, CreditCard } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { products, categories, refreshProducts, refreshCategories, storeSettings } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'alerts' | 'settings'>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Product Form State
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    title: '', price: 0, category: '', type: ProductType.ACCOUNT, deliveryMethod: DeliveryMethod.INSTANT, stock: 1, description: '', image: ''
  });

  // Category Form State
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({ name: '', image: '', slug: '' });

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<Partial<StoreSettings>>({ stripePublicKey: '', stripeSecretKey: '', siteName: '' });

  // Alert Form State
  const [alertMsg, setAlertMsg] = useState('');

  useEffect(() => {
    refreshProducts();
    refreshCategories();
    getOrders().then(setOrders);
    if (storeSettings) setSettingsForm(storeSettings);
  }, [storeSettings]);

  if (!user || user.role !== 'admin') {
    return <div className="p-10 text-center text-red-500 font-bold text-xl">Access Denied. Admin only.</div>;
  }

  // --- HANDLERS ---

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title || !productForm.category) return alert("Title and Category are required");
    
    await saveProduct({
      ...productForm,
      id: productForm.id || Math.random().toString(36).substr(2, 9),
      image: productForm.image || `https://picsum.photos/seed/${Math.random()}/400/300`
    } as Product);
    
    setIsEditingProduct(false);
    setProductForm({});
    refreshProducts();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) return;

    await saveCategory({
      id: categoryForm.id || Math.random().toString(36).substr(2, 9),
      name: categoryForm.name,
      slug: categoryForm.name.toLowerCase().replace(/ /g, '-'),
      image: categoryForm.image || 'https://picsum.photos/300/200'
    } as Category);

    setIsEditingCategory(false);
    setCategoryForm({});
    refreshCategories();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettings(settingsForm as StoreSettings);
    alert("Settings Saved successfully!");
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Delete this product?")) {
      await deleteProduct(id);
      refreshProducts();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Delete this category?")) {
      await deleteCategory(id);
      refreshCategories();
    }
  };

  const handleSendAlert = async () => {
    if (!alertMsg) return;
    await createAlert({
      id: Math.random().toString(),
      userId: 'all',
      message: alertMsg,
      date: new Date().toISOString(),
      isRead: false,
      type: 'info'
    });
    setAlertMsg('');
    alert("Broadcast sent!");
  };

  // --- RENDER ---

  const SidebarItem = ({ id, icon: Icon, label }: any) => (
    <button 
      onClick={() => setActiveTab(id)} 
      className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${activeTab === id ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-500/20' : 'text-slate-400 hover:bg-brand-800 hover:text-white'}`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-brand-900 font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-brand-900 border-r border-brand-800 hidden md:flex flex-col p-6 fixed h-full z-10">
        <div className="mb-10 px-2">
          <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Admin Panel</h2>
          <p className="text-xs text-brand-500 font-bold uppercase tracking-widest mt-1">Premium Dashboard</p>
        </div>
        <nav className="space-y-2 flex-grow">
          <SidebarItem id="overview" icon={ShoppingBag} label="Overview" />
          <SidebarItem id="products" icon={Package} label="Products" />
          <SidebarItem id="categories" icon={Layers} label="Categories" />
          <SidebarItem id="orders" icon={Users} label="Orders" />
          <SidebarItem id="alerts" icon={Bell} label="Broadcasts" />
          <SidebarItem id="settings" icon={Settings} label="Settings" />
        </nav>
        <div className="mt-auto pt-6 border-t border-brand-800">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-700 flex items-center justify-center text-brand-300 font-bold">A</div>
              <div>
                <div className="text-sm font-bold text-white">{user.name}</div>
                <div className="text-xs text-brand-400">Super Admin</div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-72 p-8 overflow-y-auto">
        
        {/* Header */}
        <header className="mb-10 flex justify-between items-center">
           <div>
             <h1 className="text-3xl font-bold text-white capitalize">{activeTab}</h1>
             <p className="text-slate-400 text-sm mt-1">Manage your marketplace efficiently.</p>
           </div>
        </header>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
            <div className="bg-gradient-to-br from-brand-800 to-brand-900 p-6 rounded-2xl border border-brand-700/50 shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform">
              <div className="absolute right-0 top-0 p-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                   <div className="text-slate-400 font-medium mb-1">Total Revenue</div>
                   <div className="text-3xl font-bold text-white">${orders.reduce((acc, o) => acc + o.total, 0).toFixed(2)}</div>
                </div>
                <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl"><DollarSign size={24} /></div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-brand-800 to-brand-900 p-6 rounded-2xl border border-brand-700/50 shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform">
              <div className="absolute right-0 top-0 p-32 bg-purple-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                   <div className="text-slate-400 font-medium mb-1">Total Orders</div>
                   <div className="text-3xl font-bold text-white">{orders.length}</div>
                </div>
                <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl"><Users size={24} /></div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-brand-800 to-brand-900 p-6 rounded-2xl border border-brand-700/50 shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform">
              <div className="absolute right-0 top-0 p-32 bg-green-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                   <div className="text-slate-400 font-medium mb-1">Total Products</div>
                   <div className="text-3xl font-bold text-white">{products.length}</div>
                </div>
                <div className="p-3 bg-green-500/20 text-green-400 rounded-xl"><Package size={24} /></div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="animate-fade-in">
            <div className="flex justify-end mb-6">
              <button 
                onClick={() => { setProductForm({}); setIsEditingProduct(true); }}
                className="bg-brand-500 hover:bg-brand-400 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-brand-500/20 flex items-center gap-2 transition"
              >
                <Plus size={20} /> Add Product
              </button>
            </div>

            {isEditingProduct && (
              <div className="bg-brand-800 p-8 rounded-2xl border border-brand-700 mb-8 shadow-2xl relative">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Package className="text-brand-400" /> 
                  {productForm.id ? 'Edit Product' : 'New Product'}
                </h3>
                <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Product Title</label>
                    <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" placeholder="e.g. Valorant Account" value={productForm.title || ''} onChange={e => setProductForm({...productForm, title: e.target.value})} required />
                  </div>
                  
                  <div className="space-y-2">
                     <label className="text-sm text-slate-400">Price ($)</label>
                     <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" type="number" placeholder="0.00" value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: parseFloat(e.target.value)})} required />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Category</label>
                    <select className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" value={productForm.category || ''} onChange={e => setProductForm({...productForm, category: e.target.value})} required>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Product Type</label>
                    <select className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" value={productForm.type} onChange={e => setProductForm({...productForm, type: e.target.value as ProductType})}>
                      {Object.values(ProductType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Delivery Method</label>
                    <select className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" value={productForm.deliveryMethod} onChange={e => setProductForm({...productForm, deliveryMethod: e.target.value as DeliveryMethod})}>
                      {Object.values(DeliveryMethod).map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">Stock Quantity</label>
                    <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" type="number" value={productForm.stock || ''} onChange={e => setProductForm({...productForm, stock: parseInt(e.target.value)})} />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm text-slate-400">Image URL</label>
                    <div className="flex gap-2">
                      <input className="flex-1 bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" placeholder="https://..." value={productForm.image || ''} onChange={e => setProductForm({...productForm, image: e.target.value})} />
                      {productForm.image && <img src={productForm.image} alt="Preview" className="w-12 h-12 rounded object-cover border border-brand-600" />}
                    </div>
                  </div>

                  {productForm.type === ProductType.SUBSCRIPTION && (
                     <div className="space-y-2 md:col-span-2">
                        <label className="text-sm text-slate-400">Subscription Duration (Days)</label>
                        <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" type="number" value={productForm.subscriptionDurationDays || ''} onChange={e => setProductForm({...productForm, subscriptionDurationDays: parseInt(e.target.value)})} />
                     </div>
                  )}

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm text-slate-400">Description</label>
                    <textarea className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none h-32" value={productForm.description || ''} onChange={e => setProductForm({...productForm, description: e.target.value})} required />
                  </div>
                  
                  <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                    <button type="button" onClick={() => setIsEditingProduct(false)} className="px-6 py-2 text-slate-400 hover:text-white transition">Cancel</button>
                    <button type="submit" className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-8 py-2 rounded-lg font-bold shadow-lg shadow-green-600/20 transition">Save Product</button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-brand-800 rounded-2xl border border-brand-700 overflow-hidden shadow-xl">
              <table className="w-full text-left">
                <thead className="bg-brand-900 text-xs uppercase text-slate-400 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Image</th>
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-700/50">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-brand-700/30 transition">
                      <td className="px-6 py-4">
                        <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      </td>
                      <td className="px-6 py-4 text-white font-medium">{p.title}</td>
                      <td className="px-6 py-4 text-slate-400 text-sm">
                        <span className="bg-brand-900 border border-brand-700 px-2 py-1 rounded">{p.category}</span>
                      </td>
                      <td className="px-6 py-4 text-green-400 font-mono">${p.price.toFixed(2)}</td>
                      <td className="px-6 py-4 flex justify-end gap-2">
                        <button onClick={() => { setProductForm(p); setIsEditingProduct(true); }} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition"><Edit size={16} /></button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="animate-fade-in">
             <div className="flex justify-end mb-6">
              <button 
                onClick={() => { setCategoryForm({}); setIsEditingCategory(true); }}
                className="bg-brand-500 hover:bg-brand-400 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-brand-500/20 flex items-center gap-2 transition"
              >
                <Plus size={20} /> Add Category
              </button>
            </div>

            {isEditingCategory && (
              <div className="bg-brand-800 p-8 rounded-2xl border border-brand-700 mb-8 shadow-2xl">
                 <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Layers className="text-brand-400" /> {categoryForm.id ? 'Edit Category' : 'New Category'}
                </h3>
                <form onSubmit={handleSaveCategory} className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm text-slate-400">Category Name</label>
                        <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" value={categoryForm.name || ''} onChange={e => setCategoryForm({...categoryForm, name: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-slate-400">Image URL</label>
                        <input className="w-full bg-brand-900 border border-brand-600 p-3 rounded-lg text-white focus:ring-2 focus:ring-brand-500 outline-none" value={categoryForm.image || ''} onChange={e => setCategoryForm({...categoryForm, image: e.target.value})} placeholder="https://..." />
                      </div>
                   </div>
                   <div className="flex justify-end gap-3">
                      <button type="button" onClick={() => setIsEditingCategory(false)} className="px-6 py-2 text-slate-400 hover:text-white transition">Cancel</button>
                      <button type="submit" className="bg-brand-500 hover:bg-brand-400 text-white px-8 py-2 rounded-lg font-bold shadow-lg transition">Save Category</button>
                   </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(cat => (
                <div key={cat.id} className="bg-brand-800 rounded-xl border border-brand-700 overflow-hidden group">
                  <div className="h-32 bg-brand-900 relative">
                    <img src={cat.image || 'https://via.placeholder.com/300x200'} alt={cat.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-800 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 font-bold text-xl text-white shadow-black drop-shadow-lg">{cat.name}</div>
                  </div>
                  <div className="p-4 flex justify-between items-center bg-brand-800">
                    <span className="text-xs text-slate-500 font-mono">ID: {cat.id.substring(0,6)}...</span>
                    <div className="flex gap-2">
                       <button onClick={() => { setCategoryForm(cat); setIsEditingCategory(true); }} className="p-2 text-blue-400 hover:bg-brand-700 rounded-lg"><Edit size={16} /></button>
                       <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 text-red-400 hover:bg-brand-700 rounded-lg"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB (STRIPE) */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in max-w-3xl">
            <div className="bg-brand-800 p-8 rounded-2xl border border-brand-700 shadow-2xl">
              <div className="flex items-center gap-4 mb-8 border-b border-brand-700 pb-6">
                <div className="p-4 bg-accent-500/10 rounded-2xl text-accent-500">
                  <CreditCard size={32} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Payment Configuration</h2>
                  <p className="text-slate-400">Setup Stripe and store details.</p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-300">Stripe Publishable Key</label>
                  <input 
                    type="text" 
                    className="w-full bg-brand-900 border border-brand-600 p-4 rounded-xl text-white focus:ring-2 focus:ring-accent-500 outline-none font-mono text-sm"
                    placeholder="pk_test_..." 
                    value={settingsForm.stripePublicKey || ''} 
                    onChange={e => setSettingsForm({...settingsForm, stripePublicKey: e.target.value})} 
                  />
                  <p className="text-xs text-slate-500">Found in your Stripe Dashboard under Developers > API Keys.</p>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-300">Stripe Secret Key</label>
                  <input 
                    type="password" 
                    className="w-full bg-brand-900 border border-brand-600 p-4 rounded-xl text-white focus:ring-2 focus:ring-accent-500 outline-none font-mono text-sm"
                    placeholder="sk_test_..." 
                    value={settingsForm.stripeSecretKey || ''} 
                    onChange={e => setSettingsForm({...settingsForm, stripeSecretKey: e.target.value})} 
                  />
                  <p className="text-xs text-red-400/70 flex items-center gap-1"><Bell size={12}/> Never share your secret key.</p>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-300">Store Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-brand-900 border border-brand-600 p-4 rounded-xl text-white focus:ring-2 focus:ring-accent-500 outline-none"
                    placeholder="GameVault" 
                    value={settingsForm.siteName || ''} 
                    onChange={e => setSettingsForm({...settingsForm, siteName: e.target.value})} 
                  />
                </div>

                <div className="pt-6">
                  <button type="submit" className="bg-accent-600 hover:bg-accent-500 text-white w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-accent-600/20 flex items-center justify-center gap-2 transition">
                    <Save size={20} /> Save Configuration
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ALERTS TAB */}
        {activeTab === 'alerts' && (
           <div className="max-w-2xl animate-fade-in">
              <div className="bg-brand-800 p-8 rounded-2xl border border-brand-700 shadow-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Global Broadcast</h2>
                <div className="space-y-4">
                  <label className="text-slate-400">Message to display in user dashboards:</label>
                  <textarea 
                    className="w-full bg-brand-900 border border-brand-600 rounded-xl p-4 text-white h-32 focus:ring-2 focus:ring-brand-500 outline-none"
                    placeholder="e.g., 'Maintenance scheduled for tonight' or 'Flash sale on Currency!'"
                    value={alertMsg}
                    onChange={(e) => setAlertMsg(e.target.value)}
                  />
                  <button 
                    onClick={handleSendAlert}
                    className="bg-brand-500 hover:bg-brand-400 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold w-full justify-center transition"
                  >
                    <Send size={18} /> Send Alert
                  </button>
                </div>
              </div>
           </div>
        )}

         {/* ORDERS TAB */}
        {activeTab === 'orders' && (
           <div className="animate-fade-in">
             <div className="bg-brand-800 rounded-2xl border border-brand-700 p-6 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-brand-900 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-6 py-4">Order ID</th>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Payment</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-700">
                    {orders.map(o => (
                      <tr key={o.id} className="hover:bg-brand-700/50">
                        <td className="px-6 py-4 font-mono text-sm text-slate-300">#{o.id.substring(0,8)}</td>
                        <td className="px-6 py-4 text-white">{o.userId}</td>
                        <td className="px-6 py-4 text-green-400 font-bold">${o.total.toFixed(2)}</td>
                        <td className="px-6 py-4 text-slate-300 text-sm">{o.paymentMethod}</td>
                        <td className="px-6 py-4 text-slate-400 text-sm">{new Date(o.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                           <span className="bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded text-xs font-bold uppercase">{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
           </div>
        )}

      </div>
    </div>
  );
};