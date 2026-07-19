import './globals.css';
import { Toaster } from 'sonner';
import { Providers } from '@/components/providers';
import { WhatsAppFab } from '@/components/whatsapp-fab';
import { CartProvider } from '@/hooks/use-cart';
import { CartDrawer } from '@/components/cart-drawer';

const SITE_URL = 'https://www.dustofficial.com';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'DUST™ — Choice of Motherland',
    template: '%s · DUST™',
  },
  description:
    'Real Fruit. Real Nutrition. No Preservatives. Powder that becomes a real fruit drink in seconds. Choice of Motherland.',
  keywords: [
    'DUST',
    'DUST Motherland',
    'dustofficial',
    'fruit powder',
    'instant fruit drink',
    'natural nutrition',
    'Indian fruit brand',
    'clean label beverage',
  ],
  authors: [{ name: 'Motherland Foods Pvt. Ltd.', url: SITE_URL }],
  creator: 'DUST™',
  publisher: 'Motherland Foods Pvt. Ltd.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'DUST™',
    title: 'DUST™ — Choice of Motherland',
    description:
      'Real Fruit. Real Nutrition. No Preservatives. Cold-processed fruit powder that becomes a real drink in seconds.',
    locale: 'en_IN',
    images: [
      {
        url: 'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=630&w=1200',
        width: 1200,
        height: 630,
        alt: 'DUST™ — Choice of Motherland',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@dustofficial',
    creator: '@dustofficial',
    title: 'DUST™ — Choice of Motherland',
    description:
      'Real Fruit. Real Nutrition. No Preservatives. Powder that becomes a real fruit drink in seconds.',
    images: [
      'https://images.pexels.com/photos/12738991/pexels-photo-12738991.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=630&w=1200',
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DUST™',
    legalName: 'Motherland Foods Pvt. Ltd.',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    slogan: 'Choice of Motherland',
    description:
      'Real Fruit. Real Nutrition. No Preservatives. Powder that becomes a real fruit drink in seconds.',
    sameAs: [
      'https://www.instagram.com/dustofficial',
      'https://twitter.com/dustofficial',
      'https://www.facebook.com/dustofficial',
      'https://www.youtube.com/@dustofficial',
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
          <WhatsAppFab />
          <Toaster position="top-center" richColors />
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
