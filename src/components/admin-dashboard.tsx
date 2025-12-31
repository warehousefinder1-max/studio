
'use client';

import { Cog, Shield, User, Settings, Book } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from './ui/button';

export function AdminDashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
        <div className="flex-1">
            {children}
        </div>
    </div>
  );
}
