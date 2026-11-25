import './globals.css';
import { AdminProvider } from '../store/adminContext';
import { APP_CONFIG } from '../lib/config';

export const metadata = {
  title: `${APP_CONFIG.brand.name} - Store Owner Admin Portal`,
  description: 'Single-store e-commerce administration and fulfillment portal.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-surface font-body-md text-body-md text-on-surface antialiased">
        <AdminProvider>{children}</AdminProvider>
      </body>
    </html>
  );
}
