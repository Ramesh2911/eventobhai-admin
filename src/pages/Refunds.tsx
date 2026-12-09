import { useFetch, Stat, Loading, Empty, money, dt, Badge } from '../components/ui';
import {
  RefundsIcon,
  SparklesIcon,
  WalletIcon,
  ClockIcon,
  CheckIcon,
} from '../components/icons';

export default function RefundsPage() {
  const { data, loading } = useFetch('/admin/finance/refunds');
  const items = Array.isArray(data) ? data : data?.items || [];

  const totalValue = items.reduce((n: number, r: any) => n + (Number(r.amount) || 0), 0);
  const pending = items.filter((r: any) => r.status === 'pending');
  const completed = items.filter((r: any) => ['completed', 'done', 'approved'].includes(String(r.status).toLowerCase()));

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero refunds-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <RefundsIcon />
          </span>
          <div>
            <h3>Refunds</h3>
            <p>Money returned to customers — track every request end to end</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} refunds
          </span>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="grid stats fin-stats">
        <Stat
          icon={<RefundsIcon />}
          label="Total Refunds"
          value={items.length}
          tone="red"
          sub="All requests"
        />
        <Stat
          icon={<WalletIcon />}
          label="Refund Value"
          value={money(totalValue)}
          tone="orange"
          sub="Amount returned"
        />
        <Stat
          icon={<ClockIcon />}
          label="Pending"
          value={pending.length}
          tone="blue"
          sub={`${money(pending.reduce((n: number, r: any) => n + (Number(r.amount) || 0), 0))} awaiting`}
        />
        <Stat
          icon={<CheckIcon />}
          label="Completed"
          value={completed.length}
          tone="green"
          sub="Successfully returned"
        />
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel finance-card">
        <div className="panel-head">
          <div className="panel-title">
            <span className="panel-ico orange">
              <RefundsIcon />
            </span>
            <div>
              <h3>Refund requests</h3>
              <small>Amounts, reasons and current status</small>
            </div>
          </div>
          <span className="count-badge">{items.length}</span>
        </div>
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="↩️" msg="No refunds yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl fin-tbl">
              <thead>
                <tr>
                  <th>Refund</th>
                  <th>Order</th>
                  <th className="num">Amount</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r: any) => (
                  <tr key={r.id}>
                    <td>
                      <span className="tx-chip rf mono">RF-{r.id}</span>
                    </td>
                    <td>
                      <span className="order-no">#{r.order_no || r.order_id}</span>
                    </td>
                    <td className="num">
                      <span className="amount-cell neg">{money(r.amount)}</span>
                    </td>
                    <td>
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {r.reason || '—'}
                      </span>
                    </td>
                    <td>
                      <Badge s={r.status} />
                    </td>
                    <td>
                      <span className="date-cell">{dt(r.created_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
