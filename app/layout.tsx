import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '乐理探索者 | Music Theory Explorer',
  description: '交互式乐理工具，支持中英文、钢琴键盘、音程、调式、和弦与节奏练习。'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
