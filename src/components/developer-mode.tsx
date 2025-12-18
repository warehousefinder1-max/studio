'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function DeveloperMode() {
  return (
    <div className="min-h-screen bg-background">
       <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-4">
                    <Link href="/admin">
                        <Button variant="outline">&larr; Back to Admin</Button>
                    </Link>
                    <h1 className="text-xl font-bold font-headline text-foreground">
                        Developer Mode
                    </h1>
                </div>
            </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        {/* Developer mode content will go here */}
      </main>
    </div>
  );
}
