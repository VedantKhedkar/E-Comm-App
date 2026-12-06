'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Store,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useAdmin } from '../../store/adminContext';
import { APP_CONFIG } from '../../lib/config';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAdmin();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isLoading, isAuthenticated, router]);

  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      await login(adminId, password);
      router.push('/dashboard');
    } catch (err) {
      if (err.status === 401) {
        setErrorMessage('Invalid email/phone or password. Please verify your credentials.');
      } else if (err.status === 423) {
        setErrorMessage('This account is temporarily locked due to multiple failed attempts. Please wait 15 minutes.');
      } else if (err.status === 429) {
        setErrorMessage('Too many login attempts. Please wait a moment before retrying.');
      } else {
        setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        {/* Main Authentication Card */}
        <div className="w-full bg-white rounded-2xl border border-outline/20 shadow-xl p-8 space-y-6">
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
              <Store className="w-7 h-7" />
            </div>

            <h1 className="text-[28px] font-semibold text-on-surface tracking-tight leading-tight">
              Sign in to store admin
            </h1>

            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Manage your catalog, orders, and delivery fleet in one secure dashboard.
            </p>
          </div>

          {/* Login Form */}
          <form className="space-y-4" onSubmit={handleLogin}>
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-600 rounded-xl text-[14px] font-medium flex items-start gap-2.5"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Email / Phone Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="adminId"
                className="block text-[14px] font-medium text-on-surface"
              >
                Admin email or mobile number
              </label>

              <div className="relative flex items-center">
                <input
                  id="adminId"
                  name="adminId"
                  type="text"
                  required
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter admin email or mobile"
                  className="w-full h-11 px-3.5 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="adminPassword"
                className="block text-[14px] font-medium text-on-surface"
              >
                Password
              </label>

              <div className="relative flex items-center">
                <input
                  id="adminPassword"
                  name="adminPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-3.5 pr-11 bg-surface-container-low text-on-surface rounded-lg text-[14px] border border-outline/20 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1 rounded transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[13px] text-on-surface-variant pt-1">
                Contact the store owner to reset your password.
              </p>
            </div>

            {/* Submit Button (48px Large) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary hover:bg-primary-container text-white rounded-xl text-[15px] font-semibold transition-all shadow-sm hover:shadow-md active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span>{loading ? 'Verifying credentials...' : 'Sign in to dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Verified Store Security Footer */}
          <div className="pt-4 border-t border-outline/10 flex items-center justify-center gap-2 text-[13px] text-on-surface-variant text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Encrypted store operations session</span>
          </div>
        </div>

        {/* Footer Support Note */}
        <div className="text-center mt-6 text-[13px] text-on-surface-variant space-y-1">
          <p>
            Need help? Contact support at{' '}
            <a
              href="mailto:support@bharatecommerce.in"
              className="text-primary hover:underline font-medium"
            >
              support@bharatecommerce.in
            </a>
          </p>
          <p className="text-on-surface-variant/70">
            {APP_CONFIG.brand.name} Digital Commerce Private Limited
          </p>
        </div>
      </div>
    </div>
  );
}
