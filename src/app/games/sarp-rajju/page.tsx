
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

// Basic Markdown to HTML renderer (can be enhanced)
const MarkdownRenderer = ({ content }: { content: string }) => {
  const htmlContent = content
    .split('\\n\\n') // Split into paragraphs
    .map(paragraph => {
      if (paragraph.startsWith('### ')) {
        return `<h3 class="text-xl font-semibold mt-4 mb-2 text-primary">${paragraph.substring(4)}</h3>`;
      }
      if (paragraph.startsWith('## ')) {
        return `<h2 class="text-2xl font-semibold mt-6 mb-3 text-primary">${paragraph.substring(3)}</h2>`;
      }
      if (paragraph.startsWith('- ')) { // Basic list item
        return `<ul class="list-disc ml-5 mb-2"><li class="text-foreground">${paragraph.substring(2)}</li></ul>`;
      }
      return `<p class="text-foreground leading-relaxed mb-4">${paragraph.replace(/\\n/g, '<br/>')}</p>`;
    })
    .join('');

  return <div dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};


export default function TraditionalGameDetailPage() {
  const params = useParams();
  const gameId = params.gameId as string || params.sarpRajju as string; // Handle potential variations in param name
  const [game, setGame] = useState<TraditionalGameInfo | null>(null);

  useEffect(() => {
    const foundGame = traditionalGames.find(g => g.id === gameId);
    setGame(foundGame || null);
  }, [gameId]);

  if (!game) {
    return <div className="container mx-auto p-4 text-center">Loading game details or game not found...</div>;
  }

  const Icon = game.icon;

  return (
    <div className="container mx-auto p-4">
      <Button variant="outline" asChild className="mb-6">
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
              layout="fill" 
              objectFit="cover"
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
            {/* Share button can be added here if desired */}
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
        {/* CardFooter can be added if needed, e.g., for "Play Game" button in future */}
      </Card>
    </div>
  );
}
