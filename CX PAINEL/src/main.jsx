import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot } from 'firebase/firestore';
import { LayoutDashboard, Activity, Briefcase, Target } from 'lucide-react';

/**
 * CONFIGURAÇÃO DO FIREBASE
 * Dados validados e ativos para o projeto Coordenacao Clientes.
 */
const firebaseConfig = {
  apiKey: "AIzaSyAycZuJx3PmQOlKg29OrySkwa-k6ySKyNw",
  authDomain: "coordenacaoclientes-ed412.firebaseapp.com",
  projectId: "coordenacaoclientes-ed412",
  storageBucket: "coordenacaoclientes-ed412.appspot.com",
  messagingSenderId: "275667294292",
  appId: "1:275667294292:web:4e579aa00a1ebdf313b5c1"
};

// Inicialização estável do Firebase (Singleton)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'cx-vision-v3';

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Inicialização da Autenticação
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Erro Auth:", err);
        setError("Erro de ligação: Verifique a sua API Key.");
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Escuta em tempo real da coleção 'projects' dentro do path seguro
    const projectsRef = collection(db, 'artifacts', appId, 'public', 'data', 'projects');
    const unsub = onSnapshot(projectsRef, (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error("Erro Firestore:", err);
      setError("Erro ao carregar dados. Verifique as regras do Firestore.");
    });

    return () => unsub();
  }, [user]);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Lateral */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-8 flex items-center gap-3">
          <Activity className="text-blue-500" size={24} />
          <h1 className="font-black italic text-xl tracking-tighter">CX VISION</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`w-full flex items-center gap-3 font-bold p-4 rounded-2xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 shadow-lg' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('projects')} 
            className={`w-full flex items-center gap-3 font-bold p-4 rounded-2xl transition-all ${activeTab === 'projects' ? 'bg-blue-600 shadow-lg' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <Briefcase size={18} /> Projetos
          </button>
        </nav>

        <div className="p-6">
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
            <p className="text-[10px] uppercase font-black text-slate-500 mb-1">Status do Sistema</p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${user ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></div>
              <span className="text-[10px] font-bold">{user ? 'ONLINE' : 'LIGANDO...'}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Área de Conteúdo */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-slate-800">
            {activeTab === 'dashboard' ? 'Painel de Controlo' : 'Gestão de Projetos'}
          </h2>
          {error && <div className="bg-red-100 text-red-600 px-4 py-2 rounded-full text-xs font-bold">{error}</div>}
        </header>

        {activeTab === 'dashboard' ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="bg-blue-600 p-12 rounded-[48px] text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <Target size={120} />
              </div>
              <Target size={40} className="mb-6 opacity-80" />
              <div className="text-8xl font-black tracking-tighter mb-2">78.5%</div>
              <p className="text-xs font-bold uppercase opacity-60 tracking-[0.2em]">NPS Consolidado</p>
            </div>

            <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm flex flex-col justify-center">
              <Activity size={32} className="text-blue-600 mb-4" />
              <div className="text-4xl font-black text-slate-800">{projects.length}</div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Projetos Ativos</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.length > 0 ? (
              projects.map(p => (
                <div key={p.id} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-200 hover:shadow-xl transition-all hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Acompanhamento</span>
                  </div>
                  <h4 className="font-black uppercase text-sm mb-2 text-slate-800 tracking-tight">{p.titulo || 'Sem Título'}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{p.descricao || 'Nenhuma descrição disponível.'}</p>
                </div>
              ))
            ) : (
              <div className="col-span-full py-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-[48px] text-slate-400">
                <Activity size={48} className="mb-4 opacity-20" />
                <p className="font-black uppercase text-[10px] tracking-widest text-center">
                  {user ? "À espera de dados do Firestore..." : "A estabelecer ligação segura..."}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// Inicialização segura do Root
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<React.StrictMode><App /></React.StrictMode>);
}
