import { motion } from 'motion/react';
import { Mic, Zap, BarChart3, Trophy, ArrowRight, Play, CheckCircle2, Globe, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-orange-500/30 selection:text-orange-200">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Mic className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">Smart Speak</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <Link to="/auth" className="px-5 py-2.5 bg-zinc-100 text-zinc-950 rounded-full text-sm font-semibold hover:bg-white transition-all shadow-xl shadow-white/5">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest mb-6">
              <Sparkles className="w-3 h-3" />
              AI-Powered Communication Coach
            </div>
            <h1 className="text-6xl md:text-7xl font-bold leading-[0.9] tracking-tighter mb-8">
              Speak with <br />
              <span className="text-orange-500 italic">Unstoppable</span> <br />
              Confidence.
            </h1>
            <p className="text-xl text-zinc-400 max-w-lg mb-10 leading-relaxed">
              Master English fluency, pronunciation, and public speaking with real-time AI feedback. The playground for modern communicators.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth" className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-2xl shadow-orange-500/20 group">
                Start Free Session
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="px-8 py-4 bg-zinc-900 text-zinc-100 rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 border border-zinc-800">
                <Play className="w-5 h-5 fill-current" />
                Watch Demo
              </button>
            </div>
            <div className="mt-12 flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <img key={i} src={`https://picsum.photos/seed/user${i}/100/100`} className="w-10 h-10 rounded-full border-2 border-zinc-950" referrerPolicy="no-referrer" />
                ))}
              </div>
              <p className="text-sm text-zinc-500">
                Joined by <span className="text-zinc-200 font-bold">12,000+</span> students & professionals
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-orange-500/20 blur-3xl rounded-full opacity-50 animate-pulse"></div>
            <div className="relative bg-zinc-900 border border-zinc-800 rounded-[2rem] p-4 shadow-2xl">
              <div className="bg-zinc-950 rounded-[1.5rem] overflow-hidden aspect-video relative group">
                <img 
                  src="https://picsum.photos/seed/dashboard/1200/800" 
                  alt="Smart Speak Dashboard" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-white fill-current" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 bg-zinc-900/50 border-y border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold tracking-tight mb-16">Why traditional learning fails.</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { title: "No Real-time Feedback", desc: "You don't know if you're making mistakes until it's too late." },
              { title: "Fear of Judgment", desc: "Practicing with others can be intimidating for beginners." },
              { title: "Boring Textbooks", desc: "Static content doesn't prepare you for real-world conversations." }
            ].map((item, i) => (
              <div key={i} className="p-8 rounded-3xl bg-zinc-950 border border-zinc-800 hover:border-orange-500/50 transition-colors group">
                <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange-500/10 transition-colors">
                  <Zap className="w-6 h-6 text-zinc-500 group-hover:text-orange-500 transition-colors" />
                </div>
                <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-5xl font-bold tracking-tight mb-6">Built for the <br /> modern communicator.</h2>
              <p className="text-xl text-zinc-400">Everything you need to go from stuttering to storytelling.</p>
            </div>
            <Link to="/auth" className="text-orange-500 font-bold flex items-center gap-2 hover:gap-4 transition-all">
              Explore All Features <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Mic />, title: "AI Analysis", desc: "Instant feedback on pronunciation and grammar." },
              { icon: <Zap />, title: "Live Coaching", desc: "Real-time suggestions as you speak." },
              { icon: <BarChart3 />, title: "Deep Reports", desc: "Track your progress with data-driven insights." },
              { icon: <Trophy />, title: "Leaderboards", desc: "Compete with friends and stay motivated." }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2rem] bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/50 transition-all">
                <div className="text-orange-500 mb-6">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto bg-orange-500 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.2),transparent)]"></div>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 relative z-10">Ready to find your voice?</h2>
          <p className="text-xl text-orange-100 mb-12 max-w-2xl mx-auto relative z-10">Join thousands of students mastering the art of communication today.</p>
          <Link to="/auth" className="px-10 py-5 bg-white text-orange-500 rounded-2xl font-bold text-xl hover:scale-105 transition-transform shadow-2xl relative z-10 inline-block">
            Get Started for Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Mic className="text-orange-500 w-6 h-6" />
            <span className="text-lg font-bold">Smart Speak</span>
          </div>
          <div className="flex gap-8 text-sm text-zinc-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-sm text-zinc-600">© 2026 Smart Speak AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
