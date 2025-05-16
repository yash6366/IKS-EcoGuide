
'use client';

import { DailyTipCard } from '@/components/iks/DailyTipCard';
import { QuizCard } from '@/components/iks/QuizCard';
import { LearningModuleCard } from '@/components/iks/LearningModuleCard';
import { UserProgressSummary } from '@/components/iks/UserProgressSummary';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getCurrentDailyTip, dailyTips } from '@/content/tips';
import { quizzes } from '@/content/quizzes';
import { learningModules } from '@/content/learningModules';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

export default function HomePage() {
  const currentTip = getCurrentDailyTip();
  const { t, language } = useLanguage(); // Use the language context

  return (
    <div className="container mx-auto space-y-12">
      <section aria-labelledby="daily-tip-heading">
        <h2 id="daily-tip-heading" className="text-3xl font-bold tracking-tight text-foreground mb-6">
          {t('todaysWisdom')}
        </h2>
        {currentTip ? (
          <DailyTipCard tip={currentTip} />
        ) : (
          <p className="text-muted-foreground">{t('noTipAvailable') || 'No tip available for today. Check back soon!'}</p>
        )}
      </section>

      <Separator />

      <section aria-labelledby="user-progress-heading">
         <UserProgressSummary />
      </section>
      
      <Separator />

      <section aria-labelledby="explore-quizzes-heading">
        <div className="flex justify-between items-center mb-6">
          <h2 id="explore-quizzes-heading" className="text-3xl font-bold tracking-tight text-foreground">
            {t('quizzesTitle')}
          </h2>
          <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link href="/quizzes">
              {t('viewAllQuizzesButton') || 'View All Quizzes'} <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.slice(0, 3).map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      </section>

      <Separator />

      <section aria-labelledby="learning-modules-heading">
        <div className="flex justify-between items-center mb-6">
          <h2 id="learning-modules-heading" className="text-3xl font-bold tracking-tight text-foreground">
            {t('learnIKSTitle')}
          </h2>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/learn">
              {t('exploreModulesButton') || 'Explore Modules'} <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {learningModules.slice(0, 3).map((module) => (
            <LearningModuleCard key={module.id} module={module} />
          ))}
        </div>
      </section>

       <Separator />

      <section aria-labelledby="community-info-heading" className="text-center py-8">
        <h2 id="community-info-heading" className="text-2xl font-semibold text-foreground mb-4">{t('joinEcoMovementTitle') || 'Join the Eco Movement!'}</h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          {t('joinEcoMovementDescription') || 'Share your eco-achievements, IKS tips, and sustainability journey on your favorite social media platforms. Use'} <strong className="text-primary">#IKSEcoGuide</strong> {t('joinEcoMovementSuffix') || 'to connect with our community!'}
        </p>
        <div className="flex justify-center space-x-4">
          <Button variant="outline" className="border-accent text-accent hover:bg-accent/10 hover:text-accent-foreground font-semibold">
            {t('shareOnXButton') || 'Share on X (Twitter)'}
          </Button>
          <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 hover:text-primary-foreground font-semibold">
            {t('shareOnFacebookButton') || 'Share on Facebook'}
          </Button>
        </div>
      </section>

    </div>
  );
}
