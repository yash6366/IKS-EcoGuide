
import type { TraditionalGameInfo } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

interface TraditionalGameCardProps {
  game: TraditionalGameInfo;
}

export function TraditionalGameCard({ game }: TraditionalGameCardProps) {
  const Icon = game.icon;
  const { language, t } = useLanguage(); // Use language context

  return (
    <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      {game.imagePath && (
         <div className="relative h-48 w-full">
          <Image 
            src={game.imagePath} 
            alt={game.name[language] || game.name.en} 
            layout="fill" 
            objectFit="cover" 
            className="rounded-t-lg"
            data-ai-hint={game.imageHint || "traditional game"}
          />
        </div>
      )}
      <CardHeader>
        <Icon className="h-8 w-8 text-primary mb-2" />
        <CardTitle className="text-xl font-semibold">{game.name[language] || game.name.en}</CardTitle>
        <CardDescription className="text-sm h-20 overflow-hidden text-ellipsis">
          {game.description[language] || game.description.en}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>{t('learningOutcomeLabel') || 'Learning'}:</strong> {game.purposeLearningOutcome[language] || game.purposeLearningOutcome.en}</p>
            <p><strong>{t('iksConnectLabel') || 'IKS Connect'}:</strong> {game.iksConnection[language] || game.iksConnection.en}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href={`/games/${game.id}`}>
            {t('learnMoreButton') || 'Learn More'} <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
