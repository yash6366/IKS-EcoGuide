
import type { LearningModule } from '@/types/iks';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, BookText, Video } from 'lucide-react';

interface LearningModuleCardProps {
  module: LearningModule;
}

export function LearningModuleCard({ module }: LearningModuleCardProps) {
  const Icon = module.icon;
  const TypeIcon = module.type === 'article' ? BookText : Video;

  return (
    <Card className="flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow duration-300">
      {module.imagePath && (
         <div className="relative h-48 w-full">
          <Image 
            src={module.imagePath} 
            alt={module.title} 
            layout="fill" 
            objectFit="cover" 
            className="rounded-t-lg"
            data-ai-hint={module.imageHint || "learning environment"}
          />
        </div>
      )}
      <CardHeader>
        <Icon className="h-8 w-8 text-primary mb-2" />
        <CardTitle className="text-xl font-semibold">{module.title}</CardTitle>
        <CardDescription className="text-sm h-16 overflow-hidden text-ellipsis">{module.summary}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-sm text-muted-foreground space-y-1">
            <p className="flex items-center"><TypeIcon className="h-4 w-4 mr-2" /> {module.type === 'article' ? 'Article' : 'Video'}</p>
            <p className="flex items-center"><Clock className="h-4 w-4 mr-2" /> {module.estimatedTime}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href={`/learn/${module.id}`}>Start Learning</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
