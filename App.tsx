
import React, { useState, useEffect } from 'react';
import { User, UserRole, YoutuberInfo, UserLearningFact, ChatMessage, AppState } from './types';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import YoutuberDashboard from './components/YoutuberDashboard';
import ChatInterface from './components/ChatInterface';
import { LayoutDashboard, MessageSquare, ShieldCheck, LogOut } from 'lucide-react';

const INITIAL_STATE: AppState = {
  currentUser: null,
  users: [
    { id: 'admin-id', username: '비단카', role: UserRole.ADMIN, createdAt: new Date().toISOString() }
  ],
  youtubers: [],
  learningFacts: [],
  selectedYoutuberId: null,
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('youtuber_ai_state_v2');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'admin'>('dashboard');

  useEffect(() => {
    localStorage.setItem('youtuber_ai_state_v2', JSON.stringify(state));
  }, [state]);

  const handleLogin = (username: string, password?: string): string | null => {
    // 1. 관리자 체크
    if (username === '비단카') {
      if (password === 'rudtnr7984.') {
        const adminUser = state.users.find(u => u.username === '비단카');
        setState(prev => ({ ...prev, currentUser: adminUser || INITIAL_STATE.users[0] }));
        return null;
      }
      return '관리자 비밀번호가 틀립니다.';
    }

    // 2. 일반 사용자 체크
    const user = state.users.find(u => u.username === username);
    if (!user) {
      return '등록되지 않은 사용자입니다. 회원가입을 먼저 해주세요.';
    }

    setState(prev => ({ ...prev, currentUser: user }));
    return null;
  };

  const handleSignup = (username: string): string | null => {
    if (username === '비단카') {
      return '해당 닉네임은 예약되어 있습니다.';
    }

    const exists = state.users.find(u => u.username === username);
    if (exists) {
      return '이미 존재하는 닉네임입니다.';
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      role: UserRole.USER,
      createdAt: new Date().toISOString()
    };

    setState(prev => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUser: newUser
    }));
    return null;
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    setActiveTab('dashboard');
  };

  const addYoutuber = (info: YoutuberInfo) => {
    setState(prev => ({
      ...prev,
      youtubers: [...prev.youtubers, info],
      selectedYoutuberId: info.id
    }));
  };

  const deleteYoutuber = (id: string) => {
    setState(prev => ({
      ...prev,
      youtubers: prev.youtubers.filter(y => y.id !== id),
      selectedYoutuberId: prev.selectedYoutuberId === id ? null : prev.selectedYoutuberId,
      learningFacts: prev.learningFacts.filter(f => f.youtuberId !== id)
    }));
  };

  const updateChatHistory = (youtuberId: string, message: ChatMessage) => {
    setState(prev => ({
      ...prev,
      youtubers: prev.youtubers.map(y => 
        y.id === youtuberId 
          ? { ...y, chatHistory: [...(y.chatHistory || []), message] } 
          : y
      )
    }));
  };

  const addLearningFact = (youtuberId: string, fact: string) => {
    const newFact: UserLearningFact = {
      id: Math.random().toString(36).substr(2, 9),
      youtuberId,
      fact,
      source: 'USER',
      timestamp: new Date().toISOString()
    };
    setState(prev => ({ ...prev, learningFacts: [...prev.learningFacts, newFact] }));
  };

  const removeLearningFact = (id: string) => {
    setState(prev => ({
      ...prev,
      learningFacts: prev.learningFacts.filter(f => f.id !== id)
    }));
  };

  const kickUser = (userId: string) => {
    if (userId === state.currentUser?.id) return;
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  if (!state.currentUser) {
    return <Login onLogin={handleLogin} onSignup={handleSignup} />;
  }

  const isAdmin = state.currentUser.role === UserRole.ADMIN;
  const currentYoutuber = state.youtubers.find(y => y.id === state.selectedYoutuberId);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-red-600 p-2 rounded-lg">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 hidden md:block">YouTuber AI Analyst</h1>
        </div>

        <nav className="flex items-center gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-red-50 text-red-600' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">대시보드</span>
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            disabled={!state.selectedYoutuberId}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === 'chat' ? 'bg-red-50 text-red-600' : 'text-slate-600 hover:bg-slate-100'} ${!state.selectedYoutuberId ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">분석 대화</span>
          </button>
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === 'admin' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">관리자</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col items-end mr-2">
            <span className="text-xs text-slate-400">접속 중</span>
            <span className="text-sm font-semibold text-slate-700">{state.currentUser.username}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        <div className="h-full container mx-auto px-4 py-6 max-w-6xl overflow-y-auto custom-scrollbar">
          {activeTab === 'dashboard' && (
            <YoutuberDashboard 
              youtubers={state.youtubers} 
              onAdd={addYoutuber} 
              onDelete={deleteYoutuber}
              selectedId={state.selectedYoutuberId}
              onSelect={(id) => setState(prev => ({ ...prev, selectedYoutuberId: id }))}
              learningFacts={state.learningFacts}
              onAddFact={addLearningFact}
              onRemoveFact={removeLearningFact}
            />
          )}
          {activeTab === 'chat' && currentYoutuber && (
            <ChatInterface 
              youtuber={currentYoutuber}
              learningFacts={state.learningFacts}
              onAddMessage={updateChatHistory}
            />
          )}
          {activeTab === 'admin' && isAdmin && (
            <AdminPanel 
              users={state.users} 
              onKick={kickUser} 
            />
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-3 text-center text-xs text-slate-400">
        © 2024 YouTuber AI Analysis Assistant | "비단카" 개발자 모드 활성화됨
      </footer>
    </div>
  );
};

export default App;
