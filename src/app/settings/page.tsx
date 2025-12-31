'use client'

import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function SettingsPage() {
  return (
    <>
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="outline">&larr; Back to Dashboard</Button>
              </Link>
            </div>
            <div className="flex items-center gap-4">
                 <Link href="/settings/account">
                    <Button variant="ghost">Account</Button>
                 </Link>
                 <Link href="/settings/settings">
                    <Button variant="ghost">Settings</Button>
                 </Link>
                 <Link href="/settings/playbook">
                    <Button variant="ghost">Coaching Playbook</Button>
                 </Link>
                 <Link href="/settings/developer">
                    <Button variant="ghost">Developer Mode</Button>
                 </Link>
            </div>
          </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-2xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground mt-2">Welcome to the settings dashboard. Select an option from the header to get started.</p>
      </main>
    </>
  );
}
