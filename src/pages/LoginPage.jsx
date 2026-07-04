import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const LoginPage = () => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://bellgblends.com/reset-password',
      });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Password reset link sent! Check your email.');
        setMode('login');
      }
      setLoading(false);
      return;
    }

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      if (data?.user) {
        await supabase.from('customer_profiles').upsert({
          id: data.user.id,
          email,
          newsletter_opt_in: true,
        }, { onConflict: 'id' });
      }
      toast.success('Account created! You are now signed in.');
      navigate('/account');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error('Invalid email or password');
      setLoading(false);
      return;
    }

    navigate('/account');
  };

  const titles = { login: 'Welcome Back', signup: 'Create Account', reset: 'Reset Password' };
  const subtitles = {
    login: 'Sign in to view your orders',
    signup: 'Join the Bell G Blends community',
    reset: "Enter your email and we'll send a reset link",
  };

  return (
    <>
      <Helmet><title>{titles[mode]} — Bell G Blends</title></Helmet>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-7 h-7 text-primary" />
              </div>
              <h1 className="text-2xl font-bold font-serif text-primary">{titles[mode]}</h1>
              <p className="text-sm text-muted-foreground mt-1">{subtitles[mode]}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>
              {mode !== 'reset' && (
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1.5">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                    minLength={6}
                  />
                </div>
              )}
              <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl text-base">
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
              </Button>
            </form>

            {mode === 'login' && (
              <button
                onClick={() => setMode('reset')}
                className="block w-full text-center text-sm text-accent font-medium mt-4 hover:underline"
              >
                Forgot your password?
              </button>
            )}

            <p className="text-center text-sm text-muted-foreground mt-6">
              {mode === 'login' ? (
                <>Don't have an account?{' '}
                  <button onClick={() => setMode('signup')} className="text-accent font-semibold hover:underline">Sign up</button>
                </>
              ) : (
                <>Already have an account?{' '}
                  <button onClick={() => setMode('login')} className="text-accent font-semibold hover:underline">Sign in</button>
                </>
              )}
            </p>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default LoginPage;
