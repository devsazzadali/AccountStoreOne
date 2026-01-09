import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ShoppingCart, User, LogOut, Menu, X, Shield, LayoutDashboard, Loader, UserPlus } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, login, signup, logout, isLoading: isAuthLoading } = useAuth();
  const { cart, alerts } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Login/Signup Modal State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true); // Toggle between Login and Signup
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // Only for signup
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const openModal = () => {
    setIsLoginModalOpen(true);
    // Reset defaults
    setEmail('org.sajjadali@gmail.com');
    setPassword('password123');
    setName('');
    setAuthError('');
    setIsLoginMode(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError('');
    try {
      if (isLoginMode) {
        await login(email, password);
      } else {
        if (!name) throw new Error("Name is required for sign up.");
        await signup(email, password, name);
      }
      setIsLoginModalOpen(false);
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const unreadAlerts = alerts.filter(a => !a.isRead).length;

  return (
    <div className="min-h-screen bg-brand-900 flex flex-col">
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 bg-brand-800/95 backdrop-blur-sm border-b border-brand-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="bg-brand-500 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-brand-400">
                GameVault
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-slate-300 hover:text-white transition">Marketplace</Link>
              
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-accent-500 hover:text-accent-400 font-medium flex items-center gap-1">
                  <LayoutDashboard size={18} /> Admin Panel
                </Link>
              )}

              {/* Cart */}
              <Link to="/cart" className="relative text-slate-300 hover:text-white transition">
                <ShoppingCart className="h-6 w-6" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-brand-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </Link>

              {/* User Profile / Login */}
              {user ? (
                <div className="flex items-center gap-4">
                  <Link to="/dashboard" className="flex items-center gap-2 text-slate-300 hover:text-white relative">
                    <User className="h-6 w-6" />
                    <span className="text-sm font-medium">{user.name}</span>
                    {unreadAlerts > 0 && (
                      <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </Link>
                  <button onClick={logout} className="text-slate-400 hover:text-red-400">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={openModal}
                  className="bg-brand-500 hover:bg-brand-400 text-white px-4 py-2 rounded-md text-sm font-medium transition shadow-lg shadow-brand-500/20"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
               <Link to="/cart" className="mr-4 relative text-slate-300">
                <ShoppingCart className="h-6 w-6" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-brand-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-slate-300 hover:text-white p-2"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-brand-800 border-b border-brand-700">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium text-white bg-brand-900">Marketplace</Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-brand-700">Dashboard</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block px-3 py-2 rounded-md text-base font-medium text-accent-500 hover:bg-brand-700">Admin Panel</Link>
                  )}
                  <button onClick={logout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-brand-700">Sign Out</button>
                </>
              ) : (
                <button onClick={() => { setIsMenuOpen(false); openModal(); }} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-brand-400 hover:bg-brand-700">Sign In</button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Floating Chat Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
        <a href="#" className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition hover:scale-110 flex items-center justify-center">
            {/* WhatsApp Icon simulation */}
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.592 2.654-.698c1.005.549 1.956.848 3.031.848 3.179 0 5.765-2.587 5.765-5.766.001-3.181-2.585-5.769-5.765-5.769zm10.969 5.828c0 6.075-4.925 11-11 11-1.928 0-3.737-.492-5.337-1.353l-6.663 1.748 1.764-6.505c-1.006-1.666-1.59-3.604-1.59-5.666 0-6.075 4.925-11 11-11s11 4.925 11 11z"/></svg>
        </a>
        <a href="#" className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition hover:scale-110 flex items-center justify-center">
            {/* Telegram Icon simulation */}
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
        </a>
      </div>

      {/* Auth Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-brand-800 rounded-xl border border-brand-700 w-full max-w-md shadow-2xl relative animate-fade-in">
            <button 
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
            
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="bg-brand-500 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  {isLoginMode ? <User className="text-white h-6 w-6" /> : <UserPlus className="text-white h-6 w-6" />}
                </div>
                <h2 className="text-2xl font-bold text-white">
                  {isLoginMode ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-slate-400 mt-2">
                  {isLoginMode ? 'Sign in to manage your account' : 'Join GameVault today'}
                </p>
              </div>

              {authError && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-lg mb-4 text-sm">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                
                {!isLoginMode && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-brand-900 border border-brand-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition"
                      placeholder="Your Name"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-brand-900 border border-brand-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition"
                    placeholder="Enter your email"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-brand-900 border border-brand-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                {isLoginMode && (
                  <div className="text-xs text-slate-500 mt-2">
                     Demo: <span className="text-brand-400">org.sajjadali@gmail.com</span> / password123
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-brand-500 hover:bg-brand-400 text-white font-bold py-3 rounded-lg transition shadow-lg shadow-brand-500/20 mt-6 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader className="animate-spin h-5 w-5" /> : (isLoginMode ? 'Sign In' : 'Sign Up')}
                </button>
              </form>

              <div className="mt-6 text-center text-sm text-slate-400">
                {isLoginMode ? (
                  <>Don't have an account? <button onClick={() => setIsLoginMode(false)} className="text-brand-400 hover:text-brand-300 font-bold">Sign Up</button></>
                ) : (
                  <>Already have an account? <button onClick={() => setIsLoginMode(true)} className="text-brand-400 hover:text-brand-300 font-bold">Sign In</button></>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};