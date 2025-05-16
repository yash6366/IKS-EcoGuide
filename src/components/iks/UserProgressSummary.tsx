
'use client';
import { useUserData } from '@/hooks/use-user-data';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Coins, Award, Zap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

export function UserProgressSummary() {
  const { userData, getEarnedBadgesDetails, isLoading } = useUserData();
  const { t, language } = useLanguage();
  
  if (isLoading || !userData) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">{t('userProgressLoadingTitle') || 'Your Eco Journey'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex items-center space-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="mt-2">
            <Skeleton className="h-4 w-20 mb-2" />
            <div className="flex space-x-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const earnedBadges = getEarnedBadgesDetails();

  return (
    <Card className="shadow-lg bg-card">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-primary">{t('userProgressGreeting', { name: userData.name })}</CardTitle>
        <p className="text-sm text-muted-foreground">{t('userProgressSubGreeting') || "Here's your eco progress:"}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-3 p-3 bg-secondary/30 rounded-md">
          <Coins className="h-7 w-7 text-yellow-500" />
          <p className="text-lg"><span className="font-semibold">{userData.points}</span> {t('userProgressEcoPointsLabel') || 'EcoPoints'}</p>
        </div>
        <div className="flex items-center space-x-3 p-3 bg-secondary/30 rounded-md">
          <Zap className="h-7 w-7 text-orange-500" />
          <p className="text-lg"><span className="font-semibold">{userData.dailyChallengeStreak}</span> {t('userProgressDayStreakLabel') || 'Day Streak'}</p>
        </div>
        
        {earnedBadges.length > 0 && (
          <div className="mt-2">
            <h4 className="text-md font-medium mb-2 text-foreground">{t('userProgressBadgesTitle') || 'Your Badges:'}</h4>
            <TooltipProvider>
              <div className="flex space-x-2 flex-wrap gap-2">
                {earnedBadges.slice(0, 5).map((badge) => {
                  const BadgeIcon = badge.icon;
                  return (
                    <Tooltip key={badge.id}>
                      <TooltipTrigger asChild>
                        <div className={`p-2 rounded-full bg-muted shadow ${badge.color}`}>
                          <BadgeIcon className="h-6 w-6" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="bg-popover text-popover-foreground border-border shadow-lg">
                        <p className="font-semibold">{badge.name[language] || badge.name.en}</p>
                        <p className="text-xs">{badge.description[language] || badge.description.en}</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
                 {earnedBadges.length > 5 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link href="/profile" className="p-2 rounded-full bg-muted shadow flex items-center justify-center h-10 w-10">
                        <span className="text-xs font-semibold text-foreground">+{earnedBadges.length - 5}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent className="bg-popover text-popover-foreground border-border shadow-lg">
                      <p>{t('userProgressViewAllBadgesTooltip', { count: earnedBadges.length })}</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </TooltipProvider>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
