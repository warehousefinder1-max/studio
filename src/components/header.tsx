'use client';

import { Button } from "@/components/ui/button";
import { Download, Upload, BarChart, LayoutGrid, ScatterChart as ScatterChartIcon, PieChart } from 'lucide-react';
import { ViewType } from './dashboard';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
    onUploadClick: () => void;
    onExportClick: () => void;
    currentView: ViewType;
    onSetView: (view: ViewType) => void;
}

const Logo = () => (
    <svg width="28" height="28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="logo-gradient-1" x1="0" y1="0" x2="100" y2="100">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
            <linearGradient id="logo-gradient-2" x1="100" y1="0" x2="0" y2="100">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
        </defs>
        <path d="M10 10 L50 2 L90 10 L90 60 C90 80 50 98 50 98 C50 98 10 80 10 60 Z" stroke="url(#logo-gradient-2)" strokeWidth="4" fill="none" />
        <path d="M30,55 C40,40 60,70 70,55" stroke="url(#logo-gradient-1)" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M35 30L80 20L65 45Z" fill="url(#logo-gradient-1)" />
    </svg>
);


export function AppHeader({ onUploadClick, onExportClick, currentView, onSetView }: AppHeaderProps) {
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
          </div>
        </div>
      </div>
    </header>
  );
}
