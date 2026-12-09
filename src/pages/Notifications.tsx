import { useEffect, useState } from 'react';
import { useFetch, Loading, Empty, Badge, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  NotificationsIcon,
  BellIcon,
  SparklesIcon,
  SendIcon,
  UserIcon,
} from '../components/icons';

export default function Notifications() {
  const { toast } = useApp();
  const { data: templates, loading } = useFetch<any[]>('/admin/templates');
  const { data: recent, loading: recentLoading } = useFetch<any[]>('/admin/notifications/recent');
  const [edits, setEdits] = useState<Record<number, any>>({});
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    if (templates) {
      const map: Record<number, any> = {};
      templates.forEach((t) => (map[t.id] = { ...t }));
      setEdits(map);
    }
  }, [templates]);

  async function save(id: number) {
    const t = edits[id];
    if (!t) return;
    setBusy(id);
    try {
      await api.put(`/admin/templates/${id}`, {
        subject: t.subject || undefined,
        body: t.body,
        is_active: t.is_active === 1 || t.is_active === true,
      });
      toast('Template updated');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(null);
    }
  }

  const activeCount = (templates || []).filter(
    (t) => t.is_active === 1 || t.is_active === true
  ).length;

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero notifications-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <NotificationsIcon />
          </span>
          <div>
            <h3>Notifications</h3>
            <p>Message templates for every event + the latest deliveries</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {templates?.length ?? 0} templates
          </span>
          <span className="ph-chip soft">
            <BellIcon /> {activeCount} active
          </span>
        </div>
      </div>

      <div className="grid two notif-grid">
        {/* ===== TEMPLATES ===== */}
        <div className="notif-templates">
          {loading && !templates ? (
            <div className="card panel">
              <Loading />
            </div>
          ) : !templates?.length ? (
            <div className="card panel">
              <Empty msg="No templates" />
            </div>
          ) : (
            templates.map((t) => {
              const e = edits[t.id] || t;
              const on = e.is_active === 1 || e.is_active === true;
              return (
                <div key={t.id} className="card panel tpl-card">
                  <div className="panel-head">
                    <div className="panel-title">
                      <span className={`panel-ico ${on ? 'green' : 'grey'}`}>
                        <BellIcon />
                      </span>
                      <div>
                        <h3 className="mono">{t.code}</h3>
                        <small>{t.channel} · triggered automatically</small>
                      </div>
                    </div>
                    <Badge s={on ? 'active' : 'inactive'} />
                  </div>
                  <div className="tpl-body">
                    <div className="field">
                      <label>Subject</label>
                      <input
                        value={e.subject || ''}
                        onChange={(ev) =>
                          setEdits({ ...edits, [t.id]: { ...e, subject: ev.target.value } })
                        }
                        placeholder="Notification subject"
                      />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>Body</label>
                      <textarea
                        rows={3}
                        value={e.body || ''}
                        onChange={(ev) =>
                          setEdits({ ...edits, [t.id]: { ...e, body: ev.target.value } })
                        }
                        placeholder="Template body…"
                      />
                    </div>
                  </div>
                  <div className="tpl-foot">
                    <label className={`pf-switch tiny ${on ? 'on' : ''}`}>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={(ev) =>
                          setEdits({
                            ...edits,
                            [t.id]: { ...e, is_active: ev.target.checked ? 1 : 0 },
                          })
                        }
                      />
                      <span className="track" aria-hidden>
                        <span className="knob" />
                      </span>
                      <span className="pf-switch-meta">
                        <strong>{on ? 'Enabled' : 'Disabled'}</strong>
                      </span>
                    </label>
                    <button
                      className="btn btn-primary save-btn"
                      onClick={() => save(t.id)}
                      disabled={busy === t.id}
                    >
                      {busy === t.id ? 'Saving…' : 'Save Template'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ===== RECENT ===== */}
        <div className="card panel recent-card">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico orange">
                <SendIcon />
              </span>
              <div>
                <h3>Recent notifications</h3>
                <small>Latest messages delivered to users</small>
              </div>
            </div>
            <span className="count-badge">{recent?.length ?? 0}</span>
          </div>
          {recentLoading && !recent ? (
            <Loading />
          ) : !recent?.length ? (
            <Empty icon="🔔" msg="No notifications yet" />
          ) : (
            <ul className="notif-rows">
              {recent.map((n) => {
                const name = n.user_name || 'User';
                const initials = String(name)
                  .split(' ')
                  .map((w: string) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <li key={n.id}>
                    <span className="notif-avatar" aria-hidden>
                      {initials}
                    </span>
                    <span className="notif-meta">
                      <span className="notif-top">
                        <strong>{name}</strong>
                        <Badge s={n.type || n.channel || 'info'} />
                      </span>
                      <p>{n.message || n.body}</p>
                      <span className="notif-time">
                        <UserIcon /> {n.user_name ? 'user' : 'system'} · {dt(n.created_at)}
                      </span>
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
