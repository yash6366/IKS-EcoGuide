
import type { Tip } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

interface DailyTipCardProps {
  tip: Tip;
}

export function DailyTipCard({ tip }: DailyTipCardProps) {
  const Icon = tip.icon;
  const { toast } = useToast();
  const { language, t } = useLanguage(); // Use language context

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
          title: t('sharingFailedTitle') || "Sharing Failed", // Add these keys to LanguageContext
          description: t('sharingFailedDescription') || "Could not share the tip. Please try again or check your browser permissions.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: t('shareNotSupportedTitle') || "Share Not Supported", // Add these keys to LanguageContext
        description: t('shareNotSupportedDescription') || "Your browser does not support this share feature.",
        variant: "default",
      });
    }
  };

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold text-primary flex items-center">
          <Icon className="mr-3 h-7 w-7 text-accent" />
          {tip.title[language] || tip.title.en}
        </CardTitle>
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
    </Card>
  );
}
