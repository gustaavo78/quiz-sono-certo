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
    id: 'sleepPattern',
    question: 'Sua noite parece mais uma batalha do que um descanso?',
    description: 'Selecione o desafio que mais destrói seu sono. Isso nos ajuda a identificar a raiz do problema.',
    type: 'radio-card',
    options: [
      {
        value: 'Mente Inquieta',
        label: 'Mente Inquieta',
        description: 'Meu cérebro não desliga. Fico repassando o dia e as preocupações.',
        icon: BrainCircuit,
      },
      {
        value: 'Despertares Constantes',
        label: 'Despertares Constantes',
        description: 'Acordo no meio da noite e o sono simplesmente desaparece.',
        icon: Hourglass,
        badge: 'Sinal de Alerta',
      },
      {
        value: 'Cansaço ao Acordar',
        label: 'Cansaço ao Acordar',
        description: 'Não importa quanto eu durma, sempre acordo sem energia.',
        icon: Cloud,
      },
      {
        value: 'Dificuldade para Começar',
        label: 'Dificuldade para Começar',
        description: 'Levo uma eternidade para conseguir adormecer, mesmo exausto.',
        icon: Bed,
      },
    ],
  },
  {
    id: 'sleepQualityPerception',
    question: 'Você sente que seu sono realmente recupera suas energias?',
    description: 'A percepção de qualidade é um indicador chave de problemas ocultos.',
    type: 'radio',
    options: [
      { value: 'Sim, acordo renovado', label: 'Sim, acordo renovado e pronto para o dia' },
      { value: 'Às vezes', label: 'Às vezes, mas poderia ser melhor' },
      { value: 'Raramente', label: 'Raramente, sinto que mal dormi' },
      { value: 'Nunca', label: 'Nunca. Acordo mais cansado do que quando deitei' },
    ],
  },
  {
    id: 'dailyImpact',
    question: 'Como a falta de sono está impactando seu dia a dia?',
    description: 'Seja honesto. O prejuízo pode ser maior do que você imagina.',
    type: 'radio',
    options: [
      { value: 'Falta de Foco e Memória', label: 'Sinto dificuldade de me concentrar e lembrar das coisas' },
      { value: 'Irritabilidade e Estresse', label: 'Meu humor fica instável e me irrito com facilidade' },
      { value: 'Baixa Produtividade', label: 'Levo mais tempo para fazer tarefas que antes eram simples' },
      { value: 'Todos os Anteriores', label: 'Tudo isso e mais um pouco. Sinto que não estou vivendo, apenas sobrevivendo' },
    ],
  },
  {
    id: 'preBedHabit',
    question: 'O que você faz na hora que antecede o sono?',
    description: 'Seus hábitos noturnos podem ser o principal sabotador do seu descanso.',
    type: 'image-choice',
    options: [
      {
        value: 'Tela do Celular/TV',
        label: 'Fico no celular ou assisto TV',
        image: 'https://picsum.photos/400/300?random=6',
        'data-ai-hint': 'phone screen',
      },
      {
        value: 'Trabalho/Estudo',
        label: 'Tento adiantar trabalho ou estudos',
        image: 'https://picsum.photos/400/300?random=7',
        'data-ai-hint': 'late work',
      },
       {
        value: 'Comendo',
        label: 'Faço um lanche ou como algo pesado',
        image: 'https://picsum.photos/400/300?random=9',
        'data-ai-hint': 'late snack',
      },
      {
        value: 'Relaxando sem telas',
        label: 'Leio um livro ou medito',
        image: 'https://picsum.photos/400/300?random=8',
        'data-ai-hint': 'meditation peace',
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

const STEPS = [1, 2, 3, 4];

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
    if(answers.sleepPattern && ['Despertares Constantes', 'Cansaço ao Acordar'].includes(answers.sleepPattern as string)) {
       feedback.push({ icon: ThumbsDown, text: "Despertar constantemente ou acordar cansado são sinais claros de que seu sono não está sendo reparador.", isGood: false });
    }
    if(answers.sleepQualityPerception && ['Raramente', 'Nunca'].includes(answers.sleepQualityPerception as string)) {
      feedback.push({ icon: ThumbsDown, text: "A percepção de que seu sono não recupera suas energias é um forte alerta para a saúde.", isGood: false });
    } else if (answers.sleepQualityPerception === 'Sim, acordo renovado') {
      feedback.push({ icon: ThumbsUp, text: "Sentir-se renovado ao acordar é excelente. Vamos manter isso!", isGood: true });
    }
    if(answers.preBedHabit && ['Tela do Celular/TV', 'Trabalho/Estudo', 'Comendo'].includes(answers.preBedHabit as string)) {
      feedback.push({ icon: ThumbsDown, text: "Atividades estimulantes ou comer antes de dormir são grandes inimigos de uma boa noite de sono.", isGood: false });
    } else if (answers.preBedHabit === 'Relaxando sem telas') {
      feedback.push({ icon: ThumbsUp, text: "Relaxar sem o uso de telas é um dos melhores hábitos que você pode ter para seu sono.", isGood: true });
    }
     if(answers.dailyImpact && ['Todos os Anteriores'].includes(answers.dailyImpact as string)) {
      feedback.push({ icon: ThumbsDown, text: "Sentir todos os impactos negativos da falta de sono é um sinal grave de que seu corpo e mente estão no limite.", isGood: false });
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
                    Diagnóstico do Sono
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
                        {option.badge && <Badge className="bg-red-500/20 text-red-400 border-red-500/30">{option.badge}</Badge>}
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
        <CardTitle className="text-3xl font-headline">Seu Diagnóstico Está Pronto</CardTitle>
        <CardDescription>
          Você deu o primeiro passo. Insira seus dados para ver a análise completa e descobrir como reverter esse quadro.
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
              Ver Meu Diagnóstico Agora
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center gap-4 text-center p-8">
      <Loader2 className="h-16 w-16 animate-spin text-accent" />
      <h2 className="text-2xl font-headline">Analisando suas respostas...</h2>
      <p className="text-muted-foreground">Nossa IA está cruzando seus dados com estudos científicos para criar seu plano de recuperação do sono.</p>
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
            <CardTitle className="m-0">Por Que Isso Importa: A Visão da Ciência</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-sm max-w-none text-card-foreground/90">
            <p>{aiResult?.scientificStudy}</p>
          </CardContent>
        </Card>
      </div>

       <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Seus Hábitos de Sono: O Resumo</CardTitle>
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
