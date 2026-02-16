
import React from 'react';
import { motion } from 'framer-motion';
import { Message } from '../types';

interface MessageItemProps {
  message: Message;
  isCurrentUser: boolean;
  canDelete: boolean; // Новий проп
  onDelete: (id: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, isCurrentUser, canDelete, onDelete }) => {
  const date = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      className={`flex flex-col mb-4 ${isCurrentUser ? 'items-end' : 'items-start'}`}
    >
      <div className="flex items-center gap-2 mb-1 px-2">
        {!isCurrentUser && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 opacity-70">
            {message.name}
          </span>
        )}
        <span className="text-[10px] text-white/30">{date}</span>
        
        {/* Кнопка видалення доступна тільки адміну */}
        {canDelete && (
          <button 
            onClick={() => onDelete(message.id)}
            className="text-white/20 hover:text-red-400 transition-colors p-1"
            title="Видалити повідомлення"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
              <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
      <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl shadow-lg border ${
        isCurrentUser 
          ? 'bg-indigo-600/90 border-indigo-500 text-white rounded-tr-none' 
          : 'bg-slate-800/80 backdrop-blur-md text-slate-100 border-white/10 rounded-tl-none'
      }`}>
        <p className="text-sm break-words whitespace-pre-wrap leading-relaxed font-light">
          {message.text}
        </p>
      </div>
    </motion.div>
  );
};

export default MessageItem;
