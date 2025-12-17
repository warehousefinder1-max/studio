'use client';

import { Button } from "@/components/ui/button";
import { Download, Upload, Bot, BarChart, LayoutGrid, ScatterChart as ScatterChartIcon } from 'lucide-react';
import { ViewType } from './dashboard';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
    onUploadClick: () => void;
    onExportClick: () => void;
    currentView: ViewType;
    onSetView: (view: ViewType) => void;
}

export function AppHeader({ onUploadClick, onExportClick, currentView, onSetView }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Bot className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold font-headline text-foreground">
              Deal Insights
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
