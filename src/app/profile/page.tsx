
'use client';

import { useUserData } from '@/hooks/use-user-data';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Coins, Award, Zap, Edit3, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge as UiBadge } from '@/components/ui/badge'; // Renamed to avoid conflict
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import type { Badge as BadgeType } from '@/types/iks'; // Type for badge data
import { Switch } from '@/components/ui/switch';

export default function ProfilePage() {
  const { userData, updateUserProfile, getEarnedBadgesDetails, isLoading } = useUserData();
  const [editingName, setEditingName] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (userData) {
      setDisplayName(userData.name);
    }
    // Check for saved dark mode preference or system preference
    const isDarkModePreferred = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    
    if (savedTheme === 'dark' || (!savedTheme && isDarkModePreferred)) {
      setDarkMode(true);
      if (typeof document !== 'undefined') document.documentElement.classList.add('dark');
    } else {
      if (typeof document !== 'undefined') document.documentElement.classList.remove('dark');
    }

  }, [userData]);

  const handleNameSave = () => {
    if (userData) {
      updateUserProfile({ name: displayName });
      setEditingName(false);
    }
  };

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    if (typeof window !== 'undefined') {
      if (checked) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    }
  };


  if (isLoading || !userData) {
    return (
      <div className="container mx-auto space-y-8 p-4 md:p-6">
        <Skeleton className="h-12 w-1/3" />
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const earnedBadges: BadgeType[] = getEarnedBadgesDetails();

  return (
    <div className="container mx-auto space-y-8 p-4 md:p-6">
      <h1 className="text-4xl font-bold tracking-tight text-foreground">My Eco Profile</h1>
      
      <Card className="shadow-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 p-6">
          <div className="flex flex-col sm:flex-row items-center space-x-0 sm:space-x-6 space-y-4 sm:space-y-0">
            <Avatar className="h-24 w-24 border-4 border-background shadow-md">
              <AvatarImage src="https://placehold.co/100x100.png" alt={userData.name} data-ai-hint="profile avatar" />
              <AvatarFallback className="text-3xl">{displayName.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <Input 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)} 
                    className="text-2xl font-semibold"
                  />
                  <Button size="icon" onClick={handleNameSave} variant="ghost" className="text-green-500 hover:text-green-600">
                    <Check className="h-5 w-5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <CardTitle className="text-3xl font-bold text-primary">{displayName}</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setEditingName(true)} className="text-muted-foreground hover:text-foreground">
                    <Edit3 className="h-5 w-5" />
                  </Button>
                </div>
              )}
              <CardDescription className="text-md text-muted-foreground">Your journey towards a sustainable lifestyle.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-3">Eco Stats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-secondary/50 rounded-lg shadow">
                <Coins className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold text-secondary-foreground">{userData.points}</p>
                  <p className="text-sm text-muted-foreground">EcoPoints Earned</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-secondary/50 rounded-lg shadow">
                <Award className="h-8 w-8 text-sky-500" />
                <div>
                  <p className="text-2xl font-bold text-secondary-foreground">{earnedBadges.length}</p>
                  <p className="text-sm text-muted-foreground">Badges Collected</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-secondary/50 rounded-lg shadow">
                <Zap className="h-8 w-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold text-secondary-foreground">{userData.dailyChallengeStreak}</p>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />
          
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-3">Collected Badges</h3>
            {earnedBadges.length > 0 ? (
              <div className="flex flex-wrap gap-4">
                {earnedBadges.map((badge) => {
                  const BadgeIcon = badge.icon;
                  return (
                    <div key={badge.id} className="flex flex-col items-center space-y-1 p-3 border rounded-lg hover:shadow-md transition-shadow w-28 text-center bg-card">
                      <div className={`p-2 rounded-full bg-muted ${badge.color}`}>
                        <BadgeIcon className="h-8 w-8" />
                      </div>
                      <p className="text-sm font-medium text-foreground">{badge.name}</p>
                      <p className="text-xs text-muted-foreground">{badge.description}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No badges earned yet. Complete quizzes and challenges to earn them!</p>
            )}
          </div>

          <Separator />

          <div>
            <h3 className="text-xl font-semibold text-foreground mb-3">Settings</h3>
            <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg shadow">
              <Label htmlFor="dark-mode-switch" className="text-md text-secondary-foreground">
                Dark Mode
              </Label>
              <Switch
                id="dark-mode-switch"
                checked={darkMode}
                onCheckedChange={toggleDarkMode}
                aria-label="Toggle dark mode"
              />
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
