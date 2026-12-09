import { useState } from 'react';
import { useFetch, Badge, Loading, Empty, Modal, money, dt, Stat } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  VendorsIcon,
  SparklesIcon,
  StoreIcon,
  UserIcon,
  MapPinIcon,
  PhoneIcon,
  CalendarIcon,
  OrdersIcon,
  FinanceIcon,
  StarIcon,
  EyeIcon,
  ArrowRightIcon,
} from '../components/icons';

function initials(name?: string) {
  return String(name || '?')
    .split(' ')
    .map((w) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Vendors() {
  const { toast } = useApp();
  const { data, loading } = useFetch<any[]>('/admin/vendors');
  const [open, setOpen] = useState<any | null>(null);

  const items = data || [];

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero vendors-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <VendorsIcon />
          </span>
          <div>
            <h3>Vendors</h3>
            <p>Shops on the platform — verification, sales and performance</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} vendors
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <span className="count-pill">
          Showing <strong>{items.length}</strong> shop{items.length === 1 ? '' : 's'}
        </span>
        <div className="spacer" />
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel vendors-card">
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🏪" msg="No vendors yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl vendors-tbl">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Owner</th>
                  <th>City</th>
                  <th className="num">Orders</th>
                  <th className="num">Sales</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((v: any) => (
                  <tr key={v.id} className="clickable" onClick={() => setOpen(v)}>
                    <td>
                      <span className="prod-cell">
                        <span className="shop-avatar">
                          <StoreIcon />
                        </span>
                        <span className="prod-meta">
                          <strong>{v.shop_name || '—'}</strong>
                          <span className="muted mono">
                            <PhoneIcon /> {v.phone || v.user_phone || ''}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="person-cell">
                        <span className="ava blue">{initials(v.owner_name || v.name)}</span>
                        <span>{v.owner_name || v.name || '—'}</span>
                      </span>
                    </td>
                    <td>
                      {v.city ? (
                        <span className="city-chip">
                          <MapPinIcon />
                          {v.city}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="num">
                      <span className="count-badge">{v.order_count ?? 0}</span>
                    </td>
                    <td className="num">
                      <strong className="money-cell">{money(v.total_sales ?? v.sales)}</strong>
                    </td>
                    <td>
                      <div className="stack-badges">
                        <Badge s={v.status || (v.is_active ? 'active' : 'pending')} />
                        {v.is_verified ? <span className="badge green">verified</span> : null}
                      </div>
                    </td>
                    <td className="right">
                      <button
                        className="btn btn-primary btn-sm view-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(v);
                        }}
                      >
                        <EyeIcon /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <VendorModal vendor={open} onClose={() => setOpen(null)} toast={toast} />
    </>
  );
}

function VendorModal({ vendor, onClose, toast }: { vendor: any; onClose: () => void; toast: any }) {
  const { data: detail, loading } = useFetch(vendor ? `/admin/vendors/${vendor.id}` : null, [vendor?.id]);
  const { data: customers } = useFetch<any[]>('/admin/customers?limit=200');
  const [assign, setAssign] = useState('');
  const [busy, setBusy] = useState(false);

  if (!vendor) return null;
  const v = detail || vendor;

  async function doAssign() {
    if (!assign) return;
    setBusy(true);
    try {
      await api.post(`/admin/vendors/${vendor.id}/assign-customer`, { customer_id: Number(assign) });
      toast('Customer assigned to vendor');
      onClose();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={v.shop_name || 'Vendor'}
      subtitle={
        v.is_verified ? 'Verified shop on EventoBhai' : 'Pending verification — review and approve'
      }
      icon={<StoreIcon />}
      open={!!vendor}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          {v.is_verified ? null : <VerifyBtn vendor={v} toast={toast} onDone={onClose} />}
        </>
      }
    >
      {loading && !detail ? (
        <Loading />
      ) : (
        <>
          {/* ribbon */}
          <div className="om-ribbon">
            <div className="om-ribbon-left">
              <Badge s={v.status || (v.is_active ? 'active' : 'pending')} />
              {v.is_verified ? <span className="badge green">✓ verified</span> : <span className="badge orange">unverified</span>}
              <span className="om-date">
                <CalendarIcon /> Joined {dt(v.created_at)}
              </span>
            </div>
            <span className="om-total">{money(v.total_sales ?? v.earnings)}</span>
          </div>

          {/* info cards */}
          <div className="om-info">
            <div className="om-card">
              <span className="om-ico blue">
                <UserIcon />
              </span>
              <div>
                <small>Owner</small>
                <strong>{v.owner_name || v.name || '—'}</strong>
                <span className="muted">{v.phone || v.user_phone || ''}</span>
                <p>{v.email || ''}</p>
              </div>
            </div>
            <div className="om-card">
              <span className="om-ico green">
                <StoreIcon />
              </span>
              <div>
                <small>Shop</small>
                <strong>{v.shop_name}</strong>
                <span className="muted">{[v.city, v.state].filter(Boolean).join(', ')}</span>
                <p>GST: {v.gst_no || '—'}</p>
              </div>
            </div>
          </div>

          {/* stats */}
          <div className="grid stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
            <Stat icon={<OrdersIcon />} label="Orders" value={v.order_count ?? 0} tone="green" />
            <Stat icon={<FinanceIcon />} label="Sales" value={money(v.total_sales ?? v.earnings)} tone="orange" />
            <Stat
              icon={<StarIcon />}
              label="Rating"
              value={Number(v.rating_avg ?? 0).toFixed(1)}
              tone="blue"
              sub="out of 5.0"
            />
          </div>

          {/* assign section */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">
                <ArrowRightIcon />
              </span>
              <div>
                <h4>Assign delivery partner</h4>
                <p>Map a customer account as this shop&apos;s delivery partner</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="assign-row">
                <select
                  className="assign-select"
                  value={assign}
                  onChange={(e) => setAssign(e.target.value)}
                >
                  <option value="">Select customer…</option>
                  {(customers || []).map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.phone}
                    </option>
                  ))}
                </select>
                <button className="btn btn-primary save-btn" onClick={doAssign} disabled={!assign || busy}>
                  {busy ? 'Assigning…' : 'Assign'}
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </Modal>
  );
}

function VerifyBtn({ vendor, toast, onDone }: { vendor: any; toast: any; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="btn btn-accent"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await api.post(`/admin/vendors/${vendor.id}/verify`, {});
          toast('Vendor verified');
          onDone();
        } catch (e: any) {
          toast(e.message, 'error');
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? '…' : '✓ Verify Vendor'}
    </button>
  );
}
