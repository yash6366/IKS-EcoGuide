
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf, LayoutDashboard, Lightbulb, Puzzle, GraduationCap, User, Settings, Gamepad2, MapPin, Library, ShieldCheck } from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage
import { useAuth } from '@/contexts/AuthContext';

export function AppSidebar() {
  const pathname = usePathname();
  const { t } = useLanguage(); // Use the language context
  const { isAdmin } = useAuth();

  const navItems = [
    { href: '/', labelKey: 'dashboardTitle', icon: LayoutDashboard },
    { href: '/learn', labelKey: 'learnIKSTitle', icon: GraduationCap },
    { href: '/quizzes', labelKey: 'quizzesTitle', icon: Puzzle },
    { href: '/tips', labelKey: 'dailyTipsTitle', icon: Lightbulb },
    { href: '/games', labelKey: 'traditionalGamesTitle', icon: Gamepad2 },
    { href: '/locations', labelKey: 'iksLocationsTitle', icon: MapPin },
    { href: '/library', labelKey: 'iksLibraryTitle', icon: Library },
    { href: '/profile', labelKey: 'myProfileTitle', icon: User },
  ];
  
  const adminNavItems = [
      { href: '/admin', labelKey: 'adminDashboardTitle', icon: ShieldCheck }
  ];

  return (
    <Sidebar collapsible="icon" variant="sidebar" side="left">
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2 text-sidebar-foreground hover:text-sidebar-accent-foreground transition-colors">
          <Leaf className="h-8 w-8 text-sidebar-primary" />
          <span className="text-xl font-semibold">{t('appName')}</span>
        </Link>
      </SidebarHeader>
      <Separator className="bg-sidebar-border" />
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} passHref legacyBehavior>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                  tooltip={{ children: t(item.labelKey), className: "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border" }}
                >
                  <a>
                    <item.icon />
                    <span>{t(item.labelKey)}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
           {isAdmin && <Separator className="bg-sidebar-border my-2" />}
           {isAdmin && adminNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} passHref legacyBehavior>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                  tooltip={{ children: t(item.labelKey), className: "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border" }}
                >
                  <a>
                    <item.icon />
                    <span>{t(item.labelKey)}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <Separator className="bg-sidebar-border" />
      <SidebarFooter className="p-4">
         <Button variant="ghost" className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <Settings className="h-4 w-4" />
            <span className="group-data-[collapsible=icon]:hidden">{t('settingsTitle')}</span>
          </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
