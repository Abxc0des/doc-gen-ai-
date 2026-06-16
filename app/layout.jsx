import './globals.css';

export const metadata = {
  title: 'DocGen AI',
  description: 'AI-powered research document generator',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
