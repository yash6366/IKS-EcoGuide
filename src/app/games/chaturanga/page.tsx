
'use client';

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
import { ChaturangaBoard } from '@/components/iks/games/ChaturangaBoard'; // Import the new board

export default function TraditionalGameDetailPage() {
  const [game, setGame] = useState<TraditionalGameInfo | null>(null);
  const gameId = 'chaturanga'; // Directly specify the game ID for this page

  useEffect(() => {
    const foundGame = traditionalGames.find(g => g.id === gameId);
    setGame(foundGame || null);
  }, []);

  if (!game) {
    return <div className="container mx-auto p-4 text-center">Loading game details or game not found...</div>;
  }

  const Icon = game.icon;

  return (
    <div className="container mx-auto p-4 space-y-8">
      <Button variant="outline" asChild className="mb-2">
        <Link href="/games">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Games
        </Link>
      </Button>

      <Card className="w-full shadow-xl overflow-hidden">
        {game.imagePath && (
          <div className="relative h-72 w-full">
            <Image
              src={game.imagePath}
              alt={game.name}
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
                <span>Traditional Indian Game</span>
              </div>
              <CardTitle className="text-3xl font-bold text-primary">{game.name}</CardTitle>
              <CardDescription className="mt-1 text-md">{game.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="py-6 prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none">
          <h3 className="text-xl font-semibold text-foreground mt-2 mb-1">Purpose & Learning Outcome:</h3>
          <p className="text-muted-foreground mb-4">{game.purposeLearningOutcome}</p>
          <h3 className="text-xl font-semibold text-foreground mt-2 mb-1">IKS Connection:</h3>
          <p className="text-muted-foreground mb-6">{game.iksConnection}</p>

          {game.detailedContent ? (
            <MarkdownRenderer content={game.detailedContent} />
          ) : (
            <p>Detailed information for this game is coming soon!</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Replace the placeholder Card with the interactive ChaturangaBoard */}
      <ChaturangaBoard />

    </div>
  );
}
