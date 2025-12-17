'use client';

import { Button } from "@/components/ui/button";
import { Download, Upload, Bot } from 'lucide-react';

interface AppHeaderProps {
    onUploadClick: () => void;
    onExportClick: () => void;
}

export function AppHeader({ onUploadClick, onExportClick }: AppHeaderProps) {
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
            <Button variant="outline" size="sm" onClick={onUploadClick}>
              <Upload className="mr-2 h-4 w-4" />
              Upload CSV
            </Button>
            <Button variant="default" size="sm" onClick={onExportClick}>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
