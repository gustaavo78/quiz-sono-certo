"use client";

import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";

import type { QuizQuestion, Answers } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getPersonalizedSleepRecommendations } from "@/ai/flows/personalized-sleep-recommendations";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import {
  Loader2,
  BrainCircuit,
  Lightbulb,
  FileText,
  ThumbsUp,
  ThumbsDown,
  Bed,
  Clock,
  Book,
  Laptop,
  User,
  Mail,
  Sparkles,
} from "lucide-react";

const quizQuestions: QuizQuestion[] = [
  {
    id: "feeling",
    question: "How do you typically feel when you wake up?",
    type: "image-choice",
    options: [
      {
        value: "Refreshed",
        label: "Refreshed & Energized",
        image: "https://picsum.photos/400/300?random=1",
        "data-ai-hint": "happy person",
      },
      {
        value: "Slightly Tired",
        label: "Slightly Tired",
        image: "https://picsum.photos/400/300?random=2",
        "data-ai-hint": "yawning person",
      },
      {
        value: "Groggy",
        label: "Groggy & Disoriented",
        image: "https://picsum.photos/400/300?random=3",
        "data-ai-hint": "confused person",
      },
      {
        value: "Exhausted",
        label: "Completely Exhausted",
        image: "https://picsum.photos/400/300?random=4",
        "data-ai-hint": "tired person",
      },
    ],
  },
  {
    id: "fallAsleepTime",
    question: "On average, how long does it take you to fall asleep?",
    type: "radio",
    options: [
      { value: "< 15 minutes", label: "Less than 15 minutes" },
      { value: "15-30 minutes", label: "15-30 minutes" },
      { value: "30-60 minutes", label: "30-60 minutes" },
      { value: "> 60 minutes", label: "More than 60 minutes" },
    ],
  },
  {
    id: "nightAwakenings",
    question: "How many times do you wake up during the night?",
    type: "radio",
    options: [
      { value: "0-1 times", label: "0-1 times" },
      { value: "2-3 times", label: "2-3 times" },
      { value: "More than 3 times", label: "More than 3 times" },
    ],
  },
  {
    id: "preBedActivity",
    question: "What's your primary activity in the hour before bed?",
    type: "image-choice",
    options: [
      {
        value: "Reading a book",
        label: "Reading a Book",
        image: "https://picsum.photos/400/300?random=5",
        "data-ai-hint": "reading book",
      },
      {
        value: "Using electronics",
        label: "Using Electronics",
        image: "https://picsum.photos/400/300?random=6",
        "data-ai-hint": "phone screen",
      },
      {
        value: "Working or studying",
        label: "Working or Studying",
        image: "https://picsum.photos/400/300?random=7",
        "data-ai-hint": "late work",
      },
      {
        value: "Relaxing (meditation, etc.)",
        label: "Relaxing Activities",
        image: "https://picsum.photos/400/300?random=8",
        "data-ai-hint": "meditation peace",
      },
    ],
  },
];

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
});

type Stage = "quiz" | "form" | "loading" | "results";

type AIResult = {
  recommendations: string;
  scientificStudy: string;
};

export function QuizForm() {
  const [stage, setStage] = useState<Stage>("quiz");
  const [answers, setAnswers] = useState<Answers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "" },
  });

  const handleAnswerSelect = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setTimeout(() => {
      if (currentQuestionIndex < quizQuestions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setStage("form");
      }
    }, 300);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setStage("loading");
    try {
      const quizResponses = Object.entries(answers)
        .map(([key, value]) => {
          const question = quizQuestions.find((q) => q.id === key);
          return `${question?.question}: ${value}`;
        })
        .join("\n");

      const result = await getPersonalizedSleepRecommendations({
        quizResponses,
      });
      setAiResult(result);
      setStage("results");
    } catch (error) {
      console.error("AI processing failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description:
          "Failed to generate recommendations. Please try again later.",
      });
      setStage("form");
    }
  };

  const restartQuiz = () => {
    setStage("quiz");
    setAnswers({});
    setCurrentQuestionIndex(0);
    setAiResult(null);
    form.reset();
  };
  
  const getHabitFeedback = useMemo(() => {
    const feedback = [];
    if(answers.feeling && ['Groggy', 'Exhausted'].includes(answers.feeling)) {
      feedback.push({ icon: ThumbsDown, text: "Waking up tired is a clear sign your sleep quality is low.", isGood: false });
    }
    if(answers.fallAsleepTime && ['30-60 minutes', '> 60 minutes'].includes(answers.fallAsleepTime)) {
      feedback.push({ icon: ThumbsDown, text: "Taking a long time to fall asleep can indicate issues like stress or poor sleep hygiene.", isGood: false });
    } else if (answers.fallAsleepTime) {
      feedback.push({ icon: ThumbsUp, text: "Falling asleep quickly is a great sign of a healthy sleep cycle.", isGood: true });
    }
    if(answers.preBedActivity && ['Using electronics', 'Working or studying'].includes(answers.preBedActivity)) {
      feedback.push({ icon: ThumbsDown, text: "Blue light from screens and work-related stress can disrupt your ability to fall asleep.", isGood: false });
    } else if (answers.preBedActivity) {
      feedback.push({ icon: ThumbsUp, text: "Relaxing before bed is an excellent habit for better sleep.", isGood: true });
    }
    return feedback;
  }, [answers]);

  const renderQuiz = () => {
    const question = quizQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;

    return (
      <Card className="w-full bg-card/70 backdrop-blur-sm border-accent/20">
        <CardHeader>
          <Progress value={progress} className="w-full h-2 bg-primary/20 [&>div]:bg-accent" />
          <CardTitle className="text-2xl pt-4 font-headline">{question.question}</CardTitle>
        </CardHeader>
        <CardContent>
          {question.type === "image-choice" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {question.options.map((option) => (
                <Card
                  key={option.value}
                  onClick={() => handleAnswerSelect(question.id, option.value)}
                  className={cn(
                    "cursor-pointer transition-all duration-300 hover:shadow-accent/40 hover:shadow-lg hover:-translate-y-1",
                    answers[question.id] === option.value
                      ? "border-accent ring-2 ring-accent"
                      : "border-border"
                  )}
                >
                  <CardContent className="p-0">
                    <Image
                      src={option.image!}
                      alt={option.label}
                      width={400}
                      height={300}
                      className="rounded-t-lg object-cover aspect-[4/3]"
                      data-ai-hint={option['data-ai-hint']}
                    />
                    <p className="p-4 text-center font-medium">{option.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <RadioGroup
              onValueChange={(value) => handleAnswerSelect(question.id, value)}
              value={answers[question.id]}
              className="space-y-2"
            >
              {question.options.map((option) => (
                <Label
                  key={option.value}
                  className="flex items-center space-x-3 p-4 rounded-md border border-border hover:bg-secondary cursor-pointer"
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <span>{option.label}</span>
                </Label>
              ))}
            </RadioGroup>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderForm = () => (
    <Card className="w-full max-w-lg mx-auto bg-card/70 backdrop-blur-sm border-accent/20">
      <CardHeader className="text-center">
        <Sparkles className="mx-auto h-10 w-10 text-accent" />
        <CardTitle className="text-3xl font-headline">Almost There!</CardTitle>
        <CardDescription>
          Enter your details to unlock your personalized sleep report and a free
          preview of the Sleep Savior manual.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Your Name" {...field} className="pl-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="your.email@example.com" {...field} className="pl-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
              Get My Results
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
  
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center gap-4 text-center p-8">
      <Loader2 className="h-16 w-16 animate-spin text-accent" />
      <h2 className="text-2xl font-headline">Analyzing your sleep profile...</h2>
      <p className="text-muted-foreground">Our AI is crafting your personalized recommendations.</p>
    </div>
  );
  
  const renderResults = () => (
    <div className="space-y-8">
      <Card className="text-center bg-transparent border-none shadow-none">
        <CardHeader>
          <CardTitle className="text-4xl font-headline">
            Your Personalized Sleep Report
          </CardTitle>
          <CardDescription>
            Here are your AI-powered insights for a better night's sleep.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4">
            <Lightbulb className="w-8 h-8 text-accent" />
            <CardTitle className="m-0">Your Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-sm max-w-none text-card-foreground/90">
            <p>{aiResult?.recommendations}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4">
            <BrainCircuit className="w-8 h-8 text-accent" />
            <CardTitle className="m-0">Why It Matters: A Scientific Look</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-sm max-w-none text-card-foreground/90">
            <p>{aiResult?.scientificStudy}</p>
          </CardContent>
        </Card>
      </div>

       <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Your Sleep Habits at a Glance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {getHabitFeedback.map((item, index) => (
            <div key={index} className="flex items-start gap-4">
              <item.icon className={cn("w-6 h-6 mt-1 shrink-0", item.isGood ? "text-green-400" : "text-red-400")} />
              <p className="text-card-foreground/90">{item.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-primary/80 to-primary/50 border-accent/50 text-primary-foreground">
        <CardHeader>
          <FileText className="w-8 h-8 text-accent" />
          <CardTitle>Preview the Sleep Savior Manual</CardTitle>
          <CardDescription className="text-primary-foreground/80">
            Your results are just the beginning. Our full manual provides a comprehensive guide to mastering your sleep.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-black/20 rounded-lg italic">
            "Chapter 3: The Wind-Down Ritual. Discover how a structured evening routine can signal to your brain that it's time for sleep, reducing sleep latency and improving deep sleep duration..."
          </div>
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-4">
            <Button className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                Get Your Full Manual
            </Button>
            <Button variant="outline" onClick={restartQuiz} className="w-full sm:w-auto text-white border-white/50 hover:bg-white/10 hover:text-white">
                Retake the Quiz
            </Button>
        </CardFooter>
      </Card>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stage}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
      >
        {stage === 'quiz' && renderQuiz()}
        {stage === 'form' && renderForm()}
        {stage === 'loading' && renderLoading()}
        {stage === 'results' && renderResults()}
      </motion.div>
    </AnimatePresence>
  );
}
