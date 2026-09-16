import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Industrial Fire Sentinel | SIH 26162',
  description: 'AI-Based Detection and Classification of Industrial Fires and Persistent Thermal Sources Using NASA FIRMS, OSM & Satellite Data',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/maplibre-gl@6.10.0/dist/maplibre-gl.css"
          crossOrigin=""
        />
      </head>
      <body className="bg-[#F8FAFC] text-slate-900 min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
