import './globals.css';

export const metadata = {
  title: 'Neural Engine',
  description: 'Multi-RAG Autonomous Research Engine',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
