import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mic, BarChart3, Trophy, History, Settings, LogOut, Play, TrendingUp, Star, Clock, Sparkles } from 'lucide-react';
import { auth, db, logout } from '../lib/firebase';
import { trackEvent, AnalyticsEvents } from '../lib/analytics';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [sessions, setSessions] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalSessions: 0, avgScore: 0, streak: 0 });

  useEffect(() => {
    trackEvent(AnalyticsEvents.LEADERBOARD_VIEWED);
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'sessions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setSessions(sessionData);
      
      if (sessionData.length > 0) {
        const total = sessionData.reduce((acc, s) => acc + (s.score || 0), 0);
        setStats({
          totalSessions: sessionData.length,
          avgScore: Math.round(total / sessionData.length),
          streak: 5 // Mock streak
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                { label: 'Total Sessions', value: stats.totalSessions, icon: <History />, color: 'text-blue-500' },
                { label: 'Avg. Fluency Score', value: `${stats.avgScore}%`, icon: <Star />, color: 'text-orange-500' },
                { label: 'Current Streak', value: `${stats.streak} Days`, icon: <TrendingUp />, color: 'text-green-500' },
              ].map((stat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-zinc-900 border border-zinc-800 p-6 rounded-[2rem]"
                >
                  <div className={`w-10 h-10 rounded-xl bg-zinc-950 flex items-center justify-center mb-4 ${stat.color}`}>
                    {stat.icon}
                  </div>
                  <p className="text-zinc-500 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-10">
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem]">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold">Progress Overview</h2>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-500 text-xs font-bold">Fluency</span>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sessions.slice().reverse()}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis dataKey="createdAt" hide />
                        <YAxis stroke="#52525b" fontSize={12} axisLine={false} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                          itemStyle={{ color: '#f97316' }}
                        />
                        <Area type="monotone" dataKey="score" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] overflow-hidden">
                  <div className="p-8 border-b border-zinc-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Recent Sessions</h2>
                    <button onClick={() => setActiveTab('History')} className="text-sm text-zinc-500 hover:text-white transition-colors">View All</button>
                  </div>
                  <div className="divide-y divide-zinc-800">
                    {sessions.slice(0, 5).length > 0 ? sessions.slice(0, 5).map((session, i) => (
                      <div key={i} className="p-6 flex items-center justify-between hover:bg-zinc-800/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center text-orange-500">
                            <Clock className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold mb-0.5">Practice Session</p>
                            <p className="text-xs text-zinc-500">{new Date(session.createdAt?.seconds * 1000).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-orange-500">{session.score}%</p>
                        </div>
                      </div>
                    )) : (
                      <div className="p-12 text-center text-zinc-500">No sessions yet.</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem]">
                  <div className="flex items-center gap-2 mb-8">
                    <Trophy className="text-orange-500 w-6 h-6" />
                    <h2 className="text-xl font-bold">Top Performers</h2>
                  </div>
                  <div className="space-y-6">
                    {[
                      { name: 'Alex Rivera', score: 98, rank: 1 },
                      { name: 'Sarah Chen', score: 95, rank: 2 },
                      { name: 'Michael K.', score: 92, rank: 3 },
                    ].map((user, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                            {user.rank}
                          </div>
                          <p className="text-sm font-medium">{user.name}</p>
                        </div>
                        <span className="text-sm font-bold text-orange-500">{user.score}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setActiveTab('Leaderboard')} className="w-full mt-8 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-colors">
                    View Full Leaderboard
                  </button>
                </div>

                <div className="bg-orange-500 p-8 rounded-[2.5rem] text-white relative overflow-hidden group">
                  <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-white/10 group-hover:rotate-12 transition-transform" />
                  <h3 className="text-lg font-bold mb-2">Tip of the Day</h3>
                  <p className="text-sm leading-relaxed opacity-90">
                    Try to record yourself and listen back. It helps you identify subtle pronunciation errors.
                  </p>
                </div>
              </div>
            </div>
          </>
        );
      case 'History':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-zinc-800">
              <h2 className="text-xl font-bold">Full Practice History</h2>
            </div>
            <div className="divide-y divide-zinc-800">
              {sessions.map((session, i) => (
                <div key={i} className="p-6 flex items-center justify-between hover:bg-zinc-800/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center text-orange-500">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold mb-0.5">Session on {new Date(session.createdAt?.seconds * 1000).toLocaleDateString()}</p>
                      <p className="text-sm text-zinc-500 line-clamp-1 max-w-md">{session.transcript}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-orange-500">{session.score}%</p>
                    <p className="text-xs text-zinc-500 uppercase font-bold">Score</p>
                  </div>
                </div>
              ))}
              {sessions.length === 0 && <div className="p-12 text-center text-zinc-500">No sessions found.</div>}
            </div>
          </div>
        );
      case 'Leaderboard':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8">
            <div className="flex items-center gap-3 mb-8">
              <Trophy className="text-orange-500 w-8 h-8" />
              <h2 className="text-2xl font-bold">Global Leaderboard</h2>
            </div>
            <div className="space-y-4">
              {[
                { name: 'Alex Rivera', score: 980, rank: 1, avatar: 'AR' },
                { name: 'Sarah Chen', score: 950, rank: 2, avatar: 'SC' },
                { name: 'Michael K.', score: 920, rank: 3, avatar: 'MK' },
                { name: 'Elena G.', score: 890, rank: 4, avatar: 'EG' },
                { name: 'David L.', score: 870, rank: 5, avatar: 'DL' },
                { name: 'You', score: stats.avgScore * 10, rank: 12, avatar: 'ME', highlight: true },
              ].map((user, i) => (
                <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border ${user.highlight ? 'bg-orange-500/10 border-orange-500/50' : 'bg-zinc-950 border-zinc-800'}`}>
                  <div className="flex items-center gap-4">
                    <span className={`w-6 text-center font-bold ${i < 3 ? 'text-orange-500' : 'text-zinc-500'}`}>{user.rank}</span>
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold">
                      {user.avatar}
                    </div>
                    <p className="font-bold">{user.name}</p>
                  </div>
                  <span className="font-bold text-orange-500">{user.score} XP</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'Settings':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 max-w-2xl">
            <h2 className="text-2xl font-bold mb-8">Account Settings</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm text-zinc-500 font-bold uppercase tracking-widest">Display Name</label>
                <input type="text" defaultValue={auth.currentUser?.displayName || ''} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 focus:outline-none focus:border-orange-500 transition-colors" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-500 font-bold uppercase tracking-widest">Email Address</label>
                <input type="email" value={auth.currentUser?.email || ''} readOnly className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 opacity-50 cursor-not-allowed" />
              </div>
              <div className="pt-6 border-t border-zinc-800">
                <button className="px-6 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-all">Save Changes</button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Sidebar */}
      <aside className="w-72 border-r border-zinc-900 flex flex-col p-6 fixed h-full">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
            <Mic className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Smart Speak</span>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { icon: <BarChart3 />, label: 'Overview' },
            { icon: <History />, label: 'History' },
            { icon: <Trophy />, label: 'Leaderboard' },
            { icon: <Settings />, label: 'Settings' },
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => setActiveTab(item.label)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${activeTab === item.label ? 'bg-orange-500/10 text-orange-500' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}`}
            >
              <span className="w-5 h-5">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-zinc-500 hover:bg-red-500/10 hover:text-red-500 transition-all mt-auto">
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-10">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">
              {activeTab === 'Overview' ? `Welcome back, ${auth.currentUser?.displayName?.split(' ')[0]}!` : activeTab}
            </h1>
            <p className="text-zinc-500">
              {activeTab === 'Overview' ? 'Ready to level up your speaking skills today?' : `Manage your ${activeTab.toLowerCase()} here.`}
            </p>
          </div>
          <Link to="/practice" className="px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20">
            <Play className="w-5 h-5 fill-current" />
            New Practice Session
          </Link>
        </header>

        {renderContent()}
      </main>
    </div>
  );
}
