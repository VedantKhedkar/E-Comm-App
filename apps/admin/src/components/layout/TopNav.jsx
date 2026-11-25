'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  Bell,
  Menu,
  User,
  LogOut,
  Shield,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useAdmin } from '../../store/adminContext';
import ImageWithFallback from '../ui/ImageWithFallback';

// Route to human-readable breadcrumb / title
const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/products/new': 'Add new product',
  '/categories': 'Categories',
  '/inventory': 'Inventory',
  '/orders': 'Orders',
  '/returns': 'Returns',
  '/customers': 'Customers',
  '/delivery-partners': 'Delivery partners',
  '/coupons': 'Coupons and offers',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/reviews': 'Reviews',
  '/support': 'Support',
  '/notifications': 'Notifications',
  '/banners': 'Banners and homepage',
  '/banners/new': 'Add new banner',
  '/homepage-cms': 'Homepage sections',
  '/content-pages': 'Content pages',
  '/tax-shipping': 'Tax and delivery',
  '/settings': 'Store settings',
  '/staff': 'Staff and roles',
  '/audit-logs': 'Audit log',
  '/help': 'Help',
};

export default function TopNav({ onToggleSidebar }) {
  const pathname = usePathname();
  const {
    currentUser,
    searchQuery,
    setSearchQuery,
    unreadNotificationsCount,
    setUnreadNotificationsCount,
    logout,
  } = useAdmin();

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Close profile dropdown on outside click or escape
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen]);

  // Find matching breadcrumb / title
  const currentTitle = ROUTE_TITLES[pathname] ||
    Object.keys(ROUTE_TITLES).find((r) => pathname.startsWith(r) && r !== '/dashboard')
      ? ROUTE_TITLES[Object.keys(ROUTE_TITLES).find((r) => pathname.startsWith(r) && r !== '/dashboard')]
      : 'Admin console';

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-outline/15 z-30 flex items-center justify-between px-4 sm:px-8 transition-[left] duration-200">
      {/* Left Area: Mobile Menu Button & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container lg:hidden shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[16px] font-semibold text-on-surface truncate">
            {currentTitle}
          </span>
        </div>
      </div>

      {/* Middle Area: Global Search */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 w-4 h-4 pointer-events-none" />
          <input
            type="text"
            className="w-full h-10 pl-10 pr-10 rounded-lg bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/60 text-[14px] border border-outline/20 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            placeholder="Search orders, products, customers..."
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant text-[13px] font-mono">
              /
            </kbd>
          </div>
        </div>
      </div>

      {/* Right Area: Notifications & Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/help"
          title="Store operations help"
          aria-label="Help Documentation"
          className="p-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors focus-visible:ring-2 focus-visible:ring-primary"
        >
          <HelpCircle className="w-5 h-5" />
        </Link>

        <Link
          href="/notifications"
          onClick={() => setUnreadNotificationsCount(0)}
          title="Notifications"
          aria-label="Notifications"
          className="relative p-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Bell className="w-5 h-5" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-white text-[13px] font-bold leading-none">
              {unreadNotificationsCount}
            </span>
          )}
        </Link>

        {/* User Profile Menu with Logout */}
        <div className="relative ml-1" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-haspopup="true"
            aria-expanded={profileOpen}
            className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-surface-container transition-colors focus-visible:ring-2 focus-visible:ring-primary cursor-pointer select-none"
          >
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-[14px] border border-primary/20 shrink-0">
              {currentUser?.name?.charAt(0) || 'O'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[14px] font-semibold text-on-surface leading-tight truncate max-w-[120px]">
                {currentUser?.name || 'Store Owner'}
              </span>
              <span className="text-[13px] text-on-surface-variant leading-tight truncate max-w-[120px]">
                {currentUser?.role || 'Owner'}
              </span>
            </div>
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-outline/20 shadow-xl py-1.5 z-40 focus:outline-none"
            >
              <div className="px-4 py-2 border-b border-outline/10">
                <p className="text-[14px] font-semibold text-on-surface truncate">
                  {currentUser?.name || 'Store Owner'}
                </p>
                <p className="text-[13px] text-on-surface-variant truncate">
                  {currentUser?.email || 'owner@bharatecommerce.in'}
                </p>
              </div>

              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
                className="w-full text-left px-4 py-2 text-[14px] font-medium text-on-surface hover:bg-surface-container flex items-center gap-2.5 transition-colors"
              >
                <User className="w-4 h-4 text-on-surface-variant" />
                <span>Store settings</span>
              </Link>

              <Link
                href="/staff"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
                className="w-full text-left px-4 py-2 text-[14px] font-medium text-on-surface hover:bg-surface-container flex items-center gap-2.5 transition-colors"
              >
                <Shield className="w-4 h-4 text-on-surface-variant" />
                <span>Staff & permissions</span>
              </Link>

              <div className="my-1 border-t border-outline/10" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                }}
                className="w-full text-left px-4 py-2 text-[14px] font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-600" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
