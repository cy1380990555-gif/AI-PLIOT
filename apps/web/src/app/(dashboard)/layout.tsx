'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { AlertBar } from '@/components/layout/alert-bar';
import { CopilotPanel } from '@/components/ai-copilot/copilot-panel';
import { CommandBar } from '@/components/ai-copilot/command-bar';
import { useCopilotStore } from '@/stores/copilot-store';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isOpen: copilotOpen } = useCopilotStore();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Alert Bar */}
        <AlertBar />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-6 py-6">{children}</div>
        </main>

        {/* Command Bar */}
        <div className="border-t border-border bg-background">
          <CommandBar />
        </div>
      </div>

      {/* AI Copilot Panel */}
      <CopilotPanel />
    </div>
  );
}
