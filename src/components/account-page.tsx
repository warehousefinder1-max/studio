
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function AccountPage() {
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
                Account
              </h1>
            </div>
          </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              Manage your account details here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Account content will go here */}
            <p className="text-muted-foreground">Account settings and information will be available here in the future.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
