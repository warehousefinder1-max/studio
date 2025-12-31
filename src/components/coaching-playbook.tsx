
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export function CoachingPlaybook() {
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
                        Coaching Playbook
                    </h1>
                </div>
            </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Playbook Rules</CardTitle>
              <CardDescription>
                Manage the rules that trigger coaching alerts and automated emails.
              </CardDescription>
            </div>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Rule
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">No rules created yet.</p>
                <p className="text-sm text-muted-foreground">Click "Add New Rule" to get started.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
