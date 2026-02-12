import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { LayoutDashboard, Menu, Activity, Briefcase, Target, X } from 'lucide-react';

// COLE AQUI AS SUAS CHAVES DO FIREBASE
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "Coordenacaoclientes.firebaseapp.com",
  projectId: "coordenacaoclientes-ed412",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "275667294292",
  appId: "coordenacaoclientes-ed412"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'cx-vision-v3';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    signInAnonymously(auth).catch(err => console.error("Erro auth:", err));
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <div className="w-64 bg-slate-900 text-white p-6">
        <h1 className="font-black italic mb-10">CX VISION</h1>
        <nav className="space-y-4">
          <button onClick={() => setActiveTab('dashboard')} className="block w-full text-left font-bold">Dashboard</button>
          <button onClick={() => setActiveTab('projects')} className="block w-full text-left font-bold">Projetos</button>
        </nav>
      </div>
      <main className="flex-1 p-10">
        <h2 className="text-3xl font-black uppercase mb-10 italic">{activeTab}</h2>
        {activeTab === 'dashboard' ? (
          <div className="bg-blue-600 p-10 rounded-[40px] text-white w-fit">
            <Target size={40} />
            <div className="text-5xl font-black mt-4">78.5%</div>
            <div className="text-xs font-bold uppercase opacity-60 tracking-widest">NPS Geral</div>
          </div>
        ) : (
          <div className="grid gap-4">
            {projects.map(p => (
              <div key={p.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 className="font-bold uppercase text-sm">{p.titulo}</h4>
                <p className="text-slate-500 text-xs">{p.descricao}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}