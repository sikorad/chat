
import React, { useState, useEffect, useRef } from 'react';
import { ref, push, onValue, query, limitToLast, remove } from 'firebase/database';
import { db, isFirebaseConfigured } from '../firebase';
import { Message } from '../types';
import MessageItem from './MessageItem';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatRoomProps {
  user: any;
  isAdmin: boolean;
  onSwitchToAuth: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ user, isAdmin, onSwitchToAuth }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const [lastSentTime, setLastSentTime] = useState<number>(0);
  const [lastMessageText, setLastMessageText] = useState<string>('');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const messagesRef = query(ref(db, 'messages'), limitToLast(100));
      return onValue(messagesRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const messageList = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          })) as Message[];
          setMessages(messageList.sort((a, b) => a.timestamp - b.timestamp));
        } else {
          setMessages([]);
        }
      });
    } else {
      const saved = localStorage.getItem('zenchat_demo_messages');
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([{
          id: 'welcome-bot',
          uid: 'bot',
          name: 'ZenBot',
          email: 'bot@zenchat.io',
          text: 'Вітаємо у ZenChat! Почніть спілкування прямо зараз. ✨',
          timestamp: Date.now()
        }]);
      }
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      localStorage.setItem('zenchat_demo_messages', JSON.stringify(messages));
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (errorStatus) {
      const timer = setTimeout(() => setErrorStatus(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [errorStatus]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const trimmedText = inputText.trim();
    if (!trimmedText || isSending) return;

    if (trimmedText === lastMessageText) {
      setErrorStatus("Не надсилайте однакове повідомлення двічі");
      return;
    }

    const now = Date.now();
    const timeDiff = (now - lastSentTime) / 1000;
    if (timeDiff < 5) {
      setErrorStatus(`Зачекайте ${Math.ceil(5 - timeDiff)} сек.`);
      return;
    }

    setIsSending(true);
    const newMessageContent = {
      uid: user.uid,
      name: user.displayName || user.email.split('@')[0],
      email: user.email,
      text: trimmedText,
      timestamp: now,
    };

    try {
      if (isFirebaseConfigured && db) {
        await push(ref(db, 'messages'), newMessageContent);
      } else {
        const mockMsg: Message = { id: now.toString(), ...newMessageContent };
        setMessages(prev => [...prev, mockMsg]);
      }
      setLastSentTime(now);
      setLastMessageText(trimmedText);
      setInputText('');
    } catch (error) {
      setErrorStatus("Помилка з'єднання");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    // Тільки адміністратор може видаляти
    if (!isAdmin) {
      alert("Тільки адміністратор може видаляти повідомлення!");
      return;
    }

    if (isFirebaseConfigured && db) {
      try {
        await remove(ref(db, `messages/${id}`));
      } catch (err) {
        console.error("Не вдалося видалити:", err);
      }
    } else {
      setMessages(prev => prev.filter(m => m.id !== id));
    }
  };

  return (
    <div className="w-full flex justify-center px-2 sm:px-0">
      <main className="w-full max-w-4xl flex flex-col bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl h-[75vh]">
        <header className="px-8 py-5 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div className="flex flex-col">
            <h2 className="text-2xl font-fancy font-bold text-white tracking-wide">Бесіда</h2>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isAdmin ? 'bg-indigo-400' : 'bg-green-500'}`}></span>
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-medium">
                {user ? `${isAdmin ? 'Режим модератора' : 'Користувач'}: ${user.displayName || user.email}` : 'Режим спостерігача'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {isAdmin && <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded border border-indigo-500/30 uppercase font-bold">Admin Privileges</span>}
             <div className="bg-white/5 px-4 py-1.5 rounded-2xl border border-white/5 text-white/60 text-[10px] font-bold uppercase tracking-tighter shadow-inner">
               {messages.length} SMS
             </div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-1">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <MessageItem 
                key={msg.id} 
                message={msg} 
                isCurrentUser={user && msg.uid === user.uid} 
                canDelete={isAdmin} // Передаємо право на видалення
                onDelete={handleDeleteMessage}
              />
            ))}
          </AnimatePresence>
        </div>

        <footer className="p-6 bg-white/5 border-t border-white/5 relative">
          <AnimatePresence>
            {errorStatus && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500/90 text-white text-[11px] px-4 py-1.5 rounded-full shadow-lg border border-red-400/50 z-30 font-medium whitespace-nowrap"
              >
                {errorStatus}
              </motion.div>
            )}
          </AnimatePresence>

          {user ? (
            <form onSubmit={handleSendMessage} className="relative group">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Введіть повідомлення..."
                maxLength={300}
                className="w-full bg-slate-800/60 border border-white/10 rounded-2xl py-4 px-6 pr-20 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-20 text-white px-5 rounded-xl transition-all flex items-center justify-center active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                </svg>
              </button>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-[2rem] backdrop-blur-md">
              <div className="text-center sm:text-left">
                <p className="text-white font-semibold text-sm">Ви не авторизовані</p>
                <p className="text-indigo-200/50 text-xs">Увійдіть, щоб відправляти повідомлення</p>
              </div>
              <button
                onClick={onSwitchToAuth}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-3 px-8 rounded-xl transition-all shadow-xl active:scale-95"
              >
                Пройти реєстрацію
              </button>
            </div>
          )}
        </footer>
      </main>
    </div>
  );
};

export default ChatRoom;
