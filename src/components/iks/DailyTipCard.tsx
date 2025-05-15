import type { Tip } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';

interface DailyTipCardProps {
  tip: Tip;
}

export function DailyTipCard({ tip }: DailyTipCardProps) {
  const Icon = tip.icon;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: tip.title,
        text: tip.content,
        url: window.location.href, // Or a specific URL for the tip
      }).catch(console.error);
    } else {
      // Fallback for browsers that don't support navigator.share
      alert('Share functionality not supported in this browser. Tip: ' + tip.content);
    }
  };

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold text-primary flex items-center">
          <Icon className="mr-3 h-7 w-7 text-accent" />
          {tip.title}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share tip">
          <Share2 className="h-5 w-5" />
        </Button>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-sm text-muted-foreground mb-1">{tip.iksPrinciple}</CardDescription>
        <p className="text-foreground leading-relaxed">{tip.content}</p>
      </CardContent>
    </Card>
  );
}
