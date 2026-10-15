import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { siteMeta } from '@/lib/site-meta';

export const Route = createFileRoute('/auth')({
  head: () => siteMeta('Acesso administrativo', 'Área restrita para a equipe 5maxx gerenciar o catálogo de produtos.', '/auth'),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: '/admin', replace: true }); });
  }, [navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMsg('E-mail ou senha inválidos.');
      navigate({ to: '/admin', replace: true });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) return setMsg(error.message);
      setMsg('Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.');
      setMode('login');
    }
  }

  return (
    <main className="site-width page-heading">
      <div className="mx-auto max-w-sm">
        <p className="eyebrow text-primary">ÁREA RESTRITA</p>
        <h1 className="mt-4 text-4xl">{mode === 'login' ? 'Entrar no painel' : 'Criar conta'}</h1>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2" /></div>
          <div><Label htmlFor="pw">Senha</Label><Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2" /></div>
          {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
          <Button variant="brand" type="submit" disabled={busy} className="w-full">{busy ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}</Button>
        </form>
        <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(null); }} className="mt-5 text-xs text-muted-foreground underline">
          {mode === 'login' ? 'Primeiro acesso? Criar conta' : 'Já tenho conta'}
        </button>
        <p className="mt-6 text-[10px] leading-5 text-muted-foreground">Apenas administradores autorizados podem editar o catálogo. A primeira conta criada torna-se administradora.</p>
      </div>
    </main>
  );
}
