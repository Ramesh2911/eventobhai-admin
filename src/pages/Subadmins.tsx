import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  SubadminsIcon,
  PlusIcon,
  SparklesIcon,
  PhoneIcon,
  MailIcon,
  ShieldIcon,
  EyeIcon,
  EyeOffIcon,
} from '../components/icons';

export default function Subadmins() {
  const { toast } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data, loading, reload } = useFetch<any[]>('/admin/customers?role=subadmin&limit=100');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/subadmins', form);
      toast('Sub-admin created');
      setForm({ name: '', phone: '', email: '', password: '' });
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const list: any[] = Array.isArray(data) ? data : (data as any)?.items || [];
  const items = list.filter((u: any) => u.role === 'subadmin' || u.phone);

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero subadmins-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <SubadminsIcon />
          </span>
          <div>
            <h3>Sub-Admins</h3>
            <p>Team members who can sign in to this panel with limited access</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} members
          </span>
        </div>
      </div>

      <div className="grid two subadmin-grid">
        {/* ===== CREATE ===== */}
        <div className="card panel">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico green">
                <PlusIcon />
              </span>
              <div>
                <h3>Create sub-admin</h3>
                <small>Name, contact & login password</small>
              </div>
            </div>
          </div>
          <div className="pf-body" style={{ padding: 18 }}>
            <form onSubmit={submit}>
              <div className="field">
                <label>Name *</label>
                <input
                  className="pf-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Phone *</label>
                  <div className="money-like">
                    <span className="rupee ico">
                      <PhoneIcon />
                    </span>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="9XXXXXXXXX"
                      pattern="\d{10}"
                      title="10-digit phone"
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Email</label>
                  <div className="money-like">
                    <span className="rupee ico">
                      <MailIcon />
                    </span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="optional"
                    />
                  </div>
                </div>
              </div>
              <div className="field">
                <label>Password * (min 8)</label>
                <div className="pass-wrap">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    minLength={8}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="pass-eye"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((v) => !v)}
                    tabIndex={-1}
                  >
                    {showPass ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                <small className="pf-hint">Used to sign in at this panel.</small>
              </div>
              <button className="btn btn-primary save-btn" disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Creating…' : 'Create Sub-Admin'}
              </button>
              <div className="subadmin-hint">
                <ShieldIcon />
                <p>
                  Sub-admins sign in with phone + password and get role <strong>subadmin</strong> —
                  owner-only actions stay hidden.
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* ===== TEAM ===== */}
        <div className="card panel team-card">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico purple">
                <SubadminsIcon />
              </span>
              <div>
                <h3>Team members</h3>
                <small>Everyone with panel access</small>
              </div>
            </div>
            <span className="count-badge">{items.length}</span>
          </div>
          {loading && !data ? (
            <Loading />
          ) : !items.length ? (
            <Empty icon="🛡️" msg="No sub-admins yet" />
          ) : (
            <ul className="team-rows">
              {items.map((u: any) => {
                const name = u.name || 'Team member';
                const initials = String(name)
                  .split(' ')
                  .map((w: string) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <li key={u.id}>
                    <span className="team-ava" aria-hidden>
                      {initials}
                    </span>
                    <span className="team-meta">
                      <strong>{name}</strong>
                      <span className="team-sub">
                        <PhoneIcon /> {u.phone}
                        {u.email ? (
                          <>
                            <MailIcon /> {u.email}
                          </>
                        ) : null}
                      </span>
                    </span>
                    <span className="team-side">
                      <span className="role-chip">
                        <ShieldIcon /> subadmin
                      </span>
                      <span className="team-date">{dt(u.created_at)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
