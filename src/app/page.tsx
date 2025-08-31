"use client";

import { QuizForm } from '@/components/quiz-form';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


interface Star {
  id: number;
  width: string;
  height: string;
  top: string;
  left: string;
  animation: string;
}

export default function Home() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    const newStars = [...Array(50)].map((_, i) => ({
      id: i,
      width: `${Math.random() * 3 + 1}px`,
      height: `${Math.random() * 3 + 1}px`,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      animation: `twinkle ${Math.random() * 5 + 3}s linear infinite`,
    }));
    setStars(newStars);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background font-sans text-foreground">
      <div className="absolute inset-0 z-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white/10 rounded-full"
            style={{
              width: star.width,
              height: star.height,
              top: star.top,
              left: star.left,
              animation: star.animation,
            }}
          ></div>
        ))}
        <style jsx>{`
          @keyframes twinkle {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
          }
        `}</style>
      </div>

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl mx-auto">
          <QuizForm />
        </div>
        
        <div className="w-full max-w-4xl mx-auto mt-12">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-8">
                <h3 className="text-2xl font-bold text-center mb-8 text-foreground">O que nossas usuárias dizem sobre o sono e a beleza</h3>
                <Carousel
                  opts={{
                    align: "start",
                    loop: true,
                  }}
                  className="w-full"
                >
                  <CarouselContent>
                    <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <Card className="bg-card/70">
                          <CardContent className="flex flex-col items-center text-center p-6">
                            <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                              <AvatarImage src="https://i.imgur.com/vbVJYgZ.jpg" data-ai-hint="woman smiling" />
                              <AvatarFallback>JS</AvatarFallback>
                            </Avatar>
                            <h4 className="font-bold text-lg">Juliana S.</h4>
                            <p className="text-sm text-muted-foreground mb-3">Rio de Janeiro, RJ</p>
                            <div className="flex justify-center items-center mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
                            </div>
                            <p className="text-muted-foreground italic text-sm">"Minha pele vivia com um aspecto cansado e sem vida, não importava o quanto eu gastasse em produtos. Foi só quando comecei a dormir bem que vi a mágica acontecer. É o melhor segredo de beleza que já descobri!"</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                     <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <Card className="bg-card/70">
                          <CardContent className="flex flex-col items-center text-center p-6">
                            <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                              <AvatarImage src="https://i.imgur.com/ZNeciXD.jpg" data-ai-hint="woman portrait" />
                              <AvatarFallback>MA</AvatarFallback>
                            </Avatar>
                            <h4 className="font-bold text-lg">Mariana A.</h4>
                            <p className="text-sm text-muted-foreground mb-3">Belo Horizonte, MG</p>
                            <div className="flex justify-center items-center mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
                            </div>
                            <p className="text-muted-foreground italic text-sm">"Eu estava cética, mas dei uma chance. Em poucas semanas, minhas amigas perguntaram qual 'procedimento milagroso' eu fiz. Eram minhas olheiras que sumiram! Acordar com energia de verdade não tem preço."</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                     <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <Card className="bg-card/70">
                          <CardContent className="flex flex-col items-center text-center p-6">
                            <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                              <AvatarImage src="https://i.imgur.com/ZlUp0rU.jpg" data-ai-hint="happy woman" />
                              <AvatarFallback>CP</AvatarFallback>
                            </Avatar>
                            <h4 className="font-bold text-lg">Carla P.</h4>
                            <p className="text-sm text-muted-foreground mb-3">Curitiba, PR</p>
                             <div className="flex justify-center items-center mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
                            </div>
                            <p className="text-muted-foreground italic text-sm">"Eu vivia na base do café, achando que dormir era para os fracos. Hoje, vejo que um bom sono é meu maior investimento. Me sinto mais jovem, focada e, honestamente, muito mais bonita."</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                    <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <Card className="bg-card/70">
                          <CardContent className="flex flex-col items-center text-center p-6">
                            <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                              <AvatarImage src="https://i.imgur.com/A9LT8Wg.jpg" data-ai-hint="woman selfie" />
                              <AvatarFallback>FL</AvatarFallback>
                            </Avatar>
                            <h4 className="font-bold text-lg">Fernanda L.</h4>
                            <p className="text-sm text-muted-foreground mb-3">Salvador, BA</p>
                             <div className="flex justify-center items-center mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
                            </div>
                            <p className="text-muted-foreground italic text-sm">"Eu me olhava no espelho e via o estresse do dia a dia no meu rosto, principalmente nas linhas de expressão. Minha pele está mais firme e com um brilho que eu não via há anos. É como se eu tivesse voltado no tempo!"</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                    <CarouselItem className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <Card className="bg-card/70">
                          <CardContent className="flex flex-col items-center text-center p-6">
                            <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                              <AvatarImage src="https://i.imgur.com/obqQfTD.jpg" data-ai-hint="smiling woman" />
                              <AvatarFallback>BM</AvatarFallback>
                            </Avatar>
                            <h4 className="font-bold text-lg">Beatriz M.</h4>
                            <p className="text-sm text-muted-foreground mb-3">Porto Alegre, RS</p>
                             <div className="flex justify-center items-center mb-3">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
                            </div>
                            <p className="text-muted-foreground italic text-sm">"Achava que olheiras e pele flácida eram parte da idade, mas estava enganada. Mudar meus hábitos de sono fez meu rosto 'desinchar' e ganhar firmeza. Recebo elogios sobre como pareço descansada e radiante."</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
            </div>
        </div>

        <footer className="text-center mt-12 text-sm text-muted-foreground">
            <p>
              &copy; {new Date().getFullYear()} Sleep Savior. Todos os direitos
              reservados.
            </p>
        </footer>
      </main>
    </div>
  );
}
