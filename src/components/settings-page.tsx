
'use client';

import { useTheme } from 'next-themes';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();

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
                Settings
              </h1>
            </div>
          </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the look and feel of the application.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                    <Label htmlFor="theme-switch" className="font-medium">
                        Theme
                    </Label>
                    <p className="text-sm text-muted-foreground">
                        Select between light and dark mode.
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Label htmlFor="theme-switch">Light</Label>
                    <Switch
                        id="theme-switch"
                        checked={theme === 'dark'}
                        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    />
                    <Label htmlFor="theme-switch">Dark</Label>
                </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
