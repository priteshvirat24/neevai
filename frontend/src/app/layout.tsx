import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'NeevAI Dashboard',
  description: 'AI-powered construction drawing analysis platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900 flex font-sans">
        <Sidebar />
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
           {children}
        </main>
      </body>
    </html>
  );
}
