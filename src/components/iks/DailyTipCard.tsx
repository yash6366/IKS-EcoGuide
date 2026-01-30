
import type { Tip } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Share2, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useUserData } from '@/hooks/use-user-data';

interface DailyTipCardProps {
  tip: Tip;
}

export function DailyTipCard({ tip }: DailyTipCardProps) {
  const Icon = tip.icon;
  const { toast } = useToast();
  const { language, t } = useLanguage();
  const { completeDailyChallenge, isChallengeCompletedToday, isLoading } = useUserData();

  const handleShare = async () => {
    const shareTitle = tip.title[language] || tip.title.en;
    const shareText = tip.content[language] || tip.content.en;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        toast({
          title: t('sharingFailedTitle'),
          description: t('sharingFailedDescription'),
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: t('shareNotSupportedTitle'),
        description: t('shareNotSupportedDescription'),
        variant: "default",
      });
    }
  };

  const handleCompleteChallenge = async () => {
    const result = await completeDailyChallenge();
    if (result) {
        toast({
            title: t('challengeCompletedToastTitle'),
            description: t('challengeCompletedToastDesc', { points: result.pointsEarned, streak: result.newStreak }),
        });
    }
  };

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className='max-w-[90%]'>
            <CardTitle className="text-2xl font-bold text-primary flex items-center">
              <Icon className="mr-3 h-7 w-7 text-accent shrink-0" />
              <span>{tip.title[language] || tip.title.en}</span>
            </CardTitle>
        </div>
        <Button variant="ghost" size="icon" onClick={handleShare} aria-label={t('shareTipAriaLabel') || "Share tip"}>
          <Share2 className="h-5 w-5" />
        </Button>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-sm text-muted-foreground mb-1">
          {tip.iksPrinciple[language] || tip.iksPrinciple.en}
        </CardDescription>
        <p className="text-foreground leading-relaxed">
          {tip.content[language] || tip.content.en}
        </p>
      </CardContent>
      <CardFooter className="border-t pt-4">
        {isChallengeCompletedToday ? (
            <Button disabled className="w-full bg-green-600/90">
                <CheckCircle className="mr-2 h-5 w-5" />
                {t('challengeCompletedButton')}
            </Button>
        ) : (
            <Button onClick={handleCompleteChallenge} disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {t('completeChallengeButton')}
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
