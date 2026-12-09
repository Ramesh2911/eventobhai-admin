import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty, Badge, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  CampaignsIcon,
  PlusIcon,
  SparklesIcon,
  SendIcon,
  UserIcon,
  CustomersIcon,
  VendorsIcon,
  ClockIcon,
} from '../components/icons';

const AUDIENCES = [
  { key: 'all', label: 'All users', Icon: UserIcon },
  { key: 'customers', label: 'Customers', Icon: CustomersIcon },
  { key: 'vendors', label: 'Vendors', Icon: VendorsIcon },
  { key: 'inactive', label: 'Inactive 30+ days', Icon: ClockIcon },
] as const;

const STATUSES = ['draft', 'queued', 'scheduled'];

export default function Campaigns() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/campaigns');
  const [form, setForm] = useState({ title: '', message: '', audience: 'all' });
  const [busy, setBusy] = useState(false);

  const items = data || [];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/campaigns', form);
      toast('Campaign saved as draft/queued');
      setForm({ title: '', message: '', audience: 'all' });
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function send(id: number) {
    if (!confirm('Send this campaign now?')) return;
    try {
      await api.post(`/admin/campaigns/${id}/send`, {});
      toast('Campaign sending…');
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  }

  const activeAud = AUDIENCES.find((a) => a.key === form.audience) || AUDIENCES[0];

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero campaigns-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <CampaignsIcon />
          </span>
          <div>
            <h3>Campaigns</h3>
            <p>Compose announcements and push them to your audience in one tap</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} campaigns
          </span>
        </div>
      </div>

      <div className="grid two campaigns-grid">
        {/* ===== CREATE ===== */}
        <div className="card panel campaign-compose">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico green">
                <PlusIcon />
              </span>
              <div>
                <h3>Create campaign</h3>
                <small>Title, message & target audience</small>
              </div>
            </div>
          </div>
          <div className="pf-body" style={{ padding: 18 }}>
            {/* live phone-style preview */}
            <div className="campaign-preview">
              <div className="cp-bar">
                <span className="cp-dot" />
                <span className="cp-dot" />
                <span className="cp-dot" />
                <span className="cp-title">EventoBhai</span>
              </div>
              <div className="cp-note">
                <strong>{form.title || 'Campaign title…'}</strong>
                <p>{form.message || 'Your message will appear here for every targeted user.'}</p>
                <span className="cp-aud">
                  <activeAud.Icon /> {activeAud.label}
                </span>
              </div>
            </div>

            <form onSubmit={submit}>
              <div className="field">
                <label>Title *</label>
                <input
                  className="pf-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Weekend Mega Sale!"
                  required
                />
              </div>
              <div className="field">
                <label>Message *</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write the notification body…"
                  required
                />
                <small className="pf-hint">{form.message.length} characters</small>
              </div>
              <div className="field" style={{ marginBottom: 16 }}>
                <label>Audience</label>
                <div className="pos-chips" role="radiogroup" aria-label="Audience">
                  {AUDIENCES.map((a) => (
                    <button
                      key={a.key}
                      type="button"
                      role="radio"
                      aria-checked={form.audience === a.key}
                      className={`chip ${form.audience === a.key ? 'on' : ''}`}
                      onClick={() => setForm({ ...form, audience: a.key })}
                    >
                      <a.Icon /> {a.label}
                    </button>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary save-btn" disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Saving…' : 'Save Campaign'}
              </button>
            </form>
          </div>
        </div>

        {/* ===== LIST ===== */}
        <div className="card panel campaign-list">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico orange">
                <CampaignsIcon />
              </span>
              <div>
                <h3>Campaigns</h3>
                <small>Draft, queued and sent</small>
              </div>
            </div>
            <span className="count-badge">{items.length}</span>
          </div>
          {loading && !data ? (
            <Loading />
          ) : !items.length ? (
            <Empty icon="📣" msg="No campaigns yet" />
          ) : (
            <ul className="campaign-rows">
              {items.map((c) => {
                const aud = AUDIENCES.find((a) => a.key === (c.audience || 'all')) || AUDIENCES[0];
                const canSend = STATUSES.includes((c.status || '').toLowerCase());
                return (
                  <li key={c.id}>
                    <span className="camp-avatar">
                      <aud.Icon />
                    </span>
                    <span className="camp-meta">
                      <strong>{c.title}</strong>
                      <span className="camp-sub">
                        <ClockIcon /> {dt(c.created_at)} · {aud.label}
                      </span>
                    </span>
                    <Badge s={c.status || 'draft'} />
                    {canSend ? (
                      <button className="btn btn-accent btn-sm send-btn" onClick={() => send(c.id)}>
                        <SendIcon /> Send
                      </button>
                    ) : null}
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
