import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Link } from 'react-router-dom';
import { Search, Filter, Zap, Clock, ShieldCheck, ChevronRight } from 'lucide-react';

export const Home: React.FC = () => {
  const { products, categories } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-brand-900 min-h-screen">
      {/* Hero Section */}
      <div className="bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80')] bg-cover bg-center relative border-b border-brand-700">
        <div className="absolute inset-0 bg-brand-900/80 backdrop-blur-sm"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight drop-shadow-2xl">
            The Ultimate <span className="text-brand-500 bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-brand-600">Gaming Marketplace</span>
          </h1>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto drop-shadow-md">
            Securely buy and sell accounts, currency, items, and subscriptions. Instant delivery guaranteed.
          </p>
          
          <div className="max-w-2xl mx-auto relative group">
            <Search className="absolute left-4 top-3.5 h-6 w-6 text-slate-400 group-focus-within:text-brand-400 transition" />
            <input 
              type="text"
              placeholder="Search for games, items, or services..."
              className="w-full bg-brand-800/80 backdrop-blur border border-brand-600 rounded-full py-4 pl-14 pr-6 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition shadow-2xl"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="w-full md:w-64 space-y-6">
            <div className="bg-brand-800/50 backdrop-blur p-6 rounded-2xl border border-brand-700/50 shadow-lg">
              <div className="flex items-center gap-2 mb-4 text-white font-bold text-lg">
                <Filter size={20} className="text-brand-400" />
                <h3>Categories</h3>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition flex items-center justify-between group ${selectedCategory === 'All' ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'text-slate-400 hover:bg-brand-700/50 hover:text-white'}`}
                >
                  All Products
                  {selectedCategory === 'All' && <ChevronRight size={16} />}
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition flex items-center justify-between group ${selectedCategory === cat.name ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'text-slate-400 hover:bg-brand-700/50 hover:text-white'}`}
                  >
                    <div className="flex items-center gap-3">
                       {cat.image && <img src={cat.image} alt="" className="w-6 h-6 rounded-full object-cover border border-white/10" />}
                       {cat.name}
                    </div>
                    {selectedCategory === cat.name && <ChevronRight size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-brand-800 to-brand-900 p-6 rounded-2xl border border-brand-700 text-slate-300 text-sm space-y-5 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500"><Zap size={20} /></div>
                <span className="font-medium">Instant Delivery</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-green-500/10 rounded-lg text-green-500"><ShieldCheck size={20} /></div>
                <span className="font-medium">Secure Payment</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><Clock size={20} /></div>
                <span className="font-medium">24/7 Support</span>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  {selectedCategory === 'All' ? 'Featured Products' : selectedCategory}
                </h2>
                <p className="text-slate-400 text-sm">Find the best deals on {selectedCategory}</p>
              </div>
              <span className="bg-brand-800 px-3 py-1 rounded-lg text-slate-300 text-xs font-mono border border-brand-700">
                {filteredProducts.length} Results
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-brand-800/30 rounded-2xl border border-brand-700 border-dashed">
                <p className="text-slate-400 text-lg">No products found in this category.</p>
                <button onClick={() => setSelectedCategory('All')} className="mt-4 text-brand-400 hover:text-brand-300 underline">View all products</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <Link 
                    key={product.id} 
                    to={`/product/${product.id}`}
                    className="group bg-brand-800/50 backdrop-blur-sm rounded-2xl border border-brand-700 overflow-hidden hover:border-brand-500/50 hover:shadow-2xl hover:shadow-brand-500/10 transition-all duration-300 flex flex-col transform hover:-translate-y-1"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-900 to-transparent z-10 opacity-60"></div>
                      <img 
                        src={product.image} 
                        alt={product.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                      />
                      <div className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10 shadow-lg">
                        {product.type}
                      </div>
                      {product.deliveryMethod === 'Instant' && (
                        <div className="absolute top-3 left-3 z-20 bg-yellow-500 text-black px-2 py-1 rounded text-[10px] font-black uppercase tracking-wide flex items-center gap-1 shadow-lg shadow-yellow-500/20">
                          <Zap size={10} fill="currentColor" /> Instant
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-grow relative z-20">
                      <div className="text-xs font-bold text-brand-400 mb-1 uppercase tracking-wider">{product.category}</div>
                      <h3 className="font-bold text-white mb-3 line-clamp-2 text-lg group-hover:text-brand-300 transition-colors">{product.title}</h3>
                      <div className="mt-auto flex items-center justify-between pt-4 border-t border-brand-700/50">
                        <div>
                          <span className="text-xl font-extrabold text-white">${product.price.toFixed(2)}</span>
                        </div>
                        <button className="bg-brand-700 hover:bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-lg">
                          Details
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};