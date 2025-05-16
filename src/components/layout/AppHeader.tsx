
'use client'; // Required for hooks like useLanguage

import { Leaf, User, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppHeader() {
  const { t, setLanguage, language } = useLanguage(); // Use the language context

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
            <DropdownMenuItem onClick={() => setLanguage('pa')} disabled={language === 'pa'}>
              {t('punjabi')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('ur')} disabled={language === 'ur'}>
              {t('urdu')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" className="rounded-full" asChild>
          <Link href="/profile">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://placehold.co/40x40.png" alt="User avatar" data-ai-hint="person" />
              <AvatarFallback>
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <span className="sr-only">{t('myProfileTitle')}</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
