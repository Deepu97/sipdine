'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = () => {
    const newTheme = (resolvedTheme || theme) === 'dark' ? 'light' : 'dark';
    console.log('[v0] Toggling theme to:', newTheme);
    setTheme(newTheme);
  };

  if (!mounted) {
    return (
      <div className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-secondary/10 animate-pulse" />
    );
  }

  const isDark = (resolvedTheme || theme) === 'dark';

  return (
    <button
      onClick={handleToggle}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-secondary/10 hover:bg-secondary/20 transition-colors"
      aria-label="Toggle theme"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-yellow-400" />
      ) : (
        <Moon className="w-5 h-5 text-slate-600" />
      )}
    </button>
  );
}
