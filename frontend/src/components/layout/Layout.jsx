import Navbar from './Navbar';
import Footer from './Footer';
import FloatingChatbot from '@/components/chat/FloatingChatbot';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors flex flex-col">
      <Navbar />
      <main className="flex-grow animate-in fade-in duration-500">
        {children}
      </main>
      <Footer />
      <FloatingChatbot />
    </div>
  );
}
