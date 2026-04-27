'use client';

import { useEffect, useState } from 'react';
import { MainNav } from '@/components/main-nav';
import { Sidebar } from '@/components/sidebar';
import { DashboardContent } from '@/components/dashboard-content';
import { initCongoDb } from '../src/db/congoDb';

export default function Home() {
  const [activeModule, setActiveModule] = useState('dashboard');

  useEffect(() => {
    initCongoDb().then(() => {
      console.log('CongoDB initialized successfully');
    }).catch((error) => {
      console.error('Failed to initialize CongoDB:', error);
    });
  }, []);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar Navigation */}
      <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <MainNav />
        <DashboardContent activeModule={activeModule} />
      </div>
    </div>
  );
}
