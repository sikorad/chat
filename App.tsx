
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, updateProfile } from 'firebase/auth';
import { ref, onValue, set, update } from 'firebase/database';
import { auth, db, isFirebaseConfigured } from './firebase';
import ParticlesBackground from './components/ParticlesBackground';
import LoginForm from './components/LoginForm';
import ChatRoom from './components/ChatRoom';
import AccountInfo from './components/AccountInfo';
import { motion, AnimatePresence } from 'framer-motion';

type Tab = 'chat' | 'auth';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('chat');

  useEffect(() => {
    if (isFirebaseConfigured && auth && db) {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          // Початкова перевірка за поштою для "Супер-адміна"
          const isSuperAdmin = currentUser.email === 'admin@zenchat.io';
          
          // Реєструємо або оновлюємо дані користувача в базі
          const userRef = ref(db, `users/${currentUser.uid}`);
          
          // Підписуємось на статус адміна в базі
          onValue(userRef, (snapshot) => {
            const userData = snapshot.val();
            if (userData) {
              setUser({ ...currentUser, ...userData });
              setIsAdmin(userData.isAdmin || isSuperAdmin);
            } else {
              // Якщо користувача ще немає в базі, створюємо запис
              const newUser = {
                uid: currentUser.uid,
                email: currentUser.email,
                displayName: currentUser.displayName || currentUser.email?.split('@')[0],
                isAdmin: isSuperAdmin
              };
              set(userRef, newUser);
              setUser({ ...currentUser, ...newUser });
              setIsAdmin(isSuperAdmin);
            }
          });

          setActiveTab('chat');
        } else {
          setUser(null);
          setIsAdmin(false);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Демо-режим
      const savedUser = localStorage.getItem('zenchat_demo_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setIsAdmin(parsed.isAdmin || parsed.email === 'admin@zenchat.io' || parsed.displayName?.toLowerCase().includes('admin'));
        setActiveTab('chat');
      }
      setLoading(false);
    }
  }, []);

  const handleUpdateName = async (newName: string) => {
    if (isFirebaseConfigured && auth.currentUser && db) {
      try {
        await updateProfile(auth.currentUser, { displayName: newName });
        await update(ref(db, `users/${auth.currentUser.uid}`), { displayName: newName });
        setUser({ ...user, displayName: newName });
        alert("Ім'я оновлено!");
      } catch (e) { alert("Помилка оновлення імені"); }
    } else {
      const updatedUser = { ...user, displayName: newName };
      setUser(updatedUser);
      localStorage.setItem('zenchat_demo_user', JSON.stringify(updatedUser));
    }
  };

  const handleLogout = () => {
    if (isFirebaseConfigured && auth) {
      auth.signOut();
    } else {
      localStorage.removeItem('zenchat_demo_user');
      setUser(null);
      setIsAdmin(false);
      setActiveTab('auth');
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#0f172a] text-white">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-500/20 rounded-full"></div>
            <div className="absolute top-0 w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="font-fancy text-3xl animate-pulse text-indigo-200">ZenChat</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start overflow-hidden bg-[#0a0f1d] pt-6 px-4">
      <ParticlesBackground />

      <nav className="relative z-50 flex bg-white/5 backdrop-blur-2xl p-1.5 rounded-2xl border border-white/10 mb-8 w-full max-w-[420px] shadow-2xl">
        <button
          onClick={() => setActiveTab('chat')}
          className={`relative flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all rounded-xl ${activeTab === 'chat' ? 'text-white' : 'text-white/30 hover:text-white/60'}`}
        >
          {activeTab === 'chat' && <motion.div layoutId="activeTab" className="absolute inset-0 bg-indigo-600 rounded-xl -z-10 shadow-lg shadow-indigo-600/30" />}
          Бесіда
        </button>
        <button
          onClick={() => setActiveTab('auth')}
          className={`relative flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all rounded-xl ${activeTab === 'auth' ? 'text-white' : 'text-white/30 hover:text-white/60'}`}
        >
          {activeTab === 'auth' && <motion.div layoutId="activeTab" className="absolute inset-0 bg-indigo-600 rounded-xl -z-10 shadow-lg shadow-indigo-600/30" />}
          {user ? (isAdmin ? 'Адмін-панель' : 'Профіль') : 'Вхід'}
        </button>
      </nav>

      <div className="w-full max-w-6xl z-10 flex-1 flex flex-col justify-start overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'chat' ? (
            <motion.div
              key="chat-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="w-full"
            >
              <ChatRoom user={user} isAdmin={isAdmin} onSwitchToAuth={() => setActiveTab('auth')} />
            </motion.div>
          ) : (
            <motion.div
              key="auth-tab"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center py-4"
            >
              {user ? (
                <div className="w-full max-w-2xl">
                   <AccountInfo 
                    user={user} 
                    isAdmin={isAdmin} 
                    onUpdateName={handleUpdateName} 
                    onLogout={handleLogout} 
                   />
                </div>
              ) : (
                <LoginForm />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="mt-auto py-6 text-white/10 text-[9px] uppercase tracking-[0.3em] pointer-events-none text-center">
        ZenChat &bull; Спільнота {isAdmin ? 'під наглядом' : 'вільних сердець'}
      </footer>
    </div>
  );
};

export default App;
