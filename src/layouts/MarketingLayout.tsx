import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Flame, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function MarketingLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-surface-100' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-shadow">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight text-surface-900">
                FIRE Clip <span className="text-brand-600">Machine</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link to="/" className="btn-ghost text-sm">Home</Link>
              <Link to="/pricing" className="btn-ghost text-sm">Pricing</Link>
              <a href="#how-it-works" className="btn-ghost text-sm">How It Works</a>
              <div className="w-px h-6 bg-surface-200 mx-2" />
              {session ? (
                <Link to="/dashboard" className="btn-primary text-sm">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm">Log In</Link>
                  <Link to="/signup" className="btn-primary text-sm">Start Free</Link>
                </>
              )}
            </nav>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-surface-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-surface-100 animate-slide-down">
            <div className="px-4 py-4 flex flex-col gap-2">
              <Link to="/" className="btn-ghost text-sm justify-start">Home</Link>
              <Link to="/pricing" className="btn-ghost text-sm justify-start">Pricing</Link>
              <div className="border-t border-surface-100 my-2" />
              {session ? (
                <Link to="/dashboard" className="btn-primary text-sm">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm justify-start">Log In</Link>
                  <Link to="/signup" className="btn-primary text-sm">Start Free</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-surface-900 text-surface-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center">
                  <Flame className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-white">FIRE Clip Machine</span>
              </div>
              <p className="text-sm text-surface-400 leading-relaxed">
                Turn your FIRE podcast episodes into viral, compliant short-form content in minutes.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FIRE Glossary</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-surface-800 mt-12 pt-8 text-sm text-surface-500 text-center">
            &copy; {new Date().getFullYear()} FIRE Clip Machine. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
