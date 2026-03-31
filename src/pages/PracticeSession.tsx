import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Loader2, BarChart3, ArrowLeft, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { analyzeSpeech, SpeechAnalysis } from '../lib/gemini';
import { trackEvent, AnalyticsEvents } from '../lib/analytics';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export default function PracticeSession() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<SpeechAnalysis | null>(null);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError("Your browser does not support Speech Recognition. Please try Chrome or Edge.");
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      console.log("Speech recognition started");
      setError(null);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        setError("Microphone access denied. Please enable it in your browser settings.");
      } else {
        setError(`Error: ${event.error}`);
      }
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    recognitionRef.current.onend = () => {
      console.log("Speech recognition ended");
      // Don't automatically set isRecording to false here if we want continuous,
      // but if it ends unexpectedly, we should know.
    };

    recognitionRef.current.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
    };

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = () => {
    setError(null);
    trackEvent(AnalyticsEvents.PRACTICE_STARTED);
    try {
      recognitionRef.current?.start();
      setIsRecording(true);
      setTranscript('');
      setAnalysis(null);
      setTimer(0);
      
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } catch (e) {
      console.error("Failed to start recognition", e);
      setError("Failed to start microphone. Please refresh and try again.");
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    try {
      recognitionRef.current?.stop();
    } catch (e) {}
    clearInterval(timerRef.current);

    if (transcript.trim().length < 10) {
      alert("Please speak a bit more for analysis!");
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeSpeech(transcript);
      setAnalysis(result);
      trackEvent(AnalyticsEvents.PRACTICE_COMPLETED, { score: result.score });
      
      // Save to Firestore
      await addDoc(collection(db, 'sessions'), {
        userId: auth.currentUser?.uid,
        transcript,
        ...result,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'sessions');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const radarData = analysis ? [
    { subject: 'Fluency', A: analysis.fluency, fullMark: 100 },
    { subject: 'Grammar', A: analysis.grammar, fullMark: 100 },
    { subject: 'Vocabulary', A: analysis.vocabulary, fullMark: 100 },
    { subject: 'Pronunciation', A: analysis.pronunciation, fullMark: 100 },
  ] : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 rounded-full border border-zinc-800">
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-zinc-700'}`}></div>
            <span className="text-sm font-mono font-bold tracking-widest">{formatTime(timer)}</span>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Recording Area */}
          <div className="space-y-8">
            <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(249,115,22,0.05),transparent)] pointer-events-none"></div>
              
              <h2 className="text-2xl font-bold mb-8">
                {isRecording ? "Listening to you..." : analysis ? "Session Complete" : "Ready to speak?"}
              </h2>

              <div className="flex justify-center mb-10">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isAnalyzing}
                  className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all relative z-10 ${
                    isRecording 
                      ? 'bg-red-500 shadow-red-500/20' 
                      : 'bg-orange-500 shadow-orange-500/20'
                  } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-12 h-12 text-white animate-spin" />
                  ) : isRecording ? (
                    <Square className="w-12 h-12 text-white fill-current" />
                  ) : (
                    <Mic className="w-12 h-12 text-white" />
                  )}
                </motion.button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-2xl text-red-500 text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="min-h-[120px] bg-zinc-950/50 rounded-2xl p-6 border border-zinc-800/50 text-left">
                <p className={`text-lg leading-relaxed ${transcript ? 'text-zinc-200' : 'text-zinc-600 italic'}`}>
                  {transcript || "Your speech will appear here in real-time..."}
                </p>
              </div>

              {!isRecording && !isAnalyzing && !analysis && (
                <p className="mt-6 text-sm text-zinc-500">
                  Click the microphone to start recording your speech.
                </p>
              )}
            </div>

            {analysis && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Sparkles className="text-orange-500 w-6 h-6" />
                  <h3 className="text-xl font-bold">AI Feedback</h3>
                </div>
                <p className="text-zinc-400 leading-relaxed mb-8 italic">
                  "{analysis.feedback}"
                </p>
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Suggestions for Improvement</h4>
                  {analysis.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-zinc-300">{s}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Analysis Area */}
          <AnimatePresence>
            {analysis ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-bold">Performance Metrics</h3>
                    <div className="text-right">
                      <p className="text-4xl font-bold text-orange-500">{analysis.score}%</p>
                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Overall Score</p>
                    </div>
                  </div>

                  <div className="h-80 w-full mb-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#27272a" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar
                          name="Performance"
                          dataKey="A"
                          stroke="#f97316"
                          fill="#f97316"
                          fillOpacity={0.4}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Fluency', val: analysis.fluency },
                      { label: 'Grammar', val: analysis.grammar },
                      { label: 'Vocabulary', val: analysis.vocabulary },
                      { label: 'Pronunciation', val: analysis.pronunciation },
                    ].map((m, i) => (
                      <div key={i} className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-1">{m.label}</p>
                        <p className="text-xl font-bold">{m.val}%</p>
                        <div className="w-full h-1.5 bg-zinc-900 rounded-full mt-2 overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: `${m.val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => { setAnalysis(null); setTranscript(''); setTimer(0); }}
                  className="w-full py-5 bg-zinc-900 border border-zinc-800 rounded-[2rem] font-bold flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all"
                >
                  <RefreshCw className="w-5 h-5" />
                  Practice Again
                </button>
              </motion.div>
            ) : isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-zinc-900/30 border border-dashed border-zinc-800 rounded-[2.5rem]">
                <Loader2 className="w-16 h-16 text-orange-500 animate-spin mb-6" />
                <h3 className="text-2xl font-bold mb-2">Analyzing your speech...</h3>
                <p className="text-zinc-500 max-w-xs">Our AI is evaluating your fluency, pronunciation, and grammar. Just a moment!</p>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-zinc-900/30 border border-dashed border-zinc-800 rounded-[2.5rem]">
                <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-6">
                  <BarChart3 className="w-10 h-10 text-zinc-700" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-zinc-400">Analysis Pending</h3>
                <p className="text-zinc-600 max-w-xs">Start speaking to see your performance metrics and AI feedback here.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
