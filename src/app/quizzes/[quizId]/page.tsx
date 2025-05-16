
'use client';

import { useParams } from 'next/navigation';
import { quizzes } from '@/content/quizzes';
import type { Quiz, QuizQuestion as QuestionType, QuizQuestionOption } from '@/types/iks';
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, Award, ArrowRight, RotateCcw, Puzzle } from 'lucide-react';
import Link from 'next/link';
import { useUserData } from '@/hooks/use-user-data';
import { useToast } from '@/hooks/use-toast';
import { badges } from '@/content/badges';
import Image from 'next/image';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function QuizPage() {
  const params = useParams();
  const quizId = params.quizId as string;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  
  const { addPoints, completeQuiz: markQuizCompleted, userData } = useUserData();
  const { toast } = useToast();
  const { language, t } = useLanguage(); // Use language context

  useEffect(() => {
    const baseQuiz = quizzes.find(q => q.id === quizId);
    if (baseQuiz) {
      const shuffledQuestions = shuffleArray(baseQuiz.questions);
      setQuiz({ ...baseQuiz, questions: shuffledQuestions });
    } else {
      setQuiz(null);
    }
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  }, [quizId]);

  if (!quiz) {
    return <div className="container mx-auto p-4 text-center">{t('loadingQuizMessage') || 'Loading quiz or quiz not found...'}</div>;
  }

  const currentQuestion: QuestionType | undefined = quiz.questions[currentQuestionIndex];
  const quizTitle = quiz.title[language] || quiz.title.en;

  const handleAnswerSelect = (questionId: string, optionId: string) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      calculateScoreAndFinish();
    }
  };

  const calculateScoreAndFinish = () => {
    let correctAnswers = 0;
    quiz.questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctOptionId) {
        correctAnswers++;
      }
    });
    const calculatedScore = Math.round((correctAnswers / quiz.questions.length) * quiz.points);
    setScore(calculatedScore);
    setShowResults(true);

    if (userData && !userData.completedQuizzes.includes(quiz.id)) {
      addPoints(calculatedScore);
      markQuizCompleted(quiz.id, quiz.badgeId);
      toast({
        title: t('quizCompleteToastTitle') || "Quiz Completed!",
        description: `${t('quizCompleteToastDescPrefix') || "You earned"} ${calculatedScore} ${t('ecoPointsSuffix') || "EcoPoints"}.`,
      });
      if (quiz.badgeId) {
        const awardedBadgeData = badges.find(b => b.id === quiz.badgeId);
        if (awardedBadgeData) {
          const badgeName = awardedBadgeData.name[language] || awardedBadgeData.name.en;
          toast({
            title: t('badgeUnlockedToastTitle') || "Badge Unlocked!",
            description: `${t('badgeUnlockedToastDescPrefix') || "You've earned the"} "${badgeName}" ${t('badgeSuffix') || "badge"}!`,
            variant: "default", 
          });
        }
      }
    }
  };
  
  const restartQuiz = () => {
    if (quiz) {
        const shuffledQuestions = shuffleArray(quiz.questions);
        setQuiz({ ...quiz, questions: shuffledQuestions});
    }
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  };

  const progressPercentage = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  if (showResults) {
    const awardedBadgeData = quiz.badgeId ? badges.find(b => b.id === quiz.badgeId) : null;
    const BadgeIcon = awardedBadgeData?.icon;
    const correctAnswersCount = Math.round(score/quiz.points * quiz.questions.length);

    return (
      <div className="container mx-auto p-4 flex flex-col items-center">
        <Card className="w-full max-w-2xl shadow-xl">
          <CardHeader className="text-center border-b pb-4">
            <CardTitle className="text-3xl font-bold text-primary">{t('quizResultsTitlePrefix') || 'Quiz Results'}: {quizTitle}</CardTitle>
            <CardDescription>{t('quizResultsDescription') || 'Well done on completing the quiz!'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-center pt-6">
            <div className="p-6 bg-accent/10 rounded-lg shadow-md">
              <p className="text-xl font-semibold text-foreground">
                {t('youScoredLabel') || 'You scored:'}
              </p>
              <p className="text-5xl font-bold text-accent my-2">{score} <span className="text-3xl text-muted-foreground">/ {quiz.points}</span></p>
              <p className="text-lg text-foreground">
                {`${t('correctAnswersPrefix') || "That's"} ${correctAnswersCount} ${t('correctAnswersOutOf') || 'out of'} ${quiz.questions.length} ${t('questionsCorrectSuffix') || 'questions correct!'}`}
              </p>
            </div>
            
            {awardedBadgeData && BadgeIcon && (
              <div className="mt-4 p-4 border-2 border-dashed border-primary rounded-lg bg-primary/10 flex flex-col items-center shadow-sm">
                <Award className="h-12 w-12 text-primary mb-2" />
                <h3 className="text-xl font-semibold text-primary">{t('badgeUnlockedTitle') || 'Badge Unlocked!'}</h3>
                <div className="flex items-center mt-2">
                   <BadgeIcon className={`h-8 w-8 mr-2 ${awardedBadgeData.color || 'text-primary'}`} />
                   <p className="text-lg font-medium text-foreground">{awardedBadgeData.name[language] || awardedBadgeData.name.en}</p>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{awardedBadgeData.description[language] || awardedBadgeData.description.en}</p>
              </div>
            )}

            <div className="mt-8 space-y-4 text-left">
              <h4 className="text-xl font-semibold text-foreground mb-3">{t('reviewAnswersTitle') || 'Review Your Answers:'}</h4>
              {quiz.questions.map((q, index) => {
                const questionText = q.questionText[language] || q.questionText.en;
                const selectedOptionText = q.options.find(opt => opt.id === selectedAnswers[q.id])?.text[language] || 
                                           q.options.find(opt => opt.id === selectedAnswers[q.id])?.text.en || 
                                           (t('notAnsweredLabel') || "Not answered");
                const correctOptionText = q.options.find(opt => opt.id === q.correctOptionId)?.text[language] ||
                                          q.options.find(opt => opt.id === q.correctOptionId)?.text.en;
                const explanationText = q.explanation ? (q.explanation[language] || q.explanation.en) : null;

                return (
                  <div key={q.id} className="p-4 border rounded-md bg-card shadow-sm">
                    <p className="font-semibold text-md text-primary mb-1">{t('questionLabel') || 'Question'} {index + 1}: {questionText}</p>
                    <div className={`text-sm p-2 rounded-md ${selectedAnswers[q.id] === q.correctOptionId ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50'}`}>
                      {t('yourAnswerLabel') || 'Your answer'}: <span className="font-medium">{selectedOptionText}</span>
                      {selectedAnswers[q.id] === q.correctOptionId ? 
                        <CheckCircle className="inline ml-2 h-5 w-5 text-green-600 dark:text-green-400" /> : 
                        <XCircle className="inline ml-2 h-5 w-5 text-red-600 dark:text-red-400" />}
                    </div>
                    {selectedAnswers[q.id] !== q.correctOptionId && (
                      <p className="text-sm text-green-700 dark:text-green-400 mt-1 p-2 rounded-md bg-green-50 dark:bg-green-800/30">
                        {t('correctAnswerLabel') || 'Correct answer'}: <span className="font-medium">{correctOptionText}</span>
                      </p>
                    )}
                    {explanationText && <p className="text-xs text-muted-foreground mt-2 italic">{t('explanationLabel') || 'Explanation'}: {explanationText}</p>}
                  </div>
                );
              })}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 pt-6 border-t">
            <Button onClick={restartQuiz} variant="outline" size="lg">
              <RotateCcw className="mr-2 h-4 w-4" /> {t('tryAgainButton') || 'Try Again'}
            </Button>
            <Button asChild size="lg">
              <Link href="/quizzes">
                <Puzzle className="mr-2 h-4 w-4" /> {t('exploreMoreQuizzesButton') || 'Explore More Quizzes'}
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
     return <div className="container mx-auto p-4 text-center">{t('loadingQuestionsMessage') || 'Loading questions...'}</div>;
  }

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <Card className="w-full max-w-2xl shadow-xl">
         {quiz.imagePath && (
          <div className="relative h-64 w-full">
            <Image 
              src={quiz.imagePath} 
              alt={quizTitle} 
              fill
              style={{ objectFit: 'cover' }}
              className="rounded-t-lg"
              data-ai-hint={quiz.imageHint || "quiz theme"}
              priority
            />
          </div>
        )}
        <CardHeader className="border-b">
          <CardTitle className="text-2xl font-bold text-primary mb-1">{quizTitle}</CardTitle>
          <CardDescription>{t('questionLabel') || 'Question'} {currentQuestionIndex + 1} {t('ofLabel') || 'of'} {quiz.questions.length}</CardDescription>
          <Progress value={progressPercentage} className="w-full mt-2 h-3" />
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <h2 className="text-xl font-semibold text-foreground leading-snug">{currentQuestion.questionText[language] || currentQuestion.questionText.en}</h2>
          <RadioGroup 
            value={selectedAnswers[currentQuestion.id]} 
            onValueChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
            className="space-y-3"
          >
            {currentQuestion.options.map(option => (
              <Label 
                key={option.id} 
                htmlFor={option.id}
                className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/70 transition-colors cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/50"
              >
                <RadioGroupItem value={option.id} id={option.id} className="h-5 w-5 border-2"/>
                <span className="text-base flex-1">{option.text[language] || option.text.en}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-6">
          <Button onClick={handleNextQuestion} disabled={!selectedAnswers[currentQuestion.id]} size="lg">
            {currentQuestionIndex < quiz.questions.length - 1 ? (t('nextQuestionButton') || 'Next Question') : (t('finishQuizButton') || 'Finish Quiz')}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
