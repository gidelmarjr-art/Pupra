import type { Metadata, Viewport } from 'next';
import { Anybody, Onest } from 'next/font/google';
import type { ReactNode } from 'react';
import { Movimento } from '@/components/ui/Movimento';
import './globals.css';

const titulo = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--fonte-titulo', adjustFontFallback: false });
const corpo = Onest({ subsets: ['latin'], variable: '--fonte-corpo' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Pupra | Açaí batido na hora, montado do seu jeito', template: '%s | Pupra' },
  description: 'Açaiteria com açaí batido na hora. Conheça os favoritos da casa ou monte o seu copo, camada por camada, e peça pelo WhatsApp.',
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Pupra', images: [{ url: '/img/compartilhar.jpg', width: 1200, height: 630 }] },
  icons: { icon: '/img/3d/copo.webp' },
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#conteudo" className="fixed top-3 left-3 z-60 -translate-y-24 rounded-full bg-acai text-white px-5 py-3 font-semibold focus:translate-y-0">Pular para o conteúdo</a>
        <Movimento>{children}</Movimento>
      </body>
    </html>
  );
}
