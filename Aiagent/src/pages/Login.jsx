import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, signInWithGoogle, loading } = useAuth();
  const location = useLocation();
  const [errorMsg, setErrorMsg] = useState("");

  if (!loading && user) {
    const redirectTo = location.state?.from || "/";
    return <Navigate to={redirectTo} replace />;
  }

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err.message || "Sign in failed.");
    }
  };

  return (
    <main className="max-w-sm mx-auto px-5 py-20 text-center">
      <div className="h-12 w-12 rounded-sm bg-ink text-paper flex items-center justify-center mx-auto font-mono text-sm">
        AD
      </div>
      <h1 className="text-lg font-semibold text-ink mt-4">Sign in to Agent Depot</h1>
      <p className="text-[13px] text-muted mt-1.5">List your own agents, message sellers, and manage your deployments.</p>

      <button
        onClick={handleGoogleSignIn}
        className="mt-8 w-full flex items-center justify-center gap-2.5 border border-line rounded-sm px-4 py-3 text-[14px] font-medium hover:border-ink transition-colors"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z"
          />
          <path
            fill="#34A853"
            d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18z"
          />
          <path
            fill="#FBBC05"
            d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.16.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l2.99-2.33z"
          />
          <path
            fill="#EA4335"
            d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.97l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58z"
          />
        </svg>
        Continue with Google
      </button>

      {errorMsg && <p className="text-[12.5px] text-bad mt-4">{errorMsg}</p>}

      <p className="text-[11px] text-muted mt-8 leading-relaxed">
        Sign-in requires the Google provider to be enabled in your Supabase project (Authentication → Providers). See the
        README for setup steps.
      </p>
    </main>
  );
}
