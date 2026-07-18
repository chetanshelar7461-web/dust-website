import './globals.css';
import { Toaster } from 'sonner';
import { Providers } from '@/components/providers';
import { WhatsAppFab } from '@/components/whatsapp-fab';

export const metadata = {
  title: 'DUST™ — Choice of Motherland',
  description: 'Real Fruit. Real Nutrition. No Preservatives. Powder that becomes a real fruit drink in seconds. Choice of Motherland.',
  keywords: ['DUST', 'fruit powder', 'instant fruit drink', 'natural nutrition', 'Indian fruit brand'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
          <WhatsAppFab/>
          <Toaster position="top-center" richColors />
        </Providers>
      </body>
    </html>
  );
}
