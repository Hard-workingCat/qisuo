import '@fontsource-variable/noto-sans-sc';
import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'栖所 · 我的 AI 工作台',description:'让想法生长，让知识相连。'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}

