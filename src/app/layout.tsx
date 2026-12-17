import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FireGuard | Fire Intelligence Command Center',
  description: 'Industrial fire detection and thermal monitoring using NASA FIRMS and OpenStreetMap',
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
      <body className="bg-[#101114] text-[#F5F5F5] min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
