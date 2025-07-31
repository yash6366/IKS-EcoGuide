
'use client'; // Required for hooks like useLanguage

import { Leaf, User, Languages, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage
import { useAuth } from '@/contexts/AuthContext'; // Import useAuth
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function AppHeader() {
  const { t, setLanguage, language } = useLanguage(); // Use the language context
  const { user, signOutUser } = useAuth(); // Use the auth context

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden" />
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary hover:text-primary/80 transition-colors">
          <Leaf className="h-6 w-6" />
          <span className="sr-only">{t('appName')}</span>
          <h1 className="text-xl font-bold hidden sm:block">{t('appName')}</h1>
        </Link>
      </div>
      <div className="ml-auto flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Languages className="h-5 w-5" />
              <span className="sr-only">{t('switchLanguage')}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLanguage('en')} disabled={language === 'en'}>
              {t('english')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('hi')} disabled={language === 'hi'}>
              {t('hindi')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('bn')} disabled={language === 'bn'}>
              {t('bengali')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('ta')} disabled={language === 'ta'}>
              {t('tamil')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('te')} disabled={language === 'te'}>
              {t('telugu')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('mr')} disabled={language === 'mr'}>
              {t('marathi')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('gu')} disabled={language === 'gu'}>
              {t('gujarati')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('kn')} disabled={language === 'kn'}>
              {t('kannada')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('ml')} disabled={language === 'ml'}>
              {t('malayalam')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user.photoURL || "https://placehold.co/40x40.png"} alt={user.displayName || 'User avatar'} data-ai-hint="person" />
                        <AvatarFallback>
                            <User className="h-5 w-5" />
                        </AvatarFallback>
                    </Avatar>
                    <span className="sr-only">{t('myProfileTitle')}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                    <Link href="/profile">{t('myProfileTitle')}</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOutUser}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t('signOutButton')}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild>
            <Link href="/auth/signin">{t('signInButton')}</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
