import { useState } from 'react';
import { useFetch, Badge, Loading, Empty, Modal, money, dt, Pager } from '../components/ui';
import { useApp } from '../app-context';
import { api, qs } from '../lib/api';
import {
  OrdersIcon,
  SearchIcon,
  EyeIcon,
  TruckIcon,
  WalletIcon,
  CalendarIcon,
  UserIcon,
  StoreIcon,
  SparklesIcon,
} from '../components/icons';

const STATUSES = [
  '',
  'pending',
  'confirmed',
  'vendor_packing',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const STATUS_META: Record<string, { label: string; dot: string }> = {
  '': { label: 'All orders', dot: '#1b5e20' },
  pending: { label: 'Pending', dot: '#f9a825' },
  confirmed: { label: 'Confirmed', dot: '#43a047' },
  vendor_packing: { label: 'Packing', dot: '#8e24aa' },
  packed: { label: 'Packed', dot: '#6d4c41' },
  out_for_delivery: { label: 'Out for delivery', dot: '#0277bd' },
  delivered: { label: 'Delivered', dot: '#2e7d32' },
  cancelled: { label: 'Cancelled', dot: '#c62828' },
};

function initials(name?: string) {
  return String(name || '?')
    .split(' ')
    .map((w) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Orders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<any>(null);

  const path = `/admin/orders${qs({ page, status, search })}`;
  const { data, loading } = useFetch(path, [page, status, search]);

  const items = data?.items || [];
  const pages = data?.pages || 1;
  const total = data?.total ?? 0;

  return (
    <>
      {/* ===== HEADER STRIP ===== */}
      <div className="page-hero orders-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <OrdersIcon />
          </span>
          <div>
            <h3>Orders</h3>
            <p>
              Track, manage and fulfil customer orders across all vendors
            </p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {Number(total).toLocaleString('en-IN')} total
          </span>
        </div>
      </div>

      {/* ===== STATUS CHIPS ===== */}
      <div className="status-chips" role="tablist" aria-label="Filter by status">
        {STATUSES.map((s) => {
          const meta = STATUS_META[s] || { label: s, dot: '#607d8b' };
          const active = status === s;
          return (
            <button
              key={s || 'all'}
              role="tab"
              aria-selected={active}
              className={`chip ${active ? 'on' : ''}`}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              <span className="chip-dot" style={{ background: meta.dot }} aria-hidden />
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <label className="search-box">
          <SearchIcon />
          <input
            placeholder="Search order no / customer…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <div className="spacer" />
        <span className="count-pill">
          Showing <strong>{items.length}</strong> of <strong>{Number(total).toLocaleString('en-IN')}</strong>
        </span>
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel orders-card">
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🧾" msg="No orders match these filters" />
        ) : (
          <div className="table-wrap">
            <table className="tbl orders-tbl">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Vendor</th>
                  <th className="num">Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((o: any) => (
                  <tr key={o.id} onClick={() => setOpen(o)} className="clickable">
                    <td>
                      <span className="order-no mono">#{o.order_no || o.id}</span>
                    </td>
                    <td>
                      <span className="date-cell">
                        <CalendarIcon />
                        {dt(o.created_at)}
                      </span>
                    </td>
                    <td>
                      <span className="person-cell">
                        <span className="ava blue">{initials(o.customer_name || o.customer)}</span>
                        <span>{o.customer_name || o.customer || '—'}</span>
                      </span>
                    </td>
                    <td>
                      <span className="person-cell">
                        <span className="ava green">{initials(o.vendor_name || o.shop_name)}</span>
                        <span>{o.vendor_name || o.shop_name || '—'}</span>
                      </span>
                    </td>
                    <td className="num">
                      <strong className="money-cell">{money(o.total)}</strong>
                    </td>
                    <td>
                      <Badge s={o.payment_status || o.payment_method || '—'} />
                    </td>
                    <td>
                      <Badge s={o.status} />
                    </td>
                    <td className="right">
                      <button
                        className="btn btn-primary btn-sm view-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(o);
                        }}
                      >
                        <EyeIcon /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pager page={page} pages={pages} onChange={setPage} />

      <OrderModal order={open} onClose={() => setOpen(null)} />
    </>
  );
}

function OrderModal({ order, onClose }: { order: any; onClose: () => void }) {
  const { toast } = useApp();
  const { data: detail, loading } = useFetch(order ? `/admin/orders/${order.id}` : null, [order?.id]);

  if (!order) return null;
  const o = detail || order;
  const items = o.items || [];
  const paid = Number(o.advance_amount ?? o.paid_amount ?? 0);
  const total = Number(o.total || 0);
  const due = Number(o.due_amount ?? total - paid) || 0;

  return (
    <Modal
      title={`Order #${o.order_no || o.id}`}
      open={!!order}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          {['pending', 'confirmed'].includes(o.status) ? (
            <RefundBtn order={o} toast={toast} onDone={onClose} />
          ) : null}
        </>
      }
    >
      {loading && !detail ? (
        <Loading />
      ) : (
        <>
          {/* status ribbon */}
          <div className="om-ribbon">
            <div className="om-ribbon-left">
              <Badge s={o.status} />
              <span className="om-date">
                <CalendarIcon /> {dt(o.created_at)}
              </span>
            </div>
            <span className="om-total">{money(o.total)}</span>
          </div>

          {/* info cards */}
          <div className="om-info">
            <div className="om-card">
              <span className="om-ico blue">
                <UserIcon />
              </span>
              <div>
                <small>Customer</small>
                <strong>{o.customer_name || '—'}</strong>
                <span className="muted">{o.customer_phone || ''}</span>
                <p>{o.delivery_address || o.address || ''}</p>
              </div>
            </div>
            <div className="om-card">
              <span className="om-ico green">
                <StoreIcon />
              </span>
              <div>
                <small>Vendor / Delivery</small>
                <strong>{o.vendor_name || o.shop_name || '—'}</strong>
                <span className="muted">{o.delivery_mode || o.delivery_type || ''}</span>
                <p>Slot: {o.delivery_slot || '—'}</p>
              </div>
            </div>
          </div>

          {/* items */}
          <div className="om-section">
            <div className="om-section-head">
              <span className="om-ico orange">
                <TruckIcon />
              </span>
              <h4>Line items</h4>
            </div>
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Qty</th>
                    <th className="num">Price</th>
                    <th className="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length ? (
                    items.map((it: any, i: number) => (
                      <tr key={i}>
                        <td>
                          <strong>{it.product_name || it.name}</strong>
                        </td>
                        <td className="num">
                          {it.qty} {it.unit || ''}
                        </td>
                        <td className="num">{money(it.price)}</td>
                        <td className="num">{money(it.line_total ?? it.qty * it.price)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="muted">
                        Line items not returned by API
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* payment summary */}
          <div className="om-pay">
            <div className="om-pay-row">
              <span>
                <WalletIcon /> Advance paid
              </span>
              <strong>{money(paid)}</strong>
            </div>
            <div className="om-pay-row">
              <span>
                <WalletIcon /> Remaining
              </span>
              <strong className={due > 0 ? 'due' : 'ok'}>{money(due)}</strong>
            </div>
            <div className="om-pay-total">
              <span>Order total</span>
              <span>{money(o.total)}</span>
            </div>
          </div>

          {o.notes || o.admin_notes ? (
            <div className="hint mt">
              <strong>Notes:</strong> {o.notes || o.admin_notes}
            </div>
          ) : null}
        </>
      )}
    </Modal>
  );
}

function RefundBtn({ order, toast, onDone }: { order: any; toast: any; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  async function refund() {
    if (!confirm(`Cancel & refund order #${order.order_no || order.id}?`)) return;
    setBusy(true);
    try {
      await api.post(`/admin/orders/${order.id}/refund`, {
        amount: Number(order.advance_amount || order.paid_amount || order.total),
        reason: 'Cancelled by admin',
      });
      toast('Order refunded');
      onDone();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <button className="btn btn-danger" onClick={refund} disabled={busy}>
      {busy ? 'Processing…' : 'Cancel & Refund'}
    </button>
  );
}
