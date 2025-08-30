"use client";

import { QuizForm } from '@/components/quiz-form';
import { Moon, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';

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
                <h3 className="text-xl font-bold text-center mb-6 text-foreground">Depoimento real</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex-shrink-0 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-2xl font-bold text-primary-foreground mb-2">
                           CM
                        </div>
                        <p className="font-bold">Carlos Mendes</p>
                        <p className="text-sm text-muted-foreground">São Paulo, SP</p>
                    </div>
                    <div className="text-center sm:text-left">
                        <div className="flex justify-center sm:justify-start items-center mb-2">
                            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />)}
                        </div>
                        <p className="text-muted-foreground italic">"Depois de 2 anos tentando de tudo para dormir, incluindo remédios fortes, encontrei este programa. Em apenas 9 dias, já conseguia adormecer em menos de 15 minutos. A técnica de respiração 4-7-8 mudou minha vida completamente!"</p>
                    </div>
                </div>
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
