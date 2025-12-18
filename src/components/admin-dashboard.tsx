'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background">
       <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-4">
                    <Link href="/">
                        <Button variant="outline">&larr; Back to Dashboard</Button>
                    </Link>
                    <h1 className="text-xl font-bold font-headline text-foreground">
                        Admin Dashboard
                    </h1>
                </div>
            </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <Card>
            <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Manage your application settings and content.</CardDescription>
            </CardHeader>
            <CardContent>
                <Link href="/admin/playbook" className="flex items-center justify-between p-4 rounded-lg hover:bg-muted/50 transition-colors">
                    <div>
                        <h3 className="font-semibold">Coaching Playbook</h3>
                        <p className="text-sm text-muted-foreground">Manage the rules that trigger coaching alerts and emails.</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Link>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
