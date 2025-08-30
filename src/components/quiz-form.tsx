"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";

import type { QuizQuestion, Answers } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getPersonalizedSleepRecommendations } from "@/ai/flows/personalized-sleep-recommendations";
import { saveLead } from "@/lib/firebase";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Hourglass,
  Cog,
  Cloud,
  User,
  Mail,
  Sparkles,
  Check,
  Star,
  Clock,
  ArrowRight,
} from "lucide-react";

const quizQuestions: QuizQuestion[] = [
  {
    id: "mainProblem",
    question: "Qual é o seu principal problema com o sono?",
    description: "Esta informação nos ajudará a criar um perfil personalizado para resolver sua insônia.",
    type: "radio-card",
    options: [
      {
        value: "Dificuldade para Adormecer",
        label: "Dificuldade para Adormecer",
        description: "Levo mais de 30 minutos para conseguir pegar no sono",
        icon: Bed,
      },
      {
        value: "Despertares Noturnos",
        label: "Despertares Noturnos",
        description: "Acordo várias vezes durante a noite e tenho dificuldade para voltar a dormir",
        icon: Hourglass,
        badge: "Mais Comum",
      },
      {
        value: "Despertar Precoce",
        label: "Despertar Precoce",
        description: "Acordo muito cedo e não consigo voltar a dormir",
        icon: Cog,
      },
      {
        value: "Sono Não Reparador",
        label: "Sono Não Reparador",
        description: "Durmo, mas acordo cansado como se não tivesse descansado",
        icon: Cloud,
      },
    ],
  },
  {
    id: "fallAsleepTime",
    question: "Em média, quanto tempo você leva para adormecer?",
    type: "radio",
    options: [
      { value: "< 15 minutos", label: "Menos de 15 minutos" },
      { value: "15-30 minutos", label: "15-30 minutos" },
      { value: "30-60 minutos", label: "30-60 minutos" },
      { value: "> 60 minutos", label: "Mais de 60 minutos" },
    ],
  },
  {
    id: "nightAwakenings",
    question: "Quantas vezes você acorda durante a noite?",
    type: "radio",
    options: [
      { value: "0-1 vezes", label: "0-1 vezes" },
      { value: "2-3 vezes", label: "2-3 vezes" },
      { value: "Mais de 3 vezes", label: "Mais de 3 vezes" },
    ],
  },
  {
    id: "preBedActivity",
    question: "Qual é a sua principal atividade na hora antes de dormir?",
    type: "image-choice",
    options: [
      {
        value: "Lendo um livro",
        label: "Lendo um Livro",
        image: "https://picsum.photos/400/300?random=5",
        "data-ai-hint": "reading book",
      },
      {
        value: "Usando eletrônicos",
        label: "Usando Eletrônicos",
        image: "https://picsum.photos/400/300?random=6",
        "data-ai-hint": "phone screen",
      },
      {
        value: "Trabalhando ou estudando",
        label: "Trabalhando ou Estudando",
        image: "https://picsum.photos/400/300?random=7",
        "data-ai-hint": "late work",
      },
      {
        value: "Relaxando (meditação, etc.)",
        label: "Atividades Relaxantes",
        image: "https://picsum.photos/400/300?random=8",
        "data-ai-hint": "meditation peace",
      },
    ],
  },
];


const formSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
  email: z.string().email({ message: "Por favor, insira um endereço de e-mail válido." }),
});

type Stage = "quiz" | "form" | "loading" | "results";

type AIResult = {
  recommendations: string;
  scientificStudy: string;
};

const STEPS = [1, 2, 3, 4, 5];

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

  const handleNext = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setStage("form");
    }
  };

  const handleAnswerSelect = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setStage("loading");
    try {
      // Save lead to Firestore before getting recommendations
      await saveLead(values.name, values.email);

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
      console.error("Falha no processamento da IA ou ao salvar o lead:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description:
          "Falha ao processar sua solicitação. Por favor, tente novamente mais tarde.",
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
    if(answers.mainProblem && ['Despertar Precoce', 'Sono Não Reparador'].includes(answers.mainProblem as string)) {
       feedback.push({ icon: ThumbsDown, text: "Problemas como despertar precoce ou sono não reparador indicam uma qualidade de sono deficiente.", isGood: false });
    }
    if(answers.fallAsleepTime && ['30-60 minutos', '> 60 minutos'].includes(answers.fallAsleepTime as string)) {
      feedback.push({ icon: ThumbsDown, text: "Levar muito tempo para adormecer pode indicar problemas como estresse ou má higiene do sono.", isGood: false });
    } else if (answers.fallAsleepTime) {
      feedback.push({ icon: ThumbsUp, text: "Adormecer rapidamente é um ótimo sinal de um ciclo de sono saudável.", isGood: true });
    }
    if(answers.preBedActivity && ['Usando eletrônicos', 'Trabalhando ou estudando'].includes(answers.preBedActivity as string)) {
      feedback.push({ icon: ThumbsDown, text: "A luz azul das telas e o estresse relacionado ao trabalho podem atrapalhar sua capacidade de adormecer.", isGood: false });
    } else if (answers.preBedActivity) {
      feedback.push({ icon: ThumbsUp, text: "Relaxar antes de dormir é um excelente hábito para um sono melhor.", isGood: true });
    }
    return feedback;
  }, [answers]);

  const renderQuiz = () => {
    const question = quizQuestions[currentQuestionIndex];
    
    return (
      <Card className="w-full bg-card/70 backdrop-blur-sm border-accent/20">
        <CardHeader>
           <div className="flex items-center justify-center space-x-2 mb-4">
              {STEPS.map((step, index) => (
                <div key={step} className="flex items-center">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold",
                      index === currentQuestionIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {step}
                  </div>
                  {index < STEPS.length - 1 && (
                     <div className="w-8 h-px bg-border"></div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center">
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                    <Clock className="w-4 h-4 mr-2" />
                    Padrão de Sono
                </Badge>
              <CardTitle className="text-2xl font-headline">{question.question}</CardTitle>
              {question.description && <CardDescription className="max-w-md mx-auto mt-2">{question.description}</CardDescription>}
            </div>
        </CardHeader>
        <CardContent>
          {question.type === "image-choice" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {question.options.map((option) => (
                <Card
                  key={option.value}
                  onClick={() => handleAnswerSelect(question.id, option.value)}
                  className={cn(
                    "cursor-pointer transition-all duration-300 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1 relative",
                    answers[question.id] === option.value
                      ? "border-primary ring-2 ring-primary"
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
                  {answers[question.id] === option.value && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                        <Check className="w-4 h-4" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ) : question.type === 'radio-card' ? (
             <RadioGroup
              onValueChange={(value) => handleAnswerSelect(question.id, value)}
              value={answers[question.id]}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {question.options.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={option.value}
                  className={cn(
                    "cursor-pointer transition-all duration-300 rounded-lg border p-4 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1 flex flex-col items-start gap-4 relative",
                    answers[question.id] === option.value
                      ? "border-primary ring-2 ring-primary"
                      : "border-border"
                  )}
                >
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-3">
                            {option.icon && <option.icon className="w-6 h-6 text-primary" />}
                            <h3 className="font-semibold">{option.label}</h3>
                        </div>
                        {option.badge && <Badge className="bg-yellow-400/20 text-yellow-500 border-yellow-400/30">{option.badge}</Badge>}
                    </div>
                  <p className="text-sm text-muted-foreground ml-9">{option.description}</p>
                  <RadioGroupItem value={option.value} id={option.value} className="sr-only"/>
                   {answers[question.id] === option.value && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                        <Check className="w-4 h-4" />
                    </div>
                  )}
                </Label>
              ))}
            </RadioGroup>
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
        <CardFooter className="flex-col gap-8">
            <Button 
                onClick={handleNext} 
                disabled={!answers[question.id]}
                className="w-full sm:w-auto"
            >
                Continuar
                <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex items-center -space-x-2">
                    <Image className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=1" alt="Avatar 1" width={40} height={40}/>
                    <Image className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=2" alt="Avatar 2" width={40} height={40}/>
                    <Image className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=3" alt="Avatar 3" width={40} height={40}/>
                </div>
                <div className="text-sm text-muted-foreground">
                    <p>Junte-se a mais de <span className="font-bold text-foreground">10.000+</span> usuários</p>
                    <p>que transformaram suas noites de sono.</p>
                </div>
            </div>
        </CardFooter>
      </Card>
    );
  };

  const renderForm = () => (
    <Card className="w-full max-w-lg mx-auto bg-card/70 backdrop-blur-sm border-accent/20">
      <CardHeader className="text-center">
        <Sparkles className="mx-auto h-10 w-10 text-accent" />
        <CardTitle className="text-3xl font-headline">Quase lá!</CardTitle>
        <CardDescription>
          Insira seus dados para desbloquear seu relatório de sono personalizado e uma prévia gratuita do manual Sleep Savior.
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
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Seu Nome" {...field} className="pl-10" />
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
                      <Input placeholder="seu.email@exemplo.com" {...field} className="pl-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
              Obter Meus Resultados
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
  
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center gap-4 text-center p-8">
      <Loader2 className="h-16 w-16 animate-spin text-accent" />
      <h2 className="text-2xl font-headline">Analisando seu perfil de sono...</h2>
      <p className="text-muted-foreground">Nossa IA está elaborando suas recomendações personalizadas.</p>
    </div>
  );
  
  const renderResults = () => (
    <div className="space-y-8">
      <Card className="text-center bg-transparent border-none shadow-none">
        <CardHeader>
          <CardTitle className="text-4xl font-headline">
            Seu Relatório de Sono Personalizado
          </CardTitle>
          <CardDescription>
            Aqui estão suas percepções baseadas em IA para uma noite de sono melhor.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4">
            <Lightbulb className="w-8 h-8 text-accent" />
            <CardTitle className="m-0">Suas Recomendações</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-sm max-w-none text-card-foreground/90">
            <p>{aiResult?.recommendations}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4">
            <BrainCircuit className="w-8 h-8 text-accent" />
            <CardTitle className="m-0">Por Que Isso Importa: Uma Visão Científica</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-sm max-w-none text-card-foreground/90">
            <p>{aiResult?.scientificStudy}</p>
          </CardContent>
        </Card>
      </div>

       <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Seus Hábitos de Sono em Resumo</CardTitle>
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
          <CardTitle>Prévia do Manual Sleep Savior</CardTitle>
          <CardDescription className="text-primary-foreground/80">
            Seus resultados são apenas o começo. Nosso manual completo fornece um guia abrangente para dominar seu sono.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-black/20 rounded-lg italic">
            "Capítulo 3: O Ritual de Relaxamento. Descubra como uma rotina noturna estruturada pode sinalizar ao seu cérebro que é hora de dormir, reduzindo a latência do sono e melhorando a duração do sono profundo..."
          </div>
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-4">
            <Button className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                Obtenha Seu Manual Completo
            </Button>
            <Button variant="outline" onClick={restartQuiz} className="w-full sm:w-auto text-white border-white/50 hover:bg-white/10 hover:text-white">
                Refazer o Quiz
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
