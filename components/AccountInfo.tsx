
import React, { useState, useEffect } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { db, isFirebaseConfigured } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

interface AccountInfoProps {
  user: any;
  isAdmin: boolean;
  onUpdateName: (newName: string) => void;
  onLogout: () => void;
}

const AccountInfo: React.FC<AccountInfoProps> = ({ user, isAdmin, onUpdateName, onLogout }) => {
  const [newName, setNewName] = useState(user.displayName || '');
  const [isEditing, setIsEditing] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Завантаження всіх користувачів для адміна
  useEffect(() => {
    if (isAdmin && isFirebaseConfigured && db) {
      const usersRef = ref(db, 'users');
      return onValue(usersRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const list = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          }));
          setAllUsers(list);
        }
      });
    }
  }, [isAdmin]);

  const handleUpdate = () => {
    if (newName.trim()) {
      onUpdateName(newName.trim());
      setIsEditing(false);
    }
  };

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    if (!isFirebaseConfigured || !db) return;
    try {
      await update(ref(db, `users/${userId}`), { isAdmin: !currentStatus });
    } catch (e) {
      alert("Не вдалося змінити статус");
    }
  };

  const shareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Посилання на чат скопійовано!');
  };

  const filteredUsers = allUsers.filter(u => 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 w-full max-w-2xl">
      {/* Картка профілю */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] shadow-2xl text-white">
        <div className="flex items-center gap-6 mb-6">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold font-fancy shadow-lg ${isAdmin ? 'bg-indigo-600' : 'bg-slate-700'}`}>
            {user.displayName?.[0] || user.email?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            {isEditing ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full transition-all"
                  placeholder="Введіть ім'я"
                  autoFocus
                />
                <button 
                  onClick={handleUpdate}
                  className="text-xs bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition-all font-bold"
                >
                  ОК
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold truncate">
                    {user.displayName || 'Користувач'}
                  </h3>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 opacity-30 hover:opacity-100 hover:bg-white/10 rounded-lg transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                      <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm opacity-40 font-medium">{user.email}</p>
                {isAdmin && <span className="inline-block mt-2 text-[9px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30 uppercase font-bold tracking-tighter">Адміністратор системи</span>}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={shareLink}
            className="flex items-center justify-center gap-2 text-xs font-bold py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M13 4.5a2.5 2.5 0 11.702 1.737L6.97 9.604a2.518 2.518 0 010 .792l6.733 3.367a2.5 2.5 0 11-.671 1.341l-6.733-3.367a2.5 2.5 0 110-3.475l6.733-3.367A2.5 2.5 0 0113 4.5z" />
            </svg>
            Поділитися
          </button>
          <button
            onClick={onLogout}
            className="flex items-center justify-center gap-2 text-xs font-bold py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
              <path fillRule="evenodd" d="M19 10a.75.75 0 00-.75-.75H8.704l1.048-.943a.75.75 0 10-1.004-1.114l-2.5 2.25a.75.75 0 000 1.114l2.5 2.25a.75.75 0 101.004-1.114l-1.048-.943h9.546A.75.75 0 0019 10z" clipRule="evenodd" />
            </svg>
            Вийти
          </button>
        </div>
      </div>

      {/* Панель керування користувачами (тільки для адміна) */}
      <AnimatePresence>
        {isAdmin && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/60 backdrop-blur-3xl border border-white/10 p-6 rounded-[2.5rem] shadow-2xl text-white overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold">Керування правами</h3>
                <p className="text-xs text-white/40">Призначайте нових адміністраторів системи</p>
              </div>
              <div className="relative w-full sm:w-auto">
                <input 
                  type="text"
                  placeholder="Пошук за поштою..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              {filteredUsers.length > 0 ? filteredUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${u.isAdmin ? 'bg-indigo-600/50 text-indigo-200' : 'bg-slate-700/50 text-slate-300'}`}>
                      {u.displayName?.[0] || u.email?.[0]?.toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate">{u.displayName}</p>
                      <p className="text-[10px] text-white/30 truncate">{u.email}</p>
                    </div>
                  </div>
                  
                  {u.email !== 'admin@zenchat.io' && u.uid !== user.uid ? (
                    <button
                      onClick={() => toggleAdmin(u.id, u.isAdmin)}
                      className={`ml-4 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all ${
                        u.isAdmin 
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                          : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30'
                      }`}
                    >
                      {u.isAdmin ? 'Зняти права' : 'Зробити адміном'}
                    </button>
                  ) : (
                    <span className="text-[9px] text-white/20 italic px-2">Захищено</span>
                  )}
                </div>
              )) : (
                <div className="text-center py-10 text-white/20 italic text-sm">Користувачів не знайдено</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccountInfo;
