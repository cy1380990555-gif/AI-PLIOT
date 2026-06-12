'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Megaphone,
  TrendingUp,
  BarChart3,
  Wrench,
  Users,
  Bike,
  ChevronLeft,
  ChevronRight,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navItems = [
  { label: '工作台', icon: LayoutDashboard, href: '/dashboard' },
  { label: '营销中心', icon: Megaphone, href: '/dashboard/marketing' },
  { label: '销售中心', icon: TrendingUp, href: '/dashboard/sales' },
  { label: '运营中心', icon: BarChart3, href: '/dashboard/operation' },
  { label: '售后中心', icon: Wrench, href: '/dashboard/service' },
  { label: '客户管理', icon: Users, href: '/dashboard/customers' },
  { label: '车型库', icon: Bike, href: '/dashboard/motorcycles' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'relative flex h-full flex-col border-r border-border bg-sidebar transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center gap-2.5 px-4">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </div>
        {!collapsed && (
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold tracking-tight">AI-PLIOT</span>
            <Bike className="size-3.5 text-muted-foreground" />
          </div>
        )}
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
        {navItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="size-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User Section */}
      <div className="border-t border-border p-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-sidebar-accent/50',
                  collapsed && 'justify-center'
                )}
              >
                <Avatar className="size-8 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    李
                  </AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="flex flex-1 items-center justify-between overflow-hidden">
                    <div className="min-w-0 text-left">
                      <p className="truncate text-sm font-medium">李明远</p>
                      <p className="truncate text-xs text-muted-foreground">销售总监</p>
                    </div>
                    <Settings className="size-3.5 shrink-0 text-muted-foreground" />
                  </div>
                )}
              </button>
            }
          />
          <DropdownMenuContent side="right" align="end" className="w-48">
            <DropdownMenuItem>个人设置</DropdownMenuItem>
            <DropdownMenuItem>账号安全</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>退出登录</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Collapse Toggle */}
      <Button
        variant="outline"
        size="icon-xs"
        className="absolute -right-3 top-16 z-10 rounded-full border bg-background shadow-sm"
        onClick={onToggle}
      >
        {collapsed ? (
          <ChevronRight className="size-3" />
        ) : (
          <ChevronLeft className="size-3" />
        )}
      </Button>
    </aside>
  );
}
