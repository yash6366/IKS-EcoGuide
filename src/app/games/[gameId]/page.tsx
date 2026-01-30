'use client';

import { useParams } from 'next/navigation';
import { traditionalGames } from '@/content/traditionalGames';
import type { TraditionalGameInfo } from '@/types/iks';
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { useLanguage } from '@/contexts/LanguageContext';

// Import all game board components
import { BaghBakriBoard } from '@/components/iks/games/BaghBakriBoard';
import { ChaturangaBoard } from '@/components/iks/games/ChaturangaBoard';
import { ChauparBoard } from '@/components/iks/games/ChauparBoard';
import { DashGutiBoard } from '@/components/iks/games/DashGutiBoard';
import { SarpRajjuBoard } from '@/components/iks/games/SarpRajjuBoard';

const gameComponents: { [key: string]: React.ComponentType } = {
  'bagh-bakri': BaghBakriBoard,
  'chaturanga': ChaturangaBoard,
  'chaupar': ChauparBoard,
  'dash-guti': DashGutiBoard,
  'sarp-rajju': SarpRajjuBoard,
};

export default function TraditionalGameDetailPage() {
  const params = useParams();
  const gameId = params.gameId as string;
  const [game, setGame] = useState<TraditionalGameInfo | null>(null);
  const { language, t } = useLanguage();

  useEffect(() => {
    if (gameId) {
      const foundGame = traditionalGames.find(g => g.id === gameId);
      setGame(foundGame || null);
    }
  }, [gameId]);

  if (!gameId) {
    return <div className="container mx-auto p-4 text-center">{t('loadingGameMessage') || 'Loading game details...'}</div>;
  }
  
  if (!game) {
    return <div className="container mx-auto p-4 text-center">{t('loadingGameMessage') || 'Loading game details or game not found...'}</div>;
  }

  const Icon = game.icon;
  const GameBoardComponent = gameComponents[game.id];
  
  const gameName = game.name[language] || game.name.en;
  const gameDescription = game.description[language] || game.description.en;
  const purposeLearningOutcome = game.purposeLearningOutcome[language] || game.purposeLearningOutcome.en;
  const iksConnection = game.iksConnection[language] || game.iksConnection.en;
  const detailedContent = game.detailedContent ? (game.detailedContent[language] || game.detailedContent.en) : null;

  return (
    <div className="container mx-auto p-4 space-y-8">
      <Button variant="outline" asChild className="mb-2">
        <Link href="/games">
          <ArrowLeft className="mr-2 h-4 w-4" /> {t('backToGamesButton') || 'Back to Games'}
        </Link>
      </Button>

      <Card className="w-full shadow-xl overflow-hidden">
        {game.imagePath && (
          <div className="relative h-72 w-full">
            <Image
              src={game.imagePath}
              alt={gameName}
              fill
              style={{ objectFit: 'cover' }}
              priority
              data-ai-hint={game.imageHint || "traditional game"}
            />
          </div>
        )}
        <CardHeader className="border-b">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center text-sm text-muted-foreground mb-1">
                <Icon className="h-5 w-5 mr-2 text-primary" />
                <span>{t('traditionalIndianGameLabel') || 'Traditional Indian Game'}</span>
              </div>
              <CardTitle className="text-3xl font-bold text-primary">{gameName}</CardTitle>
              <CardDescription className="mt-1 text-md">{gameDescription}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="py-6 prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none">
          <h3 className="text-xl font-semibold text-foreground mt-2 mb-1">{t('purposeLearningOutcomeHeading') || 'Purpose & Learning Outcome'}:</h3>
          <p className="text-muted-foreground mb-4">{purposeLearningOutcome}</p>
          <h3 className="text-xl font-semibold text-foreground mt-2 mb-1">{t('iksConnectionHeading') || 'IKS Connection'}:</h3>
          <p className="text-muted-foreground mb-6">{iksConnection}</p>

          {detailedContent ? (
            <MarkdownRenderer content={detailedContent} />
          ) : (
            <p>{t('detailedInfoComingSoon') || 'Detailed information for this game is coming soon!'}</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {GameBoardComponent && <GameBoardComponent />}
      
    </div>
  );
}
