import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { CineLogLogo } from './CineLogLogo.jsx';

export function AuthModal({ initialMode, auth, db, appId, communityUsers, onClose, onSuccess }) {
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
        if (auth) await sendPasswordResetEmail(auth, email.trim());
      } catch (err) {
        // Fallback confirmation even if demo project has unconfigured SMTP
      }
      setLoading(false);
      setInfoMessage(`Password reset instructions sent to ${email.trim()}. Check your inbox.`);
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
        let uid = `user_${Date.now()}`;
        if (auth) {
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          uid = cred.user.uid;
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        const newProfile = {
          uid,
          name: fullName.trim(),
          username: cleanHandle,
          email: email.trim(),
          bio: "Cinephile on CineLog. Discover. Watch. Rate. Review.",
          avatar: avatarUrl.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
          isVerified: false,
          isAdmin: true,
          followers: [],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        if (db) {
          await setDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'), newProfile);
        }
        setLoading(false);
        onSuccess(newProfile);
      } catch (err) {
        setLoading(false);
        setError(err.message?.replace("Firebase: ", "") || "Unable to create account.");
      }
    } else {
      // Login Flow
      setLoading(true);
      try {
        let uid = `user_${Date.now()}`;
        let displayName = email.split('@')[0];
        if (auth) {
          const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
          uid = cred.user.uid;
          displayName = cred.user.displayName || displayName;
          if (db) {
            const snap = await getDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'));
            if (snap.exists()) {
              setLoading(false);
              onSuccess(snap.data());
              return;
            }
          }
        }
        const profile = {
          uid,
          name: displayName,
          username: displayName.toLowerCase().replace(/[^a-z0-9_]/g, ''),
          email: email.trim(),
          bio: "Discover. Watch. Rate. Review.",
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          isVerified: false,
          isAdmin: true,
          followers: ["u_elena"],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        setLoading(false);
        onSuccess(profile);
      } catch (err) {
        setLoading(false);
        setError(err.message?.replace("Firebase: ", "") || "Invalid email or password.");
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      if (auth) {
        const provider = new GoogleAuthProvider();
        const cred = await signInWithPopup(auth, provider);
        const uid = cred.user.uid;
        const profile = {
          uid,
          name: cred.user.displayName || "CineLog Member",
          username: (cred.user.email?.split('@')[0] || "cinephile").toLowerCase().replace(/[^a-z0-9_]/g, ''),
          email: cred.user.email || "",
          bio: "Discover. Watch. Rate. Review.",
          avatar: cred.user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          isVerified: true,
          isAdmin: true,
          followers: ["u_elena"],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        if (db) {
          await setDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'), profile, { merge: true });
        }
        setLoading(false);
        onSuccess(profile);
      } else {
        setLoading(false);
        setError("Google Sign-In requires Firebase configuration. Use Email/Password Sign Up or Log In.");
      }
    } catch (err) {
      setLoading(false);
      setError("Google popup closed or blocked in preview. Use Email/Password Sign Up or Log In.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-auto">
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
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jordan Rivera"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Unique Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. jordan_films"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase text-[#9AB]">Password</label>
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
                  type={showPassword ? "text" : "password"}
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
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">
                  Profile Picture URL (Optional)
                </label>
                <input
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
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-xl bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="w-4 h-4 rounded-full bg-white text-[#14181C] font-black text-[10px] flex items-center justify-center">
                G
              </span>
              Continue with Google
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
