import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { signInWithGoogle } from '../lib/googleAuth';
import supabase from '../lib/supabase';
import { Chrome, Mail, Lock, User, ArrowRight, Sparkles } from 'lucide-react';

export const Auth: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(redirect);
    }
  }, [user, authLoading, navigate, redirect]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName || email.split('@')[0],
            },
          },
        });

        if (error) throw error;

        if (data.user && data.session) {
          showToast('Account created successfully!', 'success');
          navigate(redirect);
        } else {
          showToast('Registration successful! Please check your email for verification.', 'info');
        }
      } else {
        // Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        showToast('Welcome back!', 'success');
        navigate(redirect);
      }
    } catch (err: any) {
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24 space-y-8">
      {/* Brand Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-400">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          SmartStore Portal
        </div>
        <h2 className="text-3xl font-extrabold text-zinc-100">
          {isSignUp ? 'Create Your Account' : 'Welcome Back'}
        </h2>
        <p className="text-sm text-zinc-500">
          {isSignUp
            ? 'Sign up to track orders, save wishlists, and checkout faster.'
            : 'Enter your credentials to access your smart store profile.'}
        </p>
      </div>

      {/* Form Card */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-8 space-y-6 shadow-2xl">
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                />
                <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 pl-10 pr-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                required
              />
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 bg-zinc-900 border border-zinc-850 rounded-xl text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                required
                minLength={6}
              />
              <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-zinc-100 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-all"
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-900" />
          <span className="text-xs text-zinc-600 font-semibold uppercase tracking-wider">or</span>
          <div className="h-px flex-1 bg-zinc-900" />
        </div>

        {/* Google Auth Button */}
        <button
          onClick={() => signInWithGoogle('Smart E-Commerce Store')}
          className="w-full h-11 inline-flex items-center justify-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 text-sm font-semibold text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900 focus:outline-none transition-all"
        >
          <Chrome className="w-4.5 h-4.5 text-rose-500" />
          Sign in with Google
        </button>
      </div>

      {/* Toggle Form */}
      <p className="text-center text-sm text-zinc-500">
        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          {isSignUp ? 'Sign In' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
};
