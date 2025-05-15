
import type { Quiz } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Star, BarChart3 } from 'lucide-react';

interface QuizCardProps {
  quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
  const Icon = quiz.icon;
  return (
    <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      {quiz.imagePath && (
        <div className="relative h-48 w-full">
          <Image 
            src={quiz.imagePath} 
            alt={quiz.title} 
            layout="fill" 
            objectFit="cover" 
            className="rounded-t-lg"
            data-ai-hint={quiz.imageHint || "nature scene"}
          />
        </div>
      )}
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Icon className="h-8 w-8 text-primary" />
          <Badge variant={quiz.difficulty === 'Easy' ? 'secondary' : quiz.difficulty === 'Medium' ? 'default' : 'destructive'}>
            {quiz.difficulty}
          </Badge>
        </div>
        <CardTitle className="text-xl font-semibold">{quiz.title}</CardTitle>
        <CardDescription className="text-sm h-16 overflow-hidden text-ellipsis">{quiz.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-center text-sm text-muted-foreground">
          <Star className="h-4 w-4 mr-1 text-yellow-500" />
          <span>{quiz.points} Points</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href={`/quizzes/${quiz.id}`}>Start Quiz</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
