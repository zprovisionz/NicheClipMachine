import { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  LayoutDashboard,
  Mic2,
  Upload,
  Settings,
  LogOut,
  Menu,
  X,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { TIER_LIMITS } from '../types';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/dashboard/episodes', icon: Mic2, label: 'Episodes', end: false },
  { to: '/dashboard/upload', icon: Upload, label: 'Upload', end: false },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings', end: false },
];

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const tier = profile?.subscription_tier ?? 'free';
  const limit = TIER_LIMITS[tier];
  const used = profile?.episodes_used_this_month ?? 0;
  const usagePercent = Math.min((used / limit.episodes) * 100, 100);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="w-8 h-8 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center shadow-sm">
          <Flame className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-surface-900 tracking-tight">FIRE Clip</span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-brand-50 text-brand-700 shadow-sm'
                  : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
              }`
            }
          >
            <item.icon className="w-4.5 h-4.5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-3 space-y-3">
        <div className="p-4 rounded-xl bg-surface-50 border border-surface-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-surface-500 uppercase tracking-wider">Usage</span>
            <span className="badge bg-brand-50 text-brand-700 border border-brand-200">{limit.label}</span>
          </div>
          <div className="flex items-baseline gap-1 mb-2">
            <span className="text-2xl font-bold text-surface-900">{used}</span>
            <span className="text-sm text-surface-400">/ {limit.episodes === 999 ? 'Unlimited' : limit.episodes}</span>
          </div>
          {limit.episodes !== 999 && (
            <div className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  usagePercent >= 90 ? 'bg-red-500' : usagePercent >= 70 ? 'bg-amber-500' : 'bg-brand-500'
                }`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          )}
          {tier === 'free' || tier === 'starter' ? (
            <Link
              to="/pricing"
              className="flex items-center gap-1.5 mt-3 text-xs font-semibold text-accent-600 hover:text-accent-700 transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              Upgrade Plan
              <ChevronRight className="w-3 h-3" />
            </Link>
          ) : null}
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-surface-500 hover:text-red-600 hover:bg-red-50 transition-all duration-150"
        >
          <LogOut className="w-4.5 h-4.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-50">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col bg-white border-r border-surface-200">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="fixed inset-0 bg-surface-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl animate-slide-down">
            <div className="absolute top-4 right-4">
              <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-surface-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-surface-200">
          <div className="flex items-center justify-between h-14 px-4 sm:px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-surface-100"
            >
              <Menu className="w-5 h-5 text-surface-600" />
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-surface-900">
                  {profile?.display_name || 'User'}
                </p>
                <p className="text-xs text-surface-400">{profile?.podcast_name || 'My Podcast'}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-accent-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {(profile?.display_name || 'U')[0].toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
