import { ReactNode } from 'react';
import Script from 'next/script';
import { Inter } from 'next/font/google';
import AutoDeploymentGuard from '@/components/shared/AutoDeploymentGuard';
import './globals.css';
import '../index.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

export const metadata = {
  metadataBase: new URL("https://skytechghana.com"),
  title: 'Skytech Ghana',
  description: 'Skytech Ghana - Website & Mobile App Developers',
  icons: {
    icon: [
      { url: '/brand-icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand-icon-16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/brand-apple-icon.png', sizes: '180x180' },
    ],
  },
  manifest: '/brand.webmanifest',
  other: {
    "business-profile-verification": "nFnbjN8r7FDucbYfJxgmxPHAz5P0ceNfq-oy1B3KJuU",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="describedby" href="https://skytechghana.com/llms.txt" type="text/markdown" title="Skytech Ghana" />
        <link rel="terms-of-service" href="https://skytechghana.com/terms-of-use" title="Skytech Ghana terms of use" />
        <link rel="privacy-policy" href="https://skytechghana.com/privacy-policy" title="Skytech Ghana privacy policy" />
      </head>
      <body className={`${inter.className} bg-slate-950`} suppressHydrationWarning>
        <AutoDeploymentGuard />
        {children}

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18389826283"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18389826283');
          `}
        </Script>
      </body>
    </html>
  );
}
