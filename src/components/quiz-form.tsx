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
        <CardHeader className="p-8">
           <div className="flex items-center justify-center space-x-2 mb-6">
              {STEPS.map((step, index) => (
                <div key={step} className="flex items-center">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg",
                      index === currentQuestionIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {step}
                  </div>
                  {index < STEPS.length - 1 && (
                     <div className="w-12 h-px bg-border"></div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center">
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 text-sm px-4 py-1">
                    <Clock className="w-4 h-4 mr-2" />
                    Diagnóstico do Sono
                </Badge>
              <CardTitle className="text-3xl font-headline">{question.question}</CardTitle>
              {question.description && <CardDescription className="max-w-lg mx-auto mt-3 text-base">{question.description}</CardDescription>}
            </div>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          {question.type === "image-choice" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {question.options.map((option) => (
                <Card
                  key={option.value}
                  onClick={() => handleAnswerSelect(question.id, option.value)}
                  className={cn(
                    "cursor-pointer transition-all duration-300 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-2 relative group",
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
                      className="rounded-t-lg object-cover aspect-[4/3] transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint={option['data-ai-hint']}
                    />
                    <p className="p-4 text-center font-medium text-base">{option.label}</p>
                  </CardContent>
                  {answers[question.id] === option.value && (
                    <div className="absolute top-3 right-3 w-7 h-7 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                        <Check className="w-5 h-5" />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ) : question.type === 'radio-card' ? (
             <RadioGroup
              onValueChange={(value) => handleAnswerSelect(question.id, value)}
              value={answers[question.id]}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {question.options.map((option) => (
                <Label
                  key={option.value}
                  htmlFor={option.value}
                  className={cn(
                    "cursor-pointer transition-all duration-300 rounded-lg border p-6 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1.5 flex flex-col items-start gap-4 relative",
                    answers[question.id] === option.value
                      ? "border-primary ring-2 ring-primary bg-primary/5"
                      : "border-border bg-background/50"
                  )}
                >
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-3">
                            {option.icon && <option.icon className="w-8 h-8 text-primary" />}
                            <h3 className="font-semibold text-lg">{option.label}</h3>
                        </div>
                        {option.badge && <Badge variant="destructive" className="text-sm">{option.badge}</Badge>}
                    </div>
                  <p className="text-base text-muted-foreground ml-11">{option.description}</p>
                  <RadioGroupItem value={option.value} id={option.value} className="sr-only"/>
                   {answers[question.id] === option.value && (
                    <div className="absolute top-3 right-3 w-7 h-7 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                        <Check className="w-5 h-5" />
                    </div>
                  )}
                </Label>
              ))}
            </RadioGroup>
          ) : (
            <RadioGroup
              onValueChange={(value) => handleAnswerSelect(question.id, value)}
              value={answers[question.id]}
              className="space-y-3"
            >
              {question.options.map((option) => (
                <Label
                  key={option.value}
                  className={cn("flex items-center space-x-4 p-5 rounded-lg border border-border hover:bg-secondary cursor-pointer transition-colors", 
                  answers[question.id] === option.value ? "bg-primary/10 border-primary" : "")}
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <span className="text-base">{option.label}</span>
                </Label>
              ))}
            </RadioGroup>
          )}
        </CardContent>
        <CardFooter className="flex-col gap-8 p-8 pt-4">
            <Button 
                onClick={handleNext} 
                disabled={!answers[question.id]}
                className="w-full sm:w-auto text-lg py-6 px-10"
                size="lg"
            >
                Continuar
                <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex items-center -space-x-2">
                    <Image className="w-12 h-12 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=1" alt="Avatar 1" width={40} height={40}/>
                    <Image className="w-12 h-12 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=2" alt="Avatar 2" width={40} height={40}/>
                    <Image className="w-12 h-12 rounded-full border-2 border-background" src="https://i.pravatar.cc/40?img=3" alt="Avatar 3" width={40} height={40}/>
                </div>
                <div className="text-base text-muted-foreground">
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
      <CardHeader className="text-center p-8">
        <Sparkles className="mx-auto h-12 w-12 text-accent" />
        <CardTitle className="text-4xl font-headline mt-4">Seu Diagnóstico Está Pronto</CardTitle>
        <CardDescription className="text-lg mt-2">
          Você deu o primeiro passo. Insira seus dados para ver a análise completa e descobrir como reverter esse quadro.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-8 pt-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">Nome</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input placeholder="Seu Nome" {...field} className="pl-12 h-12 text-base" />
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
                  <FormLabel className="text-base">Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input placeholder="seu.email@exemplo.com" {...field} className="pl-12 h-12 text-base" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="w-full text-lg py-7 bg-accent text-accent-foreground hover:bg-accent/90">
              Ver Meu Diagnóstico Agora
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center gap-6 text-center p-8">
      <Loader2 className="h-20 w-20 animate-spin text-accent" />
      <h2 className="text-3xl font-headline">Analisando suas respostas...</h2>
      <p className="text-lg text-muted-foreground max-w-md">Nossa IA está cruzando seus dados com estudos científicos para criar seu plano de recuperação do sono.</p>
    </div>
  );
  
  const renderResults = () => (
    <div className="space-y-8">
      <Card className="text-center bg-transparent border-none shadow-none">
        <CardHeader>
          <CardTitle className="text-5xl font-headline">
            Seu Relatório de Sono Personalizado
          </CardTitle>
          <CardDescription className="text-xl mt-3 text-muted-foreground">
            Aqui estão suas percepções baseadas em IA para uma noite de sono melhor.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4 p-6">
            <Lightbulb className="w-10 h-10 text-accent" />
            <CardTitle className="m-0 text-2xl">Suas Recomendações</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-base max-w-none text-card-foreground/90 p-6 pt-0">
            <p>{aiResult?.recommendations}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader className="flex-row items-center gap-4 p-6">
            <BrainCircuit className="w-10 h-10 text-accent" />
            <CardTitle className="m-0 text-2xl">Por Que Isso Importa: A Visão da Ciência</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-base max-w-none text-card-foreground/90 p-6 pt-0">
            <p>{aiResult?.scientificStudy}</p>
          </CardContent>
        </Card>
      </div>

       <Card className="bg-card/70 backdrop-blur-sm">
        <CardHeader className="p-6">
          <CardTitle className="text-2xl">Seus Hábitos de Sono: O Resumo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6 pt-0">
          {getHabitFeedback.map((item, index) => (
            <div key={index} className="flex items-start gap-4">
              <item.icon className={cn("w-8 h-8 mt-1 shrink-0", item.isGood ? "text-green-400" : "text-red-400")} />
              <p className="text-lg text-card-foreground/90">{item.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-primary/80 to-primary/50 border-accent/50 text-primary-foreground">
        <CardHeader className="p-8">
          <FileText className="w-10 h-10 text-accent" />
          <CardTitle className="text-3xl mt-4">Prévia do Manual Sleep Savior</CardTitle>
          <CardDescription className="text-primary-foreground/80 mt-2 text-lg">
            Seus resultados são apenas o começo. Nosso manual completo fornece um guia abrangente para dominar seu sono.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-0">
          <div className="p-6 bg-black/20 rounded-lg italic text-lg">
            "Capítulo 3: O Ritual de Relaxamento. Descubra como uma rotina noturna estruturada pode sinalizar ao seu cérebro que é hora de dormir, reduzindo a latência do sono e melhorando a duração do sono profundo..."
          </div>
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-4 p-8 pt-0">
            <Button size="lg" className="w-full sm:w-auto text-lg py-7 bg-accent text-accent-foreground hover:bg-accent/90">
                Obtenha Seu Manual Completo
            </Button>
            <Button variant="outline" onClick={restartQuiz} size="lg" className="w-full sm:w-auto text-lg py-7 text-white border-white/50 hover:bg-white/10 hover:text-white">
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
