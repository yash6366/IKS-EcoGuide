
'use client';

import { useParams } from 'next/navigation';
import { learningModules } from '@/content/learningModules';
import type { LearningModule } from '@/types/iks';
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, Share2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';

export default function LearningModulePage() {
  const params = useParams();
  const moduleId = params.moduleId as string;
  const [module, setModule] = useState<LearningModule | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const foundModule = learningModules.find(m => m.id === moduleId);
    setModule(foundModule || null);
  }, [moduleId]);

  const handleShare = () => {
    if (module && typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: module.title,
        text: module.summary,
        url: window.location.href,
      }).catch((error) => {
        console.error("Error sharing:", error);
        toast({ title: "Sharing failed", description: "Could not share this module. Please try again."});
      });
    } else {
      toast({ title: "Share not supported", description: "Your browser does not support this share feature." });
    }
  };
  
  const markAsComplete = () => {
    // In a real app, this would update user progress
    toast({
        title: "Module Complete!",
        description: `You've completed "${module?.title}". Great job!`,
        action: (
            <Button variant="outline" size="sm" asChild>
                <Link href="/learn">Explore More</Link>
            </Button>
        )
      });
  }


  if (!module) {
    return <div className="container mx-auto p-4 text-center">Loading module or module not found...</div>;
  }

  const Icon = module.icon;

  return (
    <div className="container mx-auto p-4">
      <Button variant="outline" asChild className="mb-6">
        <Link href="/learn">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Modules
        </Link>
      </Button>

      <Card className="w-full shadow-xl overflow-hidden">
        {module.imagePath && (
          <div className="relative h-72 w-full">
            <Image 
              src={module.imagePath} 
              alt={module.title} 
              fill 
              style={{ objectFit: 'cover' }}
              data-ai-hint={module.imageHint || "learning theme"}
              priority={true}
            />
          </div>
        )}
        <CardHeader className="border-b">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center text-sm text-muted-foreground mb-1">
                <Icon className="h-5 w-5 mr-2 text-primary" />
                <span>{module.category}</span>
              </div>
              <CardTitle className="text-3xl font-bold text-primary">{module.title}</CardTitle>
              <CardDescription className="mt-1 text-md">{module.summary}</CardDescription>
              <p className="text-xs text-muted-foreground mt-2">Estimated time: {module.estimatedTime}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleShare} aria-label="Share module">
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="py-6 prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none">
          {module.type === 'article' ? (
            <MarkdownRenderer content={module.content} />
          ) : (
            <div className="aspect-w-16 aspect-h-9">
              <iframe
                src={module.content.replace("watch?v=", "embed/")} // Basic YouTube embed conversion
                title={module.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full rounded-md shadow-md min-h-[300px] md:min-h-[400px] lg:min-h-[500px]"
              ></iframe>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-6 bg-secondary/30">
            <Button onClick={markAsComplete} className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                <CheckCircle className="mr-2 h-5 w-5" /> Mark as Complete
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

    