import { QuizForm } from '@/components/quiz-form';
import { Moon, Star } from 'lucide-react';

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white/10 rounded-full"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `twinkle ${Math.random() * 5 + 3}s linear infinite`,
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

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12">
        <div className="w-full max-w-4xl mx-auto">
          <header className="text-center mb-8 md:mb-12">
            <div className="flex justify-center items-center gap-4 mb-4">
              <Moon className="w-8 h-8 sm:w-10 sm:h-10 text-accent" />
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-headline font-bold tracking-tight">
                Sleep Savior Quiz
              </h1>
              <Star className="w-8 h-8 sm:w-10 sm:h-10 text-accent" />
            </div>
            <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
              Uncover the secrets to a restful night. Answer a few questions to
              receive your personalized sleep analysis and science-backed
              recommendations.
            </p>
          </header>

          <QuizForm />

          <footer className="text-center mt-12 text-sm text-muted-foreground">
            <p>
              &copy; {new Date().getFullYear()} Sleep Savior. All Rights
              Reserved.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
