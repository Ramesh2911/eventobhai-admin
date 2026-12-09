import { Link } from 'react-router-dom';
import { useFetch, Stat, Badge, Loading, Empty, money, dt } from '../components/ui';
import {
  OrdersIcon,
  CustomersIcon,
  VendorsIcon,
  FinanceIcon,
  ReportsIcon,
  RefundsIcon,
  ComplaintsIcon,
  DashboardIcon,
  ArrowRightIcon,
  SparklesIcon,
  ClockIcon,
} from '../components/icons';

export default function Dashboard() {
  const { data, loading } = useFetch('/admin/dashboard');

  if (loading) return <Loading />;

  const d = data || {};
  const counts = d.counts || d.stats || d;
  const recent = d.recent_orders || d.recentOrders || [];
  const topVendors = d.top_vendors || d.topVendors || [];
  const activity = d.notifications || d.activity || [];

  const num = (v: unknown): number => {
    if (v && typeof v === 'object') return Number((v as any).c ?? 0) || 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const psRaw = d.pending_settlements ?? counts.pending_settlements;
  const psCount =
    psRaw && typeof psRaw === 'object' ? num((psRaw as any).c) : num(psRaw);
  const psAmount =
    psRaw && typeof psRaw === 'object' ? Number((psRaw as any).amount) || 0 : 0;

  const stats = {
    total_orders: num(counts.total_orders ?? counts.orders),
    customers: num(counts.customers),
    vendors: num(counts.vendors),
    gmv: Number(d.gmv ?? counts.gmv) || 0,
    revenue: Number(d.revenue ?? counts.revenue) || 0,
    open_complaints: num(d.open_complaints ?? counts.open_complaints),
    active_users: num(counts.active_users),
  };

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const cards = [
    {
      Icon: OrdersIcon,
      tone: 'green',
      label: 'Total Orders',
      value: stats.total_orders.toLocaleString('en-IN'),
      sub: 'All time',
    },
    {
      Icon: CustomersIcon,
      tone: 'blue',
      label: 'Customers',
      value: stats.customers.toLocaleString('en-IN'),
      sub: 'Registered',
    },
    {
      Icon: VendorsIcon,
      tone: 'purple',
      label: 'Vendors',
      value: stats.vendors.toLocaleString('en-IN'),
      sub: 'On platform',
    },
    {
      Icon: FinanceIcon,
      tone: 'orange',
      label: 'GMV',
      value: money(stats.gmv),
      sub: 'Gross merchandise',
    },
    {
      Icon: ReportsIcon,
      tone: 'green',
      label: 'Revenue',
      value: money(stats.revenue),
      sub: 'Platform earnings',
    },
    {
      Icon: RefundsIcon,
      tone: 'orange',
      label: 'Pending Settlements',
      value: psCount.toLocaleString('en-IN'),
      sub: psAmount > 0 ? `${money(psAmount)} due` : 'Vendor payouts due',
    },
    {
      Icon: ComplaintsIcon,
      tone: 'red',
      label: 'Open Complaints',
      value: stats.open_complaints.toLocaleString('en-IN'),
      sub: 'Needs attention',
    },
    {
      Icon: DashboardIcon,
      tone: 'blue',
      label: 'Active Users',
      value: stats.active_users.toLocaleString('en-IN'),
      sub: 'Last 30 days',
    },
  ];

  return (
    <>
      {/* ===== WELCOME BANNER ===== */}
      <div className="dash-hero">
        <div className="dash-hero-blob b1" aria-hidden />
        <div className="dash-hero-blob b2" aria-hidden />
        <div className="dash-hero-dots" aria-hidden />
        <div className="dash-hero-main">
          <span className="dash-hero-badge">
            <SparklesIcon /> Live overview
          </span>
          <h3>
            {greet}, Admin 👋
          </h3>
          <p>
            Here&apos;s what&apos;s happening across EventoBhai — <strong>{today}</strong>
          </p>
        </div>
        <div className="dash-hero-side">
          <div className="hero-mini">
            <span className="mini-ico green"><OrdersIcon /></span>
            <span>
              <strong>{stats.total_orders.toLocaleString('en-IN')}</strong>
              <small>Orders</small>
            </span>
          </div>
          <div className="hero-mini">
            <span className="mini-ico orange"><FinanceIcon /></span>
            <span>
              <strong>{money(stats.gmv)}</strong>
              <small>GMV</small>
            </span>
          </div>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="grid stats dash-stats">
        {cards.map((c) => (
          <Stat
            key={c.label}
            icon={<c.Icon />}
            label={c.label}
            value={c.value}
            tone={c.tone}
            sub={c.sub}
          />
        ))}
      </div>

      {/* ===== PANELS ===== */}
      <div className="grid two dash-panels">
        <div className="card panel">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico green"><OrdersIcon /></span>
              <div>
                <h3>Recent Orders</h3>
                <small>Latest activity on the platform</small>
              </div>
            </div>
            <Link to="/orders" className="btn btn-ghost btn-sm">
              View all <ArrowRightIcon />
            </Link>
          </div>
          <div className="table-wrap">
            {!recent.length ? (
              <Empty msg="No orders yet" />
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th className="num">Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o: any) => (
                    <tr key={o.id}>
                      <td className="mono">#{o.order_no || o.id}</td>
                      <td>{o.customer_name || o.customer || '—'}</td>
                      <td className="num">{money(o.total)}</td>
                      <td>
                        <Badge s={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card panel">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico orange"><VendorsIcon /></span>
              <div>
                <h3>Top Vendors</h3>
                <small>Best performing shops</small>
              </div>
            </div>
            <Link to="/vendors" className="btn btn-ghost btn-sm">
              View all <ArrowRightIcon />
            </Link>
          </div>
          <div className="table-wrap">
            {!topVendors.length ? (
              <Empty msg="No vendor data yet" />
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th className="num">Orders</th>
                    <th className="num">Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {topVendors.map((v: any, i: number) => (
                    <tr key={v.id || i}>
                      <td>
                        <div className="vendor-cell">
                          <span className={`rank r${i + 1}`}>{i + 1}</span>
                          <span>
                            <strong>{v.shop_name || v.name}</strong>
                            <div className="muted" style={{ fontSize: 11 }}>
                              {v.city || ''}
                            </div>
                          </span>
                        </div>
                      </td>
                      <td className="num">{v.orders ?? v.order_count ?? 0}</td>
                      <td className="num">{money(v.sales ?? v.total_sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ===== ACTIVITY ===== */}
      {activity.length ? (
        <div className="card panel mt">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico blue"><ClockIcon /></span>
              <div>
                <h3>Recent Activity</h3>
                <small>Notifications & system events</small>
              </div>
            </div>
          </div>
          <ul className="timeline">
            {activity.map((n: any, i: number) => (
              <li key={i}>
                <span className="tl-dot" aria-hidden />
                <span className="tl-msg">{n.message || n.title}</span>
                <span className="tl-time">{dt(n.created_at)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
