import { useAuth } from '../contexts/useAuth';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const { user, token, logout } = useAuth();

  const tokenParts = token ? token.split('.') : [];
  const tokenPreview = token ? `${token.slice(0, 40)}…` : '';

  return (
    <div className="dash-root">
      <header className="dash-header">
        <div className="dash-header__brand">
          <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
            <circle cx="20" cy="20" r="20" fill="url(#g2)" />
            <path d="M12 28l8-16 8 16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14.5 23h11" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="g2" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1"/><stop offset="1" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
          <span>MyApp</span>
        </div>

        <div className="dash-header__user">
          <img
            src={user?.picture}
            alt={user?.name}
            className="dash-avatar"
            referrerPolicy="no-referrer"
          />
          <span className="dash-username">{user?.name}</span>
          <button className="dash-logout" onClick={logout} type="button">
            Sign out
          </button>
        </div>
      </header>

      <main className="dash-main">
        <div className="dash-welcome">
          <h1>Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p>
            You are authenticated via <strong>{user?.provider}</strong>.
          </p>
        </div>

        <div className="dash-cards">
          {/* User profile card */}
          <section className="dash-card">
            <h2>Profile</h2>
            <table className="dash-table">
              <tbody>
                <tr><th>Name</th><td>{user?.name}</td></tr>
                <tr><th>Email</th><td>{user?.email}</td></tr>
                <tr><th>Provider</th><td><span className="dash-badge">{user?.provider}</span></td></tr>
                <tr><th>Subject (sub)</th><td><code>{user?.sub}</code></td></tr>
                <tr>
                  <th>Issued at</th>
                  <td>{user?.iat ? new Date(user.iat * 1000).toLocaleString() : '—'}</td>
                </tr>
                <tr>
                  <th>Expires at</th>
                  <td>{user?.exp ? new Date(user.exp * 1000).toLocaleString() : '—'}</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* JWT token card */}
          <section className="dash-card">
            <h2>JWT Token</h2>
            <p className="dash-token-preview">{tokenPreview}</p>
            <div className="dash-token-parts">
              {tokenParts.map((part, i) => (
                <div key={i} className={`token-part token-part--${i}`}>
                  <span className="token-part__label">
                    {['Header', 'Payload', 'Signature'][i]}
                  </span>
                  <code className="token-part__value">{part}</code>
                </div>
              ))}
            </div>
            <p className="dash-token-note">
              In production, the backend signs the token with a secret key and verifies it on every request.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
