import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ShoppingCart, CheckCircle, Shield, AlertCircle } from 'lucide-react';
import { Product } from '../types';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart } = useStore();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | undefined>(undefined);

  useEffect(() => {
    const found = products.find(p => p.id === id);
    setProduct(found);
  }, [id, products]);

  if (!product) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-400">
        Loading product...
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-brand-800 rounded-2xl border border-brand-700 overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Side */}
          <div className="h-64 md:h-auto relative bg-brand-900">
            <img 
              src={product.image} 
              alt={product.title} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info Side */}
          <div className="p-8 md:p-12 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-brand-700 text-brand-200 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {product.category}
                </span>
                <span className="bg-brand-900 border border-brand-700 text-slate-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {product.type}
                </span>
              </div>
              
              <h1 className="text-3xl font-extrabold text-white mb-4 leading-tight">{product.title}</h1>
              
              <div className="text-4xl font-bold text-accent-500 mb-6">
                ${product.price.toFixed(2)}
              </div>

              <p className="text-slate-300 mb-8 leading-relaxed">
                {product.description}
              </p>

              {/* Delivery Info */}
              <div className="bg-brand-900/50 rounded-xl p-6 border border-brand-700 mb-8 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${product.deliveryMethod === 'Instant' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-blue-500/20 text-blue-500'}`}>
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Delivery Method: {product.deliveryMethod}</h4>
                    <p className="text-slate-400 text-sm">
                      {product.deliveryMethod === 'Instant' 
                        ? 'You will receive the product immediately after payment.' 
                        : 'Seller will contact you to arrange delivery.'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-500/20 text-green-500">
                    <Shield size={20} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Buyer Protection</h4>
                    <p className="text-slate-400 text-sm">Funds held for 3 days after delivery to ensure safety.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
               {product.stock > 0 ? (
                <button 
                  onClick={handleAddToCart}
                  className="w-full bg-brand-500 hover:bg-brand-400 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-brand-500/25"
                >
                  <ShoppingCart size={20} />
                  Add to Cart
                </button>
               ) : (
                 <button disabled className="w-full bg-slate-700 text-slate-400 font-bold py-4 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                   <AlertCircle size={20} />
                   Out of Stock
                 </button>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};