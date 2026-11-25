'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import TopNav from '../../components/layout/TopNav';
import { useAdmin } from '../../store/adminContext';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Lock, ShieldAlert } from 'lucide-react';

const ROUTE_PERMISSIONS = {
  '/dashboard': 'dashboard:view',
  '/products/new': 'products:create',
  '/products': 'products:view',
  '/categories': 'products:view',
  '/inventory': 'inventory:view',
  '/orders': 'orders:view',
  '/returns': 'returns:view',
  '/customers': 'customers:view',
  '/delivery-partners': 'deliveryPartners:view',
  '/coupons': 'coupons:view',
  '/payments': 'payments:view',
  '/reports': 'reports:view',
  '/reviews': 'reviews:view',
  '/support': 'support:view',
  '/notifications': 'notifications:view',
  '/banners': 'contentPages:view',
  '/homepage-cms': 'contentPages:view',
  '/content-pages': 'contentPages:view',
  '/tax-shipping': 'taxShipping:view',
  '/settings': 'settings:view',
  '/staff': 'staff:view',
  '/audit-logs': 'auditLogs:view',
};

export default function AdminLayout({ children }) {
  const { isAuthenticated, isLoading, hasPermission } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Route protection: redirect to /login when unauthenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  // If loading session, display clean spinner
  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-on-surface">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-[14px] font-medium text-on-surface-variant">Verifying admin session...</p>
      </div>
    );
  }

  // If unauthenticated, display sign-in notice and redirect
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-on-surface text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 text-primary">
          <Lock className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-[20px] font-semibold text-on-surface">Admin session required</h2>
        <p className="text-[14px] text-on-surface-variant max-w-sm mt-1 mb-6">
          You are signed out of the BharatEcommerce store administration portal.
        </p>
        <Link
          href="/login"
          className="h-10 px-5 inline-flex items-center justify-center bg-primary hover:bg-primary-container text-white rounded-lg text-[14px] font-medium transition-colors shadow-xs"
        >
          Sign in to admin portal
        </Link>
      </div>
    );
  }

  // Check route-level permission (match longest prefix first)
  const matchingRoute = Object.keys(ROUTE_PERMISSIONS)
    .sort((a, b) => b.length - a.length)
    .find((route) => pathname === route || pathname.startsWith(`${route}/`));
  const requiredPerm = matchingRoute ? ROUTE_PERMISSIONS[matchingRoute] : null;
  const isAuthorized = !requiredPerm || hasPermission(requiredPerm);

  return (
    <div className="min-h-screen bg-surface text-on-surface antialiased overflow-x-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64 flex flex-col min-h-screen transition-[padding] duration-200">
        <TopNav onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <main className="relative flex-1 pt-16 bg-surface min-h-screen">
          <div className="max-w-[1280px] mx-auto w-full p-4 sm:p-8">
            {!isAuthorized ? (
              <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-outline/20">
                <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 text-red-600">
                  <ShieldAlert className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-[20px] font-semibold text-on-surface">Access Denied (403)</h2>
                <p className="text-[14px] text-on-surface-variant max-w-md mt-2 mb-2">
                  You need the <code className="px-2 py-0.5 bg-surface-container-high rounded text-red-600 font-mono text-[13px]">{requiredPerm}</code> permission to view this page.
                </p>
                <p className="text-[13px] text-on-surface-variant max-w-sm mb-6">
                  Please contact your store administrator or owner to request access.
                </p>
                <Link
                  href="/dashboard"
                  className="h-10 px-5 inline-flex items-center justify-center bg-primary hover:bg-primary-container text-white rounded-lg text-[14px] font-medium transition-colors shadow-xs"
                >
                  Return to dashboard
                </Link>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
