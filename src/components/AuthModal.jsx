import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase.js';
import { ensureUserProfile } from '../services/cinelogApi.js';
import { CineLogLogo } from './CineLogLogo.jsx';

export function AuthModal({ initialMode, communityUsers, onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError("Please enter your account email address.");
        return;
      }
      setLoading(true);
      try {
        if (supabase) {
          const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.origin
          });
          if (resetErr) throw resetErr;
        }
        setInfoMessage(`Password reset instructions sent to ${email.trim()}. Check your inbox.`);
      } catch (err) {
        setError(err.message || "Unable to send password reset email.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError("Full name is required.");
        return;
      }
      const cleanHandle = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (cleanHandle.length < 3) {
        setError("Username must be at least 3 alphanumeric characters.");
        return;
      }
      if (communityUsers.some(u => u.username === cleanHandle)) {
        setError("That username is already taken. Please choose another.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      setLoading(true);
      try {
        if (!supabase) {
          const localProfile = {
            uid: `user_${Date.now()}`,
            name: fullName.trim(),
            username: cleanHandle,
            email: email.trim(),
            bio: "Cinephile on CineLog. Discover. Watch. Rate. Review.",
            avatar: avatarUrl.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
            isVerified: false,
            followers: [],
            following: ["u_elena", "u_marcus"],
            favorites: ["m1", "m3", "m4", "m11"]
          };
          onSuccess(localProfile);
          return;
        }

        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              username: cleanHandle,
              avatar_url: avatarUrl.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`
            }
          }
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          const profile = await ensureUserProfile(data.user, {
            name: fullName.trim(),
            username: cleanHandle,
            avatar: avatarUrl.trim() || undefined
          });
          onSuccess(profile);
        } else {
          setInfoMessage(
            `Account created for ${email.trim()}! Please check your email to confirm your address before signing in.`
          );
          setMode('login');
        }
      } catch (err) {
        const msg = err?.message || "Unable to create account.";
        if (msg.toLowerCase().includes("already registered")) {
          setError("An account with this email already exists. Try Log In or click \"Continue with Google\" if you signed up with Google.");
        } else {
          setError(msg);
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Login Flow
      setLoading(true);
      try {
        if (!supabase) {
          const displayName = email.split('@')[0];
          const localProfile = {
            uid: `user_${Date.now()}`,
            name: displayName,
            username: displayName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'cinephile',
            email: email.trim(),
            bio: "Discover. Watch. Rate. Review.",
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`,
            isVerified: false,
            followers: ["u_elena"],
            following: ["u_elena", "u_marcus"],
            favorites: ["m1", "m3", "m4", "m11"]
          };
          onSuccess(localProfile);
          return;
        }

        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (signInErr) throw signInErr;

        const profile = await ensureUserProfile(data.user);
        onSuccess(profile);
      } catch (err) {
        const msg = err?.message || "Invalid email or password.";
        if (msg.toLowerCase().includes("invalid login credentials")) {
          setError("Invalid login credentials. If you created this account with Google, click \"Continue with Google\" below—or use \"Forgot password?\" to set a password.");
        } else {
          setError(msg);
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      if (!supabase) {
        setError("Google Sign-In requires Supabase configuration. Use Email/Password Sign Up or Log In.");
        setLoading(false);
        return;
      }

      // Check live Supabase Auth provider settings before redirecting so users never hit a raw 400 JSON page
      const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY;
      if (supabaseUrl && supabaseKey) {
        const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
          headers: { apikey: supabaseKey }
        });
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          if (!settings?.external?.google) {
            setError(
              "Google login is disabled in your Supabase project. Enable Google under Authentication → Providers in the Supabase Dashboard (and add your Google Client ID & Secret), or use Email/Password below."
            );
            setLoading(false);
            return;
          }
        }
      }

      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account'
          }
        }
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setLoading(false);
      const msg = err?.message || "";
      if (msg.toLowerCase().includes("provider is not enabled") || msg.toLowerCase().includes("unsupported provider")) {
        setError("Google provider is not enabled yet in Supabase Dashboard (Authentication → Providers → Google).");
      } else {
        setError(msg || "Google OAuth failed.");
      }
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1C2228] border border-[#2C3440] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-auto animate-fade-up"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#678] hover:text-white"
        >
          <X size={20} />
        </button>

        {/* Brand Header */}
        <div className="mb-6">
          <div className="mb-3">
            <CineLogLogo size="md" showTagline />
          </div>
          <h2 className="text-2xl font-black text-white">
            {mode === 'login' && "Sign in to CineLog"}
            {mode === 'signup' && "Join CineLog"}
            {mode === 'forgot' && "Reset your password"}
          </h2>
          <p className="text-xs text-[#9AB] mt-1">
            {mode === 'login' && "Welcome back! Access your watchlists, diary, and reviews."}
            {mode === 'signup' && "Create your free cinephile profile in seconds."}
            {mode === 'forgot' && "Enter your email to receive a password reset link."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#00E054]/15 border border-[#00E054]/40 text-xs text-[#00E054] flex items-start gap-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label htmlFor="auth-full-name" className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Full Name</label>
                <input
                  id="auth-full-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jordan Rivera"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="auth-username" className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Unique Username</label>
                <input
                  id="auth-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. jordan_films"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Email Address</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-password" className="text-[11px] font-bold uppercase text-[#9AB]">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(""); }}
                    className="text-[11px] font-semibold text-[#00E054] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === 'login' ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#678] hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label htmlFor="auth-confirm-password" className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Confirm Password</label>
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="auth-avatar-url" className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">
                  Profile Picture URL (Optional)
                </label>
                <input
                  id="auth-avatar-url"
                  name="avatarUrl"
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#00E054]/15 transition-all disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === 'login'
              ? "Log In"
              : mode === 'signup'
              ? "Create Account"
              : "Send Reset Link"}
          </button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="my-4 flex items-center gap-3 text-[11px] text-[#678]">
              <div className="h-px flex-1 bg-[#2C3440]" />
              <span>OR CONTINUE WITH</span>
              <div className="h-px flex-1 bg-[#2C3440]" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-xl bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-white text-xs font-bold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {loading ? "Redirecting to Google..." : "Continue with Google"}
            </button>
          </>
        )}

        <div className="mt-5 text-center text-xs text-[#9AB]">
          {mode === 'login' ? (
            <>
              New to CineLog?{" "}
              <button
                onClick={() => { setMode('signup'); setError(""); }}
                className="text-[#00E054] font-bold hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => { setMode('login'); setError(""); }}
                className="text-[#00E054] font-bold hover:underline"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
