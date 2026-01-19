import './globals.css';

export const metadata = {
  title: 'TOPSIS MCDM Analyzer',
  description: 'Multi-Criteria Decision Making using TOPSIS',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}
