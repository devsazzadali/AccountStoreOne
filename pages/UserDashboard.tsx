import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getUserOrders, getSubscriptions } from '../services/supabaseService';
import { Order, Subscription } from '../types';
import { Package, Clock, AlertTriangle, Bell } from 'lucide-react';

export const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { alerts } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'subs'>('orders');

  useEffect(() => {
    if (user) {
      getUserOrders(user.id).then(setOrders);
      getSubscriptions(user.id).then(setSubs);
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header & Alerts */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user.name}</h1>
          <p className="text-slate-400">Manage your orders and subscriptions.</p>
        </div>
        <div className="bg-brand-800 px-4 py-2 rounded-lg border border-brand-700 mt-4 md:mt-0">
            <span className="text-sm text-slate-400">Balance:</span>
            <span className="ml-2 font-bold text-green-400">${user.balance.toFixed(2)}</span>
        </div>
      </div>

      {/* Real-time Alerts Block */}
      {alerts.length > 0 && (
        <div className="mb-8 space-y-3">
          {alerts.map(alert => (
            <div key={alert.id} className={`p-4 rounded-lg border flex items-center gap-3 ${
              alert.type === 'info' ? 'bg-blue-900/20 border-blue-800 text-blue-200' : 
              alert.type === 'warning' ? 'bg-yellow-900/20 border-yellow-800 text-yellow-200' :
              'bg-green-900/20 border-green-800 text-green-200'
            }`}>
              <Bell size={20} />
              <div>
                <span className="font-bold uppercase text-xs opacity-75 mr-2">Admin Message</span>
                {alert.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-brand-700 mb-8">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-2 font-medium text-sm transition ${activeTab === 'orders' ? 'text-brand-400 border-b-2 border-brand-400' : 'text-slate-400 hover:text-white'}`}
        >
          Order History
        </button>
        <button
          onClick={() => setActiveTab('subs')}
          className={`pb-4 px-2 font-medium text-sm transition ${activeTab === 'subs' ? 'text-brand-400 border-b-2 border-brand-400' : 'text-slate-400 hover:text-white'}`}
        >
          Subscriptions
        </button>
      </div>

      {/* Orders Content */}
      {activeTab === 'orders' && (
        <div className="bg-brand-800 rounded-xl border border-brand-700 overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No orders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-brand-900/50 text-xs uppercase text-slate-400 font-semibold">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-700">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-brand-700/30 transition">
                      <td className="px-6 py-4 font-mono text-sm text-slate-300">#{order.id}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">{new Date(order.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm font-bold text-white">${order.total.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                          order.status === 'Completed' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-300">
                        {order.items.map(i => i.title).join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Subscriptions Content */}
      {activeTab === 'subs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subs.length === 0 ? (
            <div className="col-span-full p-8 text-center bg-brand-800 rounded-xl border border-brand-700 text-slate-400">
              No active subscriptions.
            </div>
          ) : (
            subs.map(sub => (
              <div key={sub.id} className="bg-brand-800 p-6 rounded-xl border border-brand-700 relative overflow-hidden group">
                <div className={`absolute top-0 right-0 p-3 ${sub.isActive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                   {sub.isActive ? <Clock className="text-green-500" size={20} /> : <AlertTriangle className="text-red-500" size={20} />}
                </div>
                <h3 className="font-bold text-white mb-2">{sub.productName}</h3>
                <div className="space-y-2 text-sm text-slate-400">
                  <div className="flex justify-between">
                    <span>Started:</span>
                    <span>{new Date(sub.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Expires:</span>
                    <span className={sub.isActive ? 'text-white' : 'text-red-400'}>
                      {new Date(sub.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-brand-700">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                      sub.isActive ? 'bg-green-500 text-black' : 'bg-red-500 text-white'
                    }`}>
                      {sub.isActive ? 'ACTIVE' : 'EXPIRED'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};