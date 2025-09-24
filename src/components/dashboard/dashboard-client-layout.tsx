'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  LogOut,
  Image as ImageIcon,
  Settings,
  User,
  ChevronRight,
  HelpCircle,
  Newspaper,
  Briefcase,
  Tags,
  ShoppingBag,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { logout } from '@/lib/actions';
import type { SessionPayload } from '@/lib/definitions';

export function DashboardClientLayout({
  children,
  session,
}: {
  children: React.ReactNode;
  session: SessionPayload;
}) {
  const pathname = usePathname();
  const user = session.user;
  const userInitials = user.name?.split(' ').map((n) => n[0]).join('') || 'A';

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      href: '/dashboard',
      isActive: pathname === '/dashboard',
    },
    {
      title: 'Heroes',
      icon: ImageIcon,
      href: '/dashboard/heroes',
      isActive: pathname.startsWith('/dashboard/heroes'),
    },
    {
      title: 'FAQs',
      icon: HelpCircle,
      href: '/dashboard/faqs',
      isActive: pathname.startsWith('/dashboard/faqs'),
    },
    {
      title: 'Blogs',
      icon: Newspaper,
      href: '/dashboard/blogs',
      isActive: pathname.startsWith('/dashboard/blogs'),
    },
    {
      title: 'Projects',
      icon: Briefcase,
      href: '/dashboard/projects',
      isActive: pathname.startsWith('/dashboard/projects'),
    },
    {
      title: 'Pricing',
      icon: Tags,
      href: '/dashboard/pricing',
      isActive: pathname.startsWith('/dashboard/pricing'),
    },
    {
      title: 'Layanan',
      icon: ShoppingBag,
      href: '/dashboard/layanans',
      isActive: pathname.startsWith('/dashboard/layanans'),
    },
  ];

  const getPageTitle = () => {
    const activeItem = menuItems.find(item => item.href !== '/dashboard' && pathname.startsWith(item.href));
    if (activeItem) {
      if (pathname.includes('/create')) return `Create ${activeItem.title}`;
      if (pathname.includes('/edit')) return `Edit ${activeItem.title}`;
      return activeItem.title;
    }
    return 'Dashboard';
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-gray-50/50 overflow-hidden">
        <Sidebar className="border-r-0 bg-white shadow-sm flex-shrink-0">
          <SidebarHeader className="border-b border-gray-100 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
                <Logo className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-headline text-xl font-semibold text-gray-900">
                  InsightBoard
                </h1>
                <p className="text-xs text-gray-500">Analytics Dashboard</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="flex-1 px-4 py-6">
            <div className="mb-6">
              <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Main Menu
              </h2>
              <SidebarMenu className="space-y-1">
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={item.isActive}
                      className={`
                        relative group transition-all duration-200 rounded-lg px-3 py-2.5
                        ${
                          item.isActive
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }
                      `}
                    >
                      <Link
                        href={item.href}
                        className="flex w-full items-center gap-3"
                      >
                        <item.icon
                          className={`h-5 w-5 ${
                            item.isActive ? 'text-white' : 'text-gray-500'
                          }`}
                        />
                        <span className="font-medium">{item.title}</span>
                        {item.isActive && (
                          <ChevronRight className="ml-auto h-4 w-4 text-white/80" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </div>

            {/* Quick Stats or Additional Menu Items */}
            <div className="mt-8 px-3">
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 p-4">
                <h3 className="mb-2 font-medium text-gray-900">
                  Quick Stats
                </h3>
                <p className="text-sm text-gray-600">
                  Track your progress and insights here.
                </p>
              </div>
            </div>
          </SidebarContent>

          <SidebarFooter className="border-t border-gray-100 p-4">
            {/* User Profile Section */}
            <div className="mb-3 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
              <Avatar className="h-10 w-10 shrink-0 ring-2 ring-white shadow-sm">
                <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 font-semibold text-white">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  {user.name}
                </p>
                <p className="truncate text-xs text-gray-500">{user.email}</p>
              </div>
            </div>

            {/* Logout Button */}
            <form action={logout} className="w-full">
              <Button
                variant="outline"
                className="w-full justify-start gap-2 border-gray-200 text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </form>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col bg-white overflow-hidden">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white/80 px-6 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="lg:hidden" />
              <div className="hidden md:block">
                <h2 className="text-xl font-semibold text-gray-900">
                  {getPageTitle()}
                </h2>
                <p className="text-sm text-gray-500">
                  Welcome back, {user.name?.split(' ')[0]}
                </p>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 rounded-full p-0"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 text-sm text-white">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <form action={logout}>
                  <DropdownMenuItem asChild>
                    <button type="submit" className="w-full text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </button>
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto w-full">{children}</div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
