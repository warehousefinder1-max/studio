
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export function DeveloperMode() {
  return (
    <>
       <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-4">
                    <Link href="/settings">
                        <Button variant="outline">&larr; Back to Settings</Button>
                    </Link>
                    <h1 className="text-xl font-bold font-headline text-foreground">
                        Developer Mode
                    </h1>
                </div>
            </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Rules Engine</CardTitle>
              <CardDescription>
                Define and manage the rules that trigger automated coaching.
              </CardDescription>
            </div>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Rule
            </Button>
          </CardHeader>
          <CardContent>
            {/* Future content for rules will go here */}
             <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">The developer mode rules engine is not yet available.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
