import { motion } from 'motion/react';
import { Mic, LogIn, Sparkles } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

export default function AuthPage() {
  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/5 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 relative z-10 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-orange-500/20">
            <Mic className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to Smart Speak</h1>
          <p className="text-zinc-400">Sign in to start your journey to fluency.</p>
        </div>

        <button 
          onClick={handleLogin}
          className="w-full py-4 bg-white text-zinc-950 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-zinc-100 transition-all active:scale-95 shadow-lg"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Continue with Google
        </button>

        <div className="mt-10 pt-8 border-t border-zinc-800 flex items-center gap-3 text-xs text-zinc-500 justify-center">
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span>AI-Powered Feedback & Personalized Coaching</span>
        </div>
      </motion.div>
    </div>
  );
}
