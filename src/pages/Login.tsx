import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app-context';
import logo from '../assets/eventoBhai.jpeg';

export default function Login() {
  const { login, toast } = useApp();
  const nav = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(phone.trim(), password);
      toast('Welcome back, Admin!');
      nav('/');
    } catch (err: any) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      {/* ============ HERO ============ */}
      <section className="login-hero">
        <div className="hero-blob hero-blob-1" aria-hidden />
        <div className="hero-blob hero-blob-2" aria-hidden />
        <div className="hero-dots" aria-hidden />

        <div className="hero-inner">
          <div className="hero-brand">
            <img src={logo} alt="EventoBhai" className="hero-logo" />
          </div>

          <div className="hero-badge">
            <span className="pulse-dot" aria-hidden />
            Admin Control Centre
          </div>

          <h1>
            Run your fresh-produce empire from <span>one panel</span>
          </h1>
          <p>
            Orders, vendors, CMS, finance and reports — everything EventoBhai, in real time.
          </p>

          <div className="feats">
            <div className="feat">
              <span className="feat-ico" aria-hidden>📊</span>
              <span>
                <strong>Live GMV & revenue</strong>
                <small>Dashboard updates as orders land</small>
              </span>
            </div>
            <div className="feat">
              <span className="feat-ico" aria-hidden>🏪</span>
              <span>
                <strong>Vendor approvals</strong>
                <small>Verify shops & release settlements</small>
              </span>
            </div>
            <div className="feat">
              <span className="feat-ico" aria-hidden>📄</span>
              <span>
                <strong>SEO pages & menus</strong>
                <small>Publish content in one click</small>
              </span>
            </div>
            <div className="feat">
              <span className="feat-ico" aria-hidden>🛡️</span>
              <span>
                <strong>Role-based access</strong>
                <small>Sub-admins & audit trail built in</small>
              </span>
            </div>
          </div>
        </div>

        <div className="hero-foot">© {new Date().getFullYear()} EventoBhai · Secure admin access</div>
      </section>

      {/* ============ FORM ============ */}
      <section className="login-form-wrap">
        <div className="login-card">
          <div className="login-logo-ring">
            <img src={logo} alt="EventoBhai" />
          </div>

          <div className="login-head">
            <h2>Admin Sign in</h2>
            <div className="sub">Authorized personnel only · sessions are audited</div>
          </div>

          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <div className="input-wrap">
                <span className="input-ico" aria-hidden>📱</span>
                <input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9999999999"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <span className="input-ico" aria-hidden>🔒</span>
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button className="btn btn-primary login-submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner" aria-hidden /> Signing in…
                </>
              ) : (
                <>Sign in <span className="arr">→</span></>
              )}
            </button>
          </form>

          <div className="hint">
            <strong>Demo:</strong> 9999999999 / Admin@123
            <br />
            Sub-admin accounts can also sign in here.
          </div>

          <div className="secure-strip">
            <span aria-hidden>🔐</span>
            HTTPS · OTP-backed sessions · refresh-token rotation
          </div>
        </div>
      </section>
    </div>
  );
}
