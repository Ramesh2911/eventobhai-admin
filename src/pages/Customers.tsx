import { useState } from 'react';
import { useFetch, Badge, Loading, Empty, Pager, dt, money, Modal, Stat } from '../components/ui';
import { useApp } from '../app-context';
import { api, qs } from '../lib/api';
import {
  CustomersIcon,
  SearchIcon,
  SparklesIcon,
  CalendarIcon,
  PhoneIcon,
  MapPinIcon,
  MailIcon,
  UserIcon,
  OrdersIcon,
  FinanceIcon,
  ClockIcon,
  EyeIcon,
} from '../components/icons';

function initials(name?: string) {
  return String(name || '?')
    .split(' ')
    .map((w) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const AV_TONES = ['blue', 'green', 'orange', 'purple', 'red'];

export default function Customers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<any | null>(null);
  const { data, loading, reload } = useFetch(`/admin/customers${qs({ page, search })}`, [page, search]);

  const items = data?.items || data || [];
  const pages = data?.pages || 1;
  const total = data?.total ?? items.length;

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero customers-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <CustomersIcon />
          </span>
          <div>
            <h3>Customers</h3>
            <p>Everyone who shops on EventoBhai — orders, activity and status</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {Number(total).toLocaleString('en-IN')} customers
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <label className="search-box">
          <SearchIcon />
          <input
            placeholder="Search name / phone…"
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
      <div className="card panel customers-card">
        {loading && !data ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="👥" msg="No customers found" />
        ) : (
          <div className="table-wrap">
            <table className="tbl customers-tbl">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th className="num">Orders</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((c: any, i: number) => (
                  <tr key={c.id} className="clickable" onClick={() => setOpen(c)}>
                    <td>
                      <span className="prod-cell">
                        <span className={`cat-avatar tone-${AV_TONES[i % AV_TONES.length]}`}>
                          {initials(c.name)}
                        </span>
                        <span className="prod-meta">
                          <strong className="link-name">{c.name || '—'}</strong>
                          {c.email ? <span className="muted">{c.email}</span> : null}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="phone-chip">
                        <PhoneIcon />
                        {c.phone}
                      </span>
                    </td>
                    <td>
                      {c.city ? (
                        <span className="city-chip">
                          <MapPinIcon />
                          {c.city}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="num">
                      <span className="count-badge">{c.order_count ?? c.orders ?? 0}</span>
                    </td>
                    <td>
                      <Badge s={c.status || (c.is_active ? 'active' : 'inactive')} />
                    </td>
                    <td>
                      <span className="date-cell">
                        <CalendarIcon />
                        {dt(c.created_at)}
                      </span>
                    </td>
                    <td className="right">
                      <button
                        className="btn btn-primary btn-sm view-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(c);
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

      <Pager page={page} pages={pages} onChange={setPage} />

      <CustomerModal
        customer={open}
        onClose={() => {
          setOpen(null);
          reload();
        }}
      />
    </>
  );
}

function CustomerModal({ customer, onClose }: { customer: any; onClose: () => void }) {
  const { toast } = useApp();
  const { data, loading } = useFetch(
    customer ? `/admin/customers/${customer.id}` : null,
    [customer?.id]
  );
  const [busy, setBusy] = useState(false);

  if (!customer) return null;
  const c = data?.customer || customer;
  const stats = data?.stats || {};
  const orders = data?.recent_orders || [];

  async function toggleActive() {
    setBusy(true);
    try {
      await api.put(`/admin/customers/${customer.id}`, {
        is_active: Number(c.is_active ?? 1) === 1 ? 0 : 1,
      });
      toast(Number(c.is_active ?? 1) === 1 ? 'Customer blocked' : 'Customer activated');
      onClose();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      title={c.name || 'Customer'}
      subtitle={c.phone ? `${c.phone} · customer #${c.id}` : `customer #${c.id}`}
      icon={<UserIcon />}
      open={!!customer}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button
            className={`btn ${Number(c.is_active ?? 1) === 1 ? 'btn-danger' : 'btn-primary'}`}
            onClick={toggleActive}
            disabled={busy}
          >
            {busy ? 'Saving…' : Number(c.is_active ?? 1) === 1 ? 'Block customer' : 'Activate'}
          </button>
        </>
      }
    >
      {loading && !data ? (
        <Loading />
      ) : (
        <>
          {/* ribbon */}
          <div className="om-ribbon">
            <div className="om-ribbon-left">
              <Badge s={c.status || (c.is_active ? 'active' : 'inactive')} />
              {Number(c.is_verified ?? 0) === 1 ? (
                <span className="badge blue">verified</span>
              ) : (
                <span className="badge gray">unverified</span>
              )}
              <span className="om-date">
                <CalendarIcon /> Joined {dt(c.created_at)}
              </span>
            </div>
            <span className="om-total">{money(stats.total_spent ?? 0)}</span>
          </div>

          {/* info cards */}
          <div className="om-info">
            <div className="om-card">
              <span className="om-ico blue">
                <PhoneIcon />
              </span>
              <div>
                <small>Contact</small>
                <strong>{c.phone || '—'}</strong>
                <span className="muted">
                  <MailIcon /> {c.email || 'no email'}
                </span>
                <p>
                  Last login: {c.last_login_at ? dt(c.last_login_at) : 'never'}
                </p>
              </div>
            </div>
            <div className="om-card">
              <span className="om-ico green">
                <ClockIcon />
              </span>
              <div>
                <small>Activity</small>
                <strong>
                  {Number(stats.orders ?? c.order_count ?? 0)} orders placed
                </strong>
                <span className="muted">Lifetime value {money(stats.total_spent ?? 0)}</span>
                <p>Last order: {stats.last_order_at ? dt(stats.last_order_at) : 'none yet'}</p>
              </div>
            </div>
          </div>

          {/* stats */}
          <div className="grid stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
            <Stat
              icon={<OrdersIcon />}
              label="Total orders"
              value={Number(stats.orders ?? c.order_count ?? 0).toLocaleString('en-IN')}
              tone="green"
            />
            <Stat icon={<FinanceIcon />} label="Total spent" value={money(stats.total_spent ?? 0)} tone="orange" />
            <Stat
              icon={<ClockIcon />}
              label="Last order"
              value={stats.last_order_at ? dt(stats.last_order_at).split(',')[0] : '—'}
              tone="blue"
              sub={stats.last_order_at ? 'most recent' : 'no orders yet'}
            />
          </div>

          {/* recent orders */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">
                <OrdersIcon />
              </span>
              <div>
                <h4>Recent orders</h4>
                <p>Last {orders.length} orders from this customer</p>
              </div>
            </div>
            <div className="pf-body" style={{ padding: 0 }}>
              {orders.length ? (
                <div className="table-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Date</th>
                        <th className="num">Total</th>
                        <th>Payment</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o: any) => (
                        <tr key={o.id}>
                          <td className="mono">#{o.order_no || o.id}</td>
                          <td>
                            <span className="date-cell">
                              <CalendarIcon />
                              {dt(o.created_at)}
                            </span>
                          </td>
                          <td className="num">
                            <strong className="money-cell">{money(o.total)}</strong>
                          </td>
                          <td>
                            <Badge s={o.payment_status || '—'} />
                          </td>
                          <td>
                            <Badge s={o.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="muted" style={{ padding: 18, textAlign: 'center', fontWeight: 700 }}>
                  No orders yet
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </Modal>
  );
}
