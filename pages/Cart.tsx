import React from 'react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Lock, CreditCard } from 'lucide-react';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, cartTotal, checkout, clearCart } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!user) {
      alert("Please login to checkout");
      return;
    }
    try {
      await checkout();
      navigate('/dashboard');
      alert("Order placed successfully! Check your dashboard.");
    } catch (e) {
      console.error(e);
      alert("Failed to place order.");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h2>
        <p className="text-slate-400 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/" className="inline-block bg-brand-500 text-white px-8 py-3 rounded-lg font-medium hover:bg-brand-400 transition">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="bg-brand-800 p-4 rounded-xl border border-brand-700 flex items-center gap-4">
              <img src={item.image} alt={item.title} className="w-20 h-20 object-cover rounded-lg" />
              <div className="flex-grow">
                <h3 className="font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.type} - {item.category}</p>
                <div className="mt-1 font-bold text-accent-500">${item.price.toFixed(2)}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-400">x{item.quantity}</span>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-500 hover:text-red-500 transition"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
          <button onClick={clearCart} className="text-sm text-red-400 hover:text-red-300">Clear Cart</button>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-brand-800 p-6 rounded-xl border border-brand-700 sticky top-24">
            <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Service Fee</span>
                <span>$2.00</span>
              </div>
              <div className="border-t border-brand-700 pt-3 flex justify-between text-white font-bold text-lg">
                <span>Total</span>
                <span>${(cartTotal + 2).toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              className="w-full bg-accent-600 hover:bg-accent-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 mb-4 transition"
            >
              <CreditCard size={20} />
              Checkout with Stripe
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <Lock size={12} />
              <span>Payments are secure and encrypted.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};