import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Sono Sereno',
  description: 'Descubra o seu caminho para um sono melhor com nosso quiz personalizado.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // O código JS para desabilitar a cópia é codificado em Base64
  // para não ser imediatamente óbvio.
  const antiCopyScript = `
    const decodedScript = atob('Zocument.addEventListener("contextmenu", (e) => e.preventDefault()); document.addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey) { switch (e.keyCode) { case 83: case 85: case 73: case 67: e.preventDefault(); break; } } if (e.keyCode === 123) { e.preventDefault(); } });');
    const script = document.createElement('script');
    script.innerHTML = decodedScript;
    document.body.appendChild(script);
  `;

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
        <Script id="anti-copy" strategy="afterInteractive">
          {antiCopyScript}
        </Script>
      </body>
    </html>
  );
}
