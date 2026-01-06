'use client';

import { Button } from "@/components/ui/button";
import { Download, Upload, BarChart, LayoutGrid, ScatterChart as ScatterChartIcon, PieChart, Settings, LogOut } from 'lucide-react';
import { ViewType } from './dashboard';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useUser, auth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { doc } from "firebase/firestore";

interface AppHeaderProps {
    onUploadClick: () => void;
    onExportClick: () => void;
    currentView: ViewType;
    onSetView: (view: ViewType) => void;
}

const Logo = () => (
    <svg width="28" height="28" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="shield-gradient" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#001F3F"/>
                <stop offset="1" stopColor="#004AAD"/>
            </linearGradient>
            <linearGradient id="swoosh-gradient" x1="10" y1="55" x2="70" y2="25" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F942A8"/>
                <stop offset="1" stopColor="#A855F7"/>
            </linearGradient>
             <linearGradient id="c-gradient" x1="30" y1="70" x2="50" y2="50" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F942A8"/>
                <stop offset="1" stopColor="#A855F7"/>
            </linearGradient>
        </defs>
        <path d="M40 0L76 10V45C76 65 40 78 40 78C40 78 4 65 4 45V10L40 0Z" fill="url(#shield-gradient)" />
        <path d="M40 0L76 10V45C76 65 40 78 40 78C40 78 4 65 4 45V10L40 0Z" fill="black" fillOpacity="0.2"/>
        <path d="M54 68C52.4 68 51.5 68.5 50 67C45 64 45.5 59 46.5 57C48 54 55 53 58.5 56C62 59 62 64.5 59.5 67.5C57.5 70 55 69 54 68Z" fill="url(#c-gradient)" transform="rotate(-15 50 60)"/>
        <path d="M15 45 C 25 30, 60 25, 70 15" stroke="url(#swoosh-gradient)" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M65 20L70 15L75 20" stroke="url(#swoosh-gradient)" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M25 42L35 50L45 42" stroke="#F942A8" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d_ignore="M55 42L65 50L75 42" d="M55 48L65 56L75 48" stroke="#F942A8" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g stroke="#F942A8" strokeWidth="1.5" fill="none">
            <path d="M38 25 C 36 22, 32 22, 30 25 C 28 28, 28 32, 30 35 L 38 35" />
            <path d="M42 25 C 44 22, 48 22, 50 25 C 52 28, 52 32, 50 35 L 42 35" />
            <path d="M34 39 C 32 42, 36 42, 38 39 C 40 36, 40 32, 38 29 L 34 29" />
            <path d="M46 39 C 48 42, 44 42, 42 39 C 40 36, 40 32, 42 29 L 46 29" />
            <circle cx="40" cy="32" r="2" />
        </g>
    </svg>
);


export function AppHeader({ onUploadClick, onExportClick, currentView, onSetView }: AppHeaderProps) {
  const { user } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: userProfile } = useDoc(userDocRef);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };
  
  const firstName = user?.displayName?.split(' ')[0];
  const isAdmin = userProfile?.role === 'admin';

  return (
    <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Logo />
            <h1 className="text-xl font-bold font-headline text-foreground">
              Salesense.ai
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                <Button variant={currentView === 'cards' ? 'secondary' : 'ghost'} size="sm" onClick={() => onSetView('cards')} className={cn("h-8 px-3", currentView === 'cards' && "bg-background shadow-sm")}>
                    <LayoutGrid className="mr-2 h-4 w-4"/>
                    Cards
                </Button>
                <Button variant={currentView === 'graph' ? 'secondary' : 'ghost'} size="sm" onClick={() => onSetView('graph')} className={cn("h-8 px-3", currentView === 'graph' && "bg-background shadow-sm")}>
                    <BarChart className="mr-2 h-4 w-4"/>
                    Graph
                </Button>
                 <Button variant={currentView === 'scatter' ? 'secondary' : 'ghost'} size="sm" onClick={() => onSetView('scatter')} className={cn("h-8 px-3", currentView === 'scatter' && "bg-background shadow-sm")}>
                    <ScatterChartIcon className="mr-2 h-4 w-4"/>
                    Scatter
                </Button>
                <Button variant={currentView === 'leads' ? 'secondary' : 'ghost'} size="sm" onClick={() => onSetView('leads')} className={cn("h-8 px-3", currentView === 'leads' && "bg-background shadow-sm")}>
                    <PieChart className="mr-2 h-4 w-4"/>
                    Lead Source
                </Button>
            </div>
            <div className="h-6 border-l border-border/70 mx-2"></div>
            <Button variant="outline" size="sm" onClick={onUploadClick}>
              <Upload className="mr-2 h-4 w-4" />
              Upload
            </Button>
            <Button variant="default" size="sm" onClick={onExportClick}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            {user && (
              <>
                <div className="h-6 border-l border-border/70 mx-2"></div>
                <span className="text-sm font-medium text-muted-foreground">Hi, {firstName}</span>
                {isAdmin && (
                  <Link href="/admin">
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <Settings className="h-4 w-4" />
                      <span className="sr-only">Settings</span>
                    </Button>
                  </Link>
                )}
                <Button variant="outline" size="icon" onClick={handleSignOut} className="h-9 w-9">
                    <LogOut className="h-4 w-4" />
                    <span className="sr-only">Sign Out</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
