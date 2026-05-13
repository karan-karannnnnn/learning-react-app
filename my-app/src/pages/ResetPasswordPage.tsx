import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import '../styles/AuthForms.css';

type Step = 'request' | 'reset' | 'done';

export default function ResetPasswordPage() {
  const { requestReset, confirmReset, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<Step>(searchParams.get('token') ? 'reset' : 'request');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const displayError = localError || error;

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    await requestReset(email);
    // Always advance to the next step to avoid email enumeration
    setStep('reset');
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (newPassword.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirm) {
      setLocalError('Passwords do not match.');
      return;
    }

    await confirmReset(resetToken, newPassword);
    setStep('done');
  };

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div className="auth-logo">
          <svg viewBox="0 0 40 40" width="40" height="40" fill="none">
            <circle cx="20" cy="20" r="20" fill="url(#grad-reset)" />
            <path d="M12 28l8-16 8 16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14.5 23h11" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="grad-reset" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1"/><stop offset="1" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
        </div>

        {step === 'request' && (
          <>
            <h1 className="auth-title">Reset password</h1>
            <p className="auth-subtitle">Enter your email and we'll send you a reset link</p>

            {displayError && (
              <div className="auth-error" role="alert">
                {displayError}
                <button className="auth-error__close" onClick={() => { setLocalError(''); clearError(); }} type="button" aria-label="Dismiss">×</button>
              </div>
            )}

            <form className="auth-form" onSubmit={handleRequestSubmit} noValidate>
              <div className="auth-field">
                <label htmlFor="reset-email">Email</label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <button type="submit" className="auth-btn auth-btn--primary" disabled={isLoading}>
                {isLoading ? <><span className="spinner" /> Sending…</> : 'Send reset link'}
              </button>
            </form>
          </>
        )}

        {step === 'reset' && (
          <>
            <h1 className="auth-title">Set new password</h1>
            <p className="auth-subtitle">
              Check your email for the reset link and paste the token below.
            </p>

            {displayError && (
              <div className="auth-error" role="alert">
                {displayError}
                <button className="auth-error__close" onClick={() => { setLocalError(''); clearError(); }} type="button" aria-label="Dismiss">×</button>
              </div>
            )}

            <form className="auth-form" onSubmit={handleResetSubmit} noValidate>
              {!searchParams.get('token') && (
                <div className="auth-field">
                  <label htmlFor="reset-token">Reset token</label>
                  <input
                    id="reset-token"
                    type="text"
                    autoComplete="off"
                    placeholder="Paste the token from your email"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>
              )}
              <div className="auth-field">
                <label htmlFor="new-password">New password</label>
                <div className="auth-input-wrap">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min. 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm password</label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <button type="submit" className="auth-btn auth-btn--primary" disabled={isLoading}>
                {isLoading ? <><span className="spinner" /> Resetting…</> : 'Reset password'}
              </button>
            </form>
          </>
        )}

        {step === 'done' && (
          <div className="auth-success">
            <div className="auth-success__icon">✓</div>
            <h1 className="auth-title">Password updated!</h1>
            <p className="auth-subtitle">You can now sign in with your new password.</p>
            <button
              type="button"
              className="auth-btn auth-btn--primary"
              onClick={() => navigate('/login')}
            >
              Go to sign in
            </button>
          </div>
        )}

        {step !== 'done' && (
          <p className="auth-footer">
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
