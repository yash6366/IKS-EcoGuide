
'use client';

import { useParams } from 'next/navigation';
import { quizzes } from '@/content/quizzes';
import type { Quiz, QuizQuestion as QuestionType } from '@/types/iks';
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

// Helper function to shuffle an array (Fisher-Yates algorithm)
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array]; // Create a copy to avoid mutating the original
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]; // Swap elements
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

  useEffect(() => {
    const baseQuiz = quizzes.find(q => q.id === quizId);
    if (baseQuiz) {
      const shuffledQuestions = shuffleArray(baseQuiz.questions);
      setQuiz({ ...baseQuiz, questions: shuffledQuestions });
    } else {
      setQuiz(null);
    }
    // Reset quiz progress state whenever the quizId changes or component mounts
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  }, [quizId]);

  if (!quiz) {
    return <div className="container mx-auto p-4 text-center">Loading quiz or quiz not found...</div>;
  }

  const currentQuestion: QuestionType | undefined = quiz.questions[currentQuestionIndex];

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
        title: "Quiz Completed!",
        description: `You earned ${calculatedScore} EcoPoints.`,
      });
      if (quiz.badgeId) {
        const awardedBadge = badges.find(b => b.id === quiz.badgeId);
        if (awardedBadge) {
          toast({
            title: "Badge Unlocked!",
            description: `You've earned the "${awardedBadge.name}" badge!`,
            variant: "default", 
          });
        }
      }
    }
  };
  
  const restartQuiz = () => {
    // Re-shuffle questions on restart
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
    const awardedBadge = quiz.badgeId ? badges.find(b => b.id === quiz.badgeId) : null;
    const BadgeIcon = awardedBadge?.icon;
    const correctAnswersCount = Math.round(score/quiz.points * quiz.questions.length);

    return (
      <div className="container mx-auto p-4 flex flex-col items-center">
        <Card className="w-full max-w-2xl shadow-xl">
          <CardHeader className="text-center border-b pb-4">
            <CardTitle className="text-3xl font-bold text-primary">Quiz Results: {quiz.title}</CardTitle>
            <CardDescription>Well done on completing the quiz!</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-center pt-6">
            <div className="p-6 bg-accent/10 rounded-lg shadow-md">
              <p className="text-xl font-semibold text-foreground">
                You scored:
              </p>
              <p className="text-5xl font-bold text-accent my-2">{score} <span className="text-3xl text-muted-foreground">/ {quiz.points}</span></p>
              <p className="text-lg text-foreground">
                That's {correctAnswersCount} out of {quiz.questions.length} questions correct!
              </p>
            </div>
            
            {awardedBadge && BadgeIcon && (
              <div className="mt-4 p-4 border-2 border-dashed border-primary rounded-lg bg-primary/10 flex flex-col items-center shadow-sm">
                <Award className="h-12 w-12 text-primary mb-2" />
                <h3 className="text-xl font-semibold text-primary">Badge Unlocked!</h3>
                <div className="flex items-center mt-2">
                   <BadgeIcon className={`h-8 w-8 mr-2 ${awardedBadge.color || 'text-primary'}`} />
                   <p className="text-lg font-medium text-foreground">{awardedBadge.name}</p>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{awardedBadge.description}</p>
              </div>
            )}

            <div className="mt-8 space-y-4 text-left">
              <h4 className="text-xl font-semibold text-foreground mb-3">Review Your Answers:</h4>
              {quiz.questions.map((q, index) => (
                <div key={q.id} className="p-4 border rounded-md bg-card shadow-sm">
                  <p className="font-semibold text-md text-primary mb-1">Question {index + 1}: {q.questionText}</p>
                  <div className={`text-sm p-2 rounded-md ${selectedAnswers[q.id] === q.correctOptionId ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50'}`}>
                    Your answer: <span className="font-medium">{q.options.find(opt => opt.id === selectedAnswers[q.id])?.text || "Not answered"}</span>
                    {selectedAnswers[q.id] === q.correctOptionId ? 
                      <CheckCircle className="inline ml-2 h-5 w-5 text-green-600 dark:text-green-400" /> : 
                      <XCircle className="inline ml-2 h-5 w-5 text-red-600 dark:text-red-400" />}
                  </div>
                  {selectedAnswers[q.id] !== q.correctOptionId && (
                    <p className="text-sm text-green-700 dark:text-green-400 mt-1 p-2 rounded-md bg-green-50 dark:bg-green-800/30">Correct answer: <span className="font-medium">{q.options.find(opt => opt.id === q.correctOptionId)?.text}</span></p>
                  )}
                   {q.explanation && <p className="text-xs text-muted-foreground mt-2 italic">Explanation: {q.explanation}</p>}
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 pt-6 border-t">
            <Button onClick={restartQuiz} variant="outline" size="lg">
              <RotateCcw className="mr-2 h-4 w-4" /> Try Again
            </Button>
            <Button asChild size="lg">
              <Link href="/quizzes">
                <Puzzle className="mr-2 h-4 w-4" /> Explore More Quizzes
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
     // This can happen briefly if quiz is being set/shuffled
     return <div className="container mx-auto p-4 text-center">Loading questions...</div>;
  }

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <Card className="w-full max-w-2xl shadow-xl">
         {quiz.imagePath && (
          <div className="relative h-64 w-full">
            <Image 
              src={quiz.imagePath} 
              alt={quiz.title} 
              fill
              style={{ objectFit: 'cover' }}
              className="rounded-t-lg"
              data-ai-hint={quiz.imageHint || "quiz theme"}
              priority
            />
          </div>
        )}
        <CardHeader className="border-b">
          <CardTitle className="text-2xl font-bold text-primary mb-1">{quiz.title}</CardTitle>
          <CardDescription>Question {currentQuestionIndex + 1} of {quiz.questions.length}</CardDescription>
          <Progress value={progressPercentage} className="w-full mt-2 h-3" />
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <h2 className="text-xl font-semibold text-foreground leading-snug">{currentQuestion.questionText}</h2>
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
                <span className="text-base flex-1">{option.text}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-6">
          <Button onClick={handleNextQuestion} disabled={!selectedAnswers[currentQuestion.id]} size="lg">
            {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

    