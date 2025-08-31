"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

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
  Bed,
  Hourglass,
  Cloud,
  User,
  Mail,
  Sparkles,
  Check,
  Star,
  Clock,
  ArrowRight
} from "lucide-react";

const quizQuestions: QuizQuestion[] = [
  {
    id: 'sleepPattern',
    question: 'Qual destes descreve melhor a sua luta noturna?',
    description: 'Seja honesto. Entender a raiz do problema é o primeiro passo para a cura.',
    type: 'radio-card',
    options: [
      {
        value: 'Mente Inquieta',
        label: 'A Mente que Não Desliga',
        description: 'Seu cérebro parece um trem desgovernado de pensamentos e preocupações?',
        icon: BrainCircuit,
      },
      {
        value: 'Despertares Constantes',
        label: 'O Alarme no Meio da Noite',
        description: 'Você acorda várias vezes e o sono simplesmente foge de você?',
        icon: Hourglass,
        badge: 'Sinal Crítico',
      },
      {
        value: 'Cansaço ao Acordar',
        label: 'O Falso Descanso',
        description: 'Mesmo após 8 horas deitado, você acorda como se tivesse corrido uma maratona?',
        icon: Cloud,
      },
      {
        value: 'Dificuldade para Começar',
        label: 'A Batalha para Adormecer',
        description: 'Exausto, mas leva uma eternidade para finalmente apagar?',
        icon: Bed,
      },
    ],
  },
  {
    id: 'sleepQualityPerception',
    question: 'Seu sono está realmente te "recarregando" ou apenas "passando tempo"?',
    description: 'Sua percepção da qualidade do sono é um forte indicador de problemas invisíveis.',
    type: 'radio',
    options: [
      { value: 'Sim, acordo renovado', label: 'Acordo 100% renovado, pronto para o dia' },
      { value: 'Às vezes', label: 'É uma roleta-russa, às vezes sim, outras não' },
      { value: 'Raramente', label: 'Sinto que meu corpo apenas "pausou", não descansou' },
      { value: 'Nunca', label: 'Acordo mais destruído do que quando fui para a cama' },
    ],
  },
  {
    id: 'dailyImpact',
    question: 'Como a sua falta de sono está sabotando seu dia a dia?',
    description: 'O prejuízo é real e pode estar custando mais caro do que você imagina.',
    type: 'radio',
    options: [
      { value: 'Falta de Foco e Memória', label: 'Minha concentração e memória estão em queda livre' },
      { value: 'Irritabilidade e Estresse', label: 'Estou com o pavio curto, me irrito com qualquer coisa' },
      { value: 'Baixa Produtividade', label: 'Tarefas simples se tornaram montanhas para escalar' },
      { value: 'Todos os Anteriores', label: 'Estou no modo sobrevivência, sentindo todos os impactos acima' },
    ],
  },
  {
    id: 'preBedHabit',
    question: 'Qual destes é o seu principal ritual antes de tentar dormir?',
    description: 'Seus hábitos noturnos são os maiores aliados ou vilões do seu sono.',
    type: 'radio',
    options: [
      {
        value: 'Tela do Celular/TV',
        label: 'Luz azul na cara: rolando o feed ou maratonando séries',
      },
      {
        value: 'Trabalho/Estudo',
        label: 'Modo workaholic: tentando adiantar tarefas até o último minuto',
      },
       {
        value: 'Comendo',
        label: 'Assalto à geladeira: um lanche pesado para "ajudar" a dormir',
      },
      {
        value: 'Relaxando sem telas',
        label: 'Modo zen: leitura leve, meditação ou um chá relaxante',
      },
    ],
  },
];


const formSchema = z.object({
  name: z.string().min(2, { message: "O nome deve ter pelo menos 2 caracteres." }),
  email: z.string().email({ message: "Por favor, insira um endereço de e-mail válido." }),
});

type Stage = "quiz" | "form";

const STEPS = [1, 2, 3, 4];

export function QuizForm() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("quiz");
  const [answers, setAnswers] = useState<Answers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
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
    setIsLoading(true);
    try {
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
      
      const queryParams = new URLSearchParams({
        recommendations: result.recommendations,
        scientificStudy: result.scientificStudy,
        ...answers,
      });

      router.push(`/results?${queryParams.toString()}`);

    } catch (error) {
      console.error("Falha no processamento da IA ou ao salvar o lead:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description:
          "Falha ao processar sua solicitação. Por favor, tente novamente mais tarde.",
      });
      setIsLoading(false);
    }
  };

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
              <CardTitle className="text-3xl lg:text-4xl font-headline">{question.question}</CardTitle>
              {question.description && <CardDescription className="max-w-lg mx-auto mt-3 text-base lg:text-lg">{question.description}</CardDescription>}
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
                    <p className="p-4 text-center font-medium text-base lg:text-lg">{option.label}</p>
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
                            <h3 className="font-semibold text-lg lg:text-xl">{option.label}</h3>
                        </div>
                        {option.badge && <Badge variant="destructive" className="text-sm">{option.badge}</Badge>}
                    </div>
                  <p className="text-base lg:text-lg text-muted-foreground ml-11">{option.description}</p>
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
              className="space-y-4"
            >
              {question.options.map((option) => (
                <Label
                  key={option.value}
                  className={cn("flex items-center space-x-4 p-5 rounded-lg border border-border hover:bg-secondary cursor-pointer transition-colors", 
                  answers[question.id] === option.value ? "bg-primary/10 border-primary" : "")}
                >
                  <RadioGroupItem value={option.value} id={option.value} />
                  <span className="text-base lg:text-lg">{option.label}</span>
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
        </CardFooter>
      </Card>
    );
  };

  const renderForm = () => (
    <Card className="w-full max-w-lg mx-auto bg-card/70 backdrop-blur-sm border-accent/20">
      <CardHeader className="text-center p-8">
        <Sparkles className="mx-auto h-12 w-12 text-accent" />
        <CardTitle className="text-4xl font-headline mt-4">Seu Diagnóstico Está Quase Pronto</CardTitle>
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
            <Button type="submit" size="lg" className="w-full text-lg py-7 bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analisando...
                </>
              ) : (
                "Ver Meu Diagnóstico Agora"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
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
      </motion.div>
    </AnimatePresence>
  );
}
