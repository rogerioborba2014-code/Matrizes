import { useState } from 'react';
import henImg from '@/assets/hen-login.png';

interface LoginProps {
  onLogin: (email: string, senha: string) => boolean;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setError(false);
    setLoading(true);
    setTimeout(() => {
      const ok = onLogin(email, senha);
      if (!ok) setError(true);
      setLoading(false);
    }, 600);
  };

  return (
    <div
      className="min-h-screen flex items-stretch"
      style={{ background: '#0a0a0a' }}
    >
      {/* Left panel — hero com galinha */}
      <div
        className="hidden lg:flex flex-col justify-between relative overflow-hidden"
        style={{ width: '52%', background: 'linear-gradient(160deg, #1a0000 0%, #0a0a0a 60%, #1a1a1a 100%)' }}
      >
        {/* Glow behind hen */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 80% at 55% 65%, rgba(204,0,0,0.18) 0%, transparent 70%)',
          }}
        />

        {/* Brand top-left */}
        <div className="relative z-10 p-10">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-extrabold"
              style={{ background: '#cc0000' }}
            >
              M
            </div>
            <div>
              <div className="text-white font-extrabold text-lg leading-none">MatrizControl</div>
              <div className="text-xs font-semibold tracking-widest" style={{ color: '#888' }}>SEARA ALIMENTOS</div>
            </div>
          </div>
        </div>

        {/* Hen image */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-10 pointer-events-none select-none">
          <img
            src={henImg}
            alt="Ross 308 AP"
            className="w-full object-contain drop-shadow-2xl"
            style={{ filter: 'drop-shadow(0 0 60px rgba(204,0,0,0.30))' }}
          />
        </div>

        {/* Bottom badge */}
        <div className="relative z-10 p-10">
          <div
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)' }}
          >
            <span className="text-xs font-bold text-red-400 uppercase tracking-wide">Linhagem</span>
            <span className="text-white font-extrabold text-sm">Ross 308 AP</span>
            <span
              className="ml-1 text-xs px-2 py-0.5 rounded-full font-bold"
              style={{ background: '#cc0000', color: '#fff' }}
            >
              Padrão
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed" style={{ color: '#666', maxWidth: 300 }}>
            Monitoramento de peso, produção e indicadores técnicos de granjas de matrizes pesadas.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div
        className="flex-1 flex items-center justify-center px-6 py-10"
        style={{ background: '#111' }}
      >
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div
              className="inline-flex items-center justify-center w-12 h-12 rounded-xl text-2xl font-extrabold mb-3"
              style={{ background: '#cc0000', color: '#fff' }}
            >
              M
            </div>
            <div className="text-white font-extrabold text-xl">MatrizControl</div>
            <div className="text-xs tracking-widest mt-1" style={{ color: '#888' }}>SEARA ALIMENTOS</div>
          </div>

          {/* Title */}
          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-white">Bem-vindo de volta</h1>
            <p className="text-sm mt-1" style={{ color: '#666' }}>
              Acesse o sistema de controle de granjas
            </p>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#888' }}>
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@seara.com.br"
                autoComplete="username"
                className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none transition-all"
                style={{
                  background: '#1a1a1a',
                  border: '1.5px solid #2a2a2a',
                }}
                onFocus={e => { e.target.style.borderColor = '#cc0000'; e.target.style.background = '#1e1e1e'; }}
                onBlur={e => { e.target.style.borderColor = '#2a2a2a'; e.target.style.background = '#1a1a1a'; }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#888' }}>
                Senha
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-12 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none transition-all"
                  style={{
                    background: '#1a1a1a',
                    border: '1.5px solid #2a2a2a',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#cc0000'; e.target.style.background = '#1e1e1e'; }}
                  onBlur={e => { e.target.style.borderColor = '#2a2a2a'; e.target.style.background = '#1a1a1a'; }}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm transition-colors"
                  style={{ color: '#555' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#cc0000')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#555')}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
              style={{ background: 'rgba(204,0,0,0.15)', border: '1px solid rgba(204,0,0,0.3)', color: '#ff6b6b' }}
            >
              <span>✕</span>
              <span>E-mail ou senha incorretos.</span>
            </div>
          )}

          {/* Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-6 py-3.5 rounded-xl text-sm font-extrabold tracking-wide text-white transition-all disabled:opacity-60 relative overflow-hidden"
            style={{ background: loading ? '#991111' : '#cc0000' }}
            onMouseEnter={e => !loading && (e.currentTarget.style.background = '#aa0000')}
            onMouseLeave={e => !loading && (e.currentTarget.style.background = '#cc0000')}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Verificando...
              </span>
            ) : 'Entrar no Sistema'}
          </button>

          {/* Footer */}
          <div className="mt-8 pt-6 text-center space-y-1" style={{ borderTop: '1px solid #1a1a1a' }}>
            <div className="text-xs" style={{ color: '#444' }}>MatrizControl v3.0 • Seara Alimentos</div>
          </div>
        </div>
      </div>
    </div>
  );
}
