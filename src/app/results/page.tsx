"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BrainCircuit,
  Lightbulb,
  FileText,
  ThumbsUp,
  ThumbsDown,
  ShieldOff,
  HeartPulse,
  TrendingDown,
  Frown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const recommendations = searchParams.get("recommendations") || "";
  const scientificStudy = searchParams.get("scientificStudy") || "";
  const sleepPattern = searchParams.get("sleepPattern") || "";
  const sleepQualityPerception =
    searchParams.get("sleepQualityPerception") || "";
  const preBedHabit = searchParams.get("preBedHabit") || "";
  const dailyImpact = searchParams.get("dailyImpact") || "";

  const getHabitFeedback = useMemo(() => {
    const feedback = [];
    if (
      sleepPattern &&
      ["Despertares Constantes", "Cansaço ao Acordar", "Mente Inquieta", "Dificuldade para Começar"].includes(sleepPattern)
    ) {
      feedback.push({
        icon: ThumbsDown,
        text: `Seu padrão de "${sleepPattern}" é um sinal claro de que seu sono não está sendo reparador como deveria.`,
        isGood: false,
      });
    }

    if (
      sleepQualityPerception &&
      ["Raramente", "Nunca"].includes(sleepQualityPerception)
    ) {
      feedback.push({
        icon: ThumbsDown,
        text: "A percepção de que seu sono não recupera suas energias é um forte alerta para a saúde.",
        isGood: false,
      });
    } else if (sleepQualityPerception && ["Sim, acordo renovado", "Às vezes"].includes(sleepQualityPerception)) {
      feedback.push({
        icon: ThumbsUp,
        text: `Sentir-se renovado ao acordar, mesmo que ${sleepQualityPerception === 'Às vezes' ? 'apenas às vezes' : 'sempre'}, é um ótimo sinal. Vamos trabalhar para que isso seja constante!`,
        isGood: true,
      });
    }

    if (
      preBedHabit &&
      ["Tela do Celular/TV", "Trabalho/Estudo", "Comendo"].includes(preBedHabit)
    ) {
      feedback.push({
        icon: ThumbsDown,
        text: `Seu hábito de usar "${preBedHabit}" antes de dormir é um dos maiores sabotadores de uma boa noite de sono.`,
        isGood: false,
      });
    } else if (preBedHabit === "Relaxando sem telas") {
      feedback.push({
        icon: ThumbsUp,
        text: "Relaxar sem o uso de telas é um dos melhores hábitos que você pode ter para seu sono. Parabéns!",
        isGood: true,
      });
    }

    if (dailyImpact) {
        if (dailyImpact === "Todos os Anteriores") {
            feedback.push({
                icon: ThumbsDown,
                text: "Sentir todos os impactos negativos da falta de sono é um sinal grave de que seu corpo e mente estão no limite.",
                isGood: false,
            });
        } else {
             feedback.push({
                icon: ThumbsDown,
                text: `Sofrer com "${dailyImpact}" mostra como uma noite ruim está impactando diretamente sua qualidade de vida.`,
                isGood: false,
            });
        }
    }
    
    return feedback;
  }, [
    sleepPattern,
    sleepQualityPerception,
    preBedHabit,
    dailyImpact,
  ]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background font-sans text-foreground">
        <div className="absolute inset-0 z-0 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <main className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
            <div className="w-full max-w-4xl mx-auto space-y-8">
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

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-card/70 backdrop-blur-sm">
                  <CardHeader className="flex-row items-center gap-4 p-6">
                    <Lightbulb className="w-10 h-10 text-accent" />
                    <CardTitle className="m-0 text-2xl">Suas Recomendações</CardTitle>
                  </CardHeader>
                  <CardContent className="prose prose-invert prose-base max-w-none text-card-foreground/90 p-6 pt-0">
                    <p>{recommendations}</p>
                  </CardContent>
                </Card>

                <Card className="bg-card/70 backdrop-blur-sm">
                  <CardHeader className="flex-row items-center gap-4 p-6">
                    <BrainCircuit className="w-10 h-10 text-accent" />
                    <CardTitle className="m-0 text-2xl">Visão da Ciência</CardTitle>
                  </CardHeader>
                  <CardContent className="prose prose-invert prose-base max-w-none text-card-foreground/90 p-6 pt-0">
                    <p>{scientificStudy}</p>
                  </CardContent>
                </Card>
              </div>

               <Card className="bg-card/70 backdrop-blur-sm">
                <CardHeader className="p-6">
                  <CardTitle className="text-2xl">Os Malefícios Reais da Privação de Sono</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 p-6 pt-0">
                  <div className="flex items-start gap-4">
                    <Frown className="w-8 h-8 text-red-400 mt-1 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-lg">Declínio Cognitivo</h4>
                      <p className="text-card-foreground/80">Dificuldade de concentração e memória.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <TrendingDown className="w-8 h-8 text-red-400 mt-1 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-lg">Saúde Mental em Risco</h4>
                      <p className="text-card-foreground/80">Risco de ansiedade e depressão.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <ShieldOff className="w-8 h-8 text-red-400 mt-1 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-lg">Sistema Imunológico Fraco</h4>
                      <p className="text-card-foreground/80">Maior vulnerabilidade a infecções.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <HeartPulse className="w-8 h-8 text-red-400 mt-1 shrink-0" />
                    <div>
                      <h4 className="font-semibold text-lg">Problemas de Saúde Graves</h4>
                      <p className="text-card-foreground/80">Risco de doenças cardíacas e diabetes.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/70 backdrop-blur-sm">
                <CardHeader className="p-8 pb-4 items-center text-center">
                  <FileText className="w-10 h-10 text-accent" />
                  <CardTitle className="text-3xl mt-4">Chega de Noites em Claro e Dias sem Energia</CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0">
                  <p className="text-lg text-muted-foreground mb-6 text-center">
                    Seu diagnóstico mostrou que é hora de agir. O Manual Sono Sereno é o caminho definitivo para você reconquistar suas noites de paz e seus dias de produtividade e bem-estar. Esta é uma oferta especial de lançamento.
                  </p>
                  <div className="p-6 bg-black/20 rounded-lg italic text-center text-xl">
                    "O sono é o melhor de todos os remédios." - <span className="font-semibold">Dalai Lama</span>
                  </div>
                </CardContent>
                <CardFooter className="flex-col sm:flex-row gap-4 p-8 pt-2 justify-center">
                    <Button size="lg" className="w-full sm:w-auto text-lg py-7 bg-accent text-accent-foreground hover:bg-accent/90">
                        Garantir Desconto para Minha Saúde
                    </Button>
                </CardFooter>
              </Card>
            </div>
            <footer className="text-center mt-12 text-sm text-muted-foreground">
                <p>
                  &copy; {new Date().getFullYear()} Sono Sereno. Todos os direitos
                  reservados.
                </p>
            </footer>
        </main>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResultsContent />
    </Suspense>
  );
}

    