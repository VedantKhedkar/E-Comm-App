'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Package,
  FolderTree,
  Warehouse,
  Receipt,
  RotateCcw,
  Truck,
  Users,
  Star,
  Headphones,
  Image as ImageIcon,
  Tag,
  Bell,
  CreditCard,
  BarChart3,
  Settings,
  Percent,
  FileText,
  Shield,
  History,
  HelpCircle,
  ChevronDown,
  Store,
  LogOut,
  SlidersHorizontal,
} from 'lucide-react';
import { useAdmin } from '../../store/adminContext';
import { APP_CONFIG } from '../../lib/config';

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const { logout, pendingReturnsCount, currentUser } = useAdmin();

  // Collapsible state for navigation sections
  const [collapsedSections, setCollapsedSections] = useState({
    Settings: true, // Default collapsed to reduce initial density
  });

  const toggleSection = (sectionTitle) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle],
    }));
  };

  const navSections = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid, isDashboard: true },
      ],
    },
    {
      title: 'Catalog',
      items: [
        { label: 'Products', href: '/products', icon: Package },
        { label: 'Categories', href: '/categories', icon: FolderTree },
        { label: 'Inventory', href: '/inventory', icon: Warehouse },
      ],
    },
    {
      title: 'Orders and delivery',
      items: [
        { label: 'Orders', href: '/orders', icon: Receipt },
        {
          label: 'Returns',
          href: '/returns',
          icon: RotateCcw,
          badge: pendingReturnsCount > 0 ? pendingReturnsCount : null,
        },
        { label: 'Delivery partners', href: '/delivery-partners', icon: Truck },
      ],
    },
    {
      title: 'Customers',
      items: [
        { label: 'Customers', href: '/customers', icon: Users },
        { label: 'Reviews', href: '/reviews', icon: Star },
        { label: 'Support', href: '/support', icon: Headphones },
      ],
    },
    {
      title: 'Marketing',
      items: [
        { label: 'Banners and homepage', href: '/banners', icon: ImageIcon },
        { label: 'Homepage sections', href: '/homepage-cms', icon: SlidersHorizontal },
        { label: 'Coupons and offers', href: '/coupons', icon: Tag },
        { label: 'Notifications', href: '/notifications', icon: Bell },
      ],
    },
    {
      title: 'Money',
      items: [
        { label: 'Payments', href: '/payments', icon: CreditCard },
        { label: 'Reports', href: '/reports', icon: BarChart3 },
      ],
    },
    {
      title: 'Settings',
      items: [
        { label: 'Store settings', href: '/settings', icon: Settings },
        { label: 'Tax and delivery', href: '/tax-shipping', icon: Percent },
        { label: 'Content pages', href: '/content-pages', icon: FileText },
        { label: 'Staff and roles', href: '/staff', icon: Shield },
        { label: 'Audit log', href: '/audit-logs', icon: History },
        { label: 'Help', href: '/help', icon: HelpCircle },
      ],
    },
  ];

  const isItemActive = (item) => {
    if (item.isDashboard) {
      return pathname === '/' || pathname === '/dashboard';
    }
    return pathname.startsWith(item.href);
  };

  return (
    <>
      {/* Mobile / tablet overlay backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-white border-r border-outline/20 z-50 flex flex-col justify-between transition-transform duration-200 select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header (64px) */}
          <div className="h-16 px-5 flex items-center gap-3 border-b border-outline/10 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-[16px] font-semibold text-on-surface truncate leading-tight">
                {APP_CONFIG.brand.name}
              </span>
              <span className="text-[13px] text-on-surface-variant truncate">
                Store admin
              </span>
            </div>
          </div>

          {/* Navigation Links grouped under plain headings */}
          <div className="overflow-y-auto flex-1 px-3 py-4 space-y-5">
            {navSections.map((section) => {
              const isCollapsed = collapsedSections[section.title];
              const hasActiveChild = section.items.some(isItemActive);

              return (
                <div key={section.title} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title)}
                    className="w-full flex items-center justify-between px-3 py-1 text-[13px] font-medium text-on-surface-variant/80 hover:text-on-surface transition-colors cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isCollapsed && !hasActiveChild ? '-rotate-90' : ''
                      }`}
                    />
                  </button>

                  {(!isCollapsed || hasActiveChild) && (
                    <nav className="space-y-0.5">
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        const active = isItemActive(item);

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={onClose}
                            aria-current={active ? 'page' : undefined}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-[14px] font-medium transition-colors ${
                              active
                                ? 'bg-primary text-white shadow-xs'
                                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-on-surface-variant'}`} />
                              <span className="truncate">{item.label}</span>
                            </div>

                            {item.badge !== null && item.badge !== undefined && (
                              <span
                                className={`h-5 min-w-5 px-1.5 rounded-full text-[13px] font-semibold flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-white text-primary'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </nav>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer with Signed-in user and quick logout */}
        <div className="p-3 border-t border-outline/10 bg-surface-container-lowest shrink-0">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-semibold text-on-surface truncate">
                {currentUser?.name || 'Store Owner'}
              </span>
              <span className="text-[13px] text-on-surface-variant truncate">
                {currentUser?.role || 'Administrator'}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-on-surface-variant hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
