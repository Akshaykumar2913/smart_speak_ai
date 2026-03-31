import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Shield, Users, BarChart3, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const [sessions, setSessions] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // In a real app, we'd check if user is admin
    const q = query(collection(db, 'sessions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-10">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-zinc-900 rounded-xl">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <Shield className="text-orange-500 w-8 h-8" />
              <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem]">
            <Users className="text-blue-500 w-8 h-8 mb-4" />
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mb-1">Total Users</p>
            <p className="text-4xl font-bold">1,248</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem]">
            <BarChart3 className="text-orange-500 w-8 h-8 mb-4" />
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mb-1">Total Sessions</p>
            <p className="text-4xl font-bold">{sessions.length}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem]">
            <Shield className="text-green-500 w-8 h-8 mb-4" />
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mb-1">System Status</p>
            <p className="text-4xl font-bold text-green-500">Healthy</p>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] overflow-hidden">
          <div className="p-8 border-b border-zinc-800">
            <h2 className="text-xl font-bold">Global Activity Feed</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-950/50 text-zinc-500 text-xs font-bold uppercase tracking-widest">
                  <th className="px-8 py-4">User ID</th>
                  <th className="px-8 py-4">Score</th>
                  <th className="px-8 py-4">Fluency</th>
                  <th className="px-8 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {sessions.map((session, i) => (
                  <tr key={i} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-8 py-4 font-mono text-xs text-zinc-400">{session.userId?.slice(0, 8)}...</td>
                    <td className="px-8 py-4 font-bold text-orange-500">{session.score}%</td>
                    <td className="px-8 py-4">{session.fluency}%</td>
                    <td className="px-8 py-4 text-zinc-500 text-sm">
                      {new Date(session.createdAt?.seconds * 1000).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
