import React from 'react';
import { ThemeToggle } from './ThemeToggle';
import { Satellite } from 'lucide-react';

export const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-textMain font-sans flex flex-col">
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Satellite className="text-primary w-8 h-8" />
            <h1 className="text-xl font-bold tracking-tight">Orbit<span className="text-primary">Dash</span></h1>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
          </div>
        </div>
      </header>
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="bg-surface border-t border-gray-200 dark:border-gray-800 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-textMuted">
          &copy; {new Date().getFullYear()} OrbitDash. Built with React & Vite.
        </div>
      </footer>
    </div>
  );
};
