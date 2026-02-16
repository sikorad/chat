
import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile 
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase';
import { motion } from 'framer-motion';

const LoginForm: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password.length < 6) {
      setError('Пароль занадто короткий (мін. 6 сімв.)');
      return;
    }

    setLoading(true);
    if (isFirebaseConfigured && auth) {
      try {
        if (isRegistering) {
          const res = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(res.user, { displayName });
        } else {
          await signInWithEmailAndPassword(auth, email, password);
        }
      } catch (err: any) {
        setError(err.message.includes('auth/') ? 'Помилка авторизації: Перевірте дані' : err.message);
      } finally { setLoading(false); }
    } else {
      // Демо режим: Просто зберігаємо в localStorage
      setTimeout(() => {
        const mockUser = {
          uid: 'demo-' + Math.random().toString(36).substr(2, 9),
          email,
          displayName: displayName || email.split('@')[0],
        };
        localStorage.setItem('zenchat_demo_user', JSON.stringify(mockUser));
        window.location.reload();
      }, 800);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[400px] p-10 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 shadow-2xl"
    >
      <div className="text-center mb-10">
        <h1 className="text-6xl font-logo text-white mb-2 drop-shadow-lg">ZenChat</h1>
        <p className="text-indigo-200/40 text-[10px] uppercase tracking-[0.3em]">
          {isRegistering ? 'Створити простір' : 'Повернутися до бесіди'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {isRegistering && (
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Ваше ім'я"
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-white/20"
          />
        )}

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Електронна пошта"
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-white/20"
        />

        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Пароль"
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-white/20"
        />

        {error && <p className="text-red-400 text-xs text-center font-medium">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-900/20 transition-all active:scale-95 flex justify-center items-center"
        >
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (isRegistering ? 'Створити акаунт' : 'Увійти')}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button 
          onClick={() => setIsRegistering(!isRegistering)}
          className="text-indigo-300/60 text-xs hover:text-indigo-200 transition-colors"
        >
          {isRegistering ? 'Вже маєте акаунт? Увійти' : 'Вперше тут? Створити акаунт'}
        </button>
      </div>
    </motion.div>
  );
};

export default LoginForm;
