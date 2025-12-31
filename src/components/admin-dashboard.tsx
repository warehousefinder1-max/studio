
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Cog, Shield, User, Settings, Book } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function AdminDashboard() {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar>
          <SidebarHeader>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/admin" isActive={pathname === '/admin'}>
                  <Shield />
                  Administration
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton href="/admin/account" isActive={pathname === '/admin/account'}>
                  <User />
                  Account
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton href="/admin/settings" isActive={pathname === '/admin/settings'}>
                  <Settings />
                  Settings
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton href="/admin/playbook" isActive={pathname === '/admin/playbook'}>
                  <Book />
                  Coaching Playbook
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton href="/admin/developer" isActive={pathname === '/admin/developer'}>
                  <Cog />
                  Developer Mode
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-4">
                  <Link href="/">
                    <Button variant="outline">&larr; Back to Dashboard</Button>
                  </Link>
                </div>
              </div>
            </div>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl font-bold font-headline">Administration</h1>
            <p className="text-muted-foreground mt-2">Welcome to the admin dashboard. Select an option from the sidebar to get started.</p>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
