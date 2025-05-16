
'use client';

import { QuizCard } from '@/components/iks/QuizCard';
import { quizzes } from '@/content/quizzes';
import { Input } from '@/components/ui/input';
import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

export default function QuizzesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { language, t } = useLanguage(); // Use language context

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter(quiz => 
      // Search in English content for simplicity
      quiz.title.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quiz.description.en.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  return (
    <div className="container mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('quizzesPageTitle') || 'IKS Quizzes'}</h1>
        <p className="text-lg text-muted-foreground">
          {t('quizzesPageDescription') || 'Challenge yourself and learn about Indian Knowledge Systems for sustainable living.'}
        </p>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          type="search"
          placeholder={t('searchQuizzesPlaceholder') || "Search quizzes..."}
          className="pl-10 w-full md:w-1/2 lg:w-1/3"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          {t('noQuizzesFoundMessage') || 'No quizzes found matching your search. Try a different term!'}
        </p>
      )}
    </div>
  );
}
