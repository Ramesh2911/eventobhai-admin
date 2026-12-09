import { useState } from 'react';
import { useFetch, Loading, Empty, Modal, Badge, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  ComplaintsIcon,
  SparklesIcon,
  EditIcon,
  UserIcon,
  PhoneIcon,
  ClockIcon,
} from '../components/icons';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'closed', label: 'Closed' },
];

export default function Complaints() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/complaints');
  const [open, setOpen] = useState<any | null>(null);
  const [status, setStatus] = useState('open');
  const [remark, setRemark] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('');

  const all = data || [];
  const items = all.filter((c) => !filter || c.status === filter);
  const countBy = (s: string) => all.filter((c) => c.status === s).length;

  async function save() {
    if (!open) return;
    setBusy(true);
    try {
      await api.put(`/admin/complaints/${open.id}`, { status, admin_remark: remark || undefined });
      toast('Complaint updated');
      setOpen(null);
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero complaints-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <ComplaintsIcon />
          </span>
          <div>
            <h3>Complaints</h3>
            <p>Customer issues — filter, handle and resolve with remarks</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {all.length} total
          </span>
          <span className="ph-chip soft">
            <ClockIcon /> {countBy('open')} open
          </span>
        </div>
      </div>

      {/* ===== STATUS CHIPS ===== */}
      <div className="pos-chips filter-chips" role="radiogroup" aria-label="Complaint status">
        {STATUS_TABS.map((s) => (
          <button
            key={s.key || 'all'}
            role="radio"
            aria-checked={filter === s.key}
            className={`chip ${filter === s.key ? 'on' : ''}`}
            onClick={() => setFilter(s.key)}
          >
            {s.label}
            <span className="chip-count">{s.key ? countBy(s.key) : all.length}</span>
          </button>
        ))}
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel complaints-card">
        {loading && !data ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🎧" msg="No complaints in this filter" />
        ) : (
          <div className="table-wrap">
            <table className="tbl complaints-tbl">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>User</th>
                  <th>Subject</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => {
                  const name = c.user_name || 'User';
                  const initials = String(name)
                    .split(' ')
                    .map((w: string) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <tr key={c.id}>
                      <td>
                        <span className="tx-chip mono">C-{c.id}</span>
                      </td>
                      <td>
                        <span className="prod-cell">
                          <span className="ava comp-ava" aria-hidden>
                            {initials}
                          </span>
                          <span className="prod-meta">
                            <strong>{name}</strong>
                            {c.phone ? (
                              <span className="muted mono" style={{ fontSize: 11 }}>
                                {c.phone}
                              </span>
                            ) : null}
                          </span>
                        </span>
                      </td>
                      <td>
                        <strong style={{ fontSize: 13 }}>{c.subject || c.type || '—'}</strong>
                      </td>
                      <td>
                        {c.order_id ? <span className="order-no">#{c.order_id}</span> : <span className="muted">—</span>}
                      </td>
                      <td>
                        <Badge s={c.status} />
                      </td>
                      <td>
                        <span className="date-cell">{dt(c.created_at)}</span>
                      </td>
                      <td className="right">
                        <button
                          className="btn btn-outline btn-sm handle-btn"
                          onClick={() => {
                            setOpen(c);
                            setStatus(c.status || 'open');
                            setRemark(c.admin_remark || '');
                          }}
                        >
                          <EditIcon /> Handle
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== HANDLE MODAL ===== */}
      <Modal
        title={`Complaint C-${open?.id ?? ''}`}
        subtitle={open ? `${open.user_name || 'User'} · ${open.phone || ''}` : ''}
        icon={<ComplaintsIcon />}
        open={!!open}
        onClose={() => setOpen(null)}
        wide
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(null)}>
              Cancel
            </button>
            <button className="btn btn-primary save-btn" onClick={save} disabled={busy}>
              {busy ? 'Saving…' : 'Save Complaint'}
            </button>
          </>
        }
      >
        {open ? (
          <div className="pf">
            {/* 1 — details */}
            <section className="pf-section">
              <div className="pf-head">
                <span className="pf-num">1</span>
                <div>
                  <h4>Complaint details</h4>
                  <p>What the customer reported</p>
                </div>
              </div>
              <div className="pf-body">
                <div className="om-info">
                  <span className="om-avatar" aria-hidden>
                    <UserIcon />
                  </span>
                  <span className="om-lines">
                    <strong>{open.user_name || 'User'}</strong>
                    <small>
                      <PhoneIcon /> {open.phone || 'no phone'} · {dt(open.created_at)}
                    </small>
                  </span>
                  <Badge s={open.status || 'open'} />
                </div>
                <div className="comp-message">
                  {open.message || open.description || open.subject || 'No message provided.'}
                </div>
                {open.order_id ? (
                  <small className="pf-hint">
                    Related order: <span className="order-no">#{open.order_id}</span>
                  </small>
                ) : null}
              </div>
            </section>

            {/* 2 — resolution */}
            <section className="pf-section">
              <div className="pf-head">
                <span className="pf-num">2</span>
                <div>
                  <h4>Resolution</h4>
                  <p>Update status and leave an internal remark</p>
                </div>
              </div>
              <div className="pf-body" style={{ marginBottom: 0 }}>
                <div className="field">
                  <label>Status</label>
                  <div className="pos-chips" role="radiogroup" aria-label="Status">
                    {['open', 'in_progress', 'resolved', 'closed'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        role="radio"
                        aria-checked={status === s}
                        className={`chip ${status === s ? 'on' : ''}`}
                        onClick={() => setStatus(s)}
                      >
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Admin remark</label>
                  <textarea
                    rows={3}
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="What did you do to resolve this?"
                  />
                </div>
              </div>
            </section>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
