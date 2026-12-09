import { useState, type FormEvent } from 'react';
import { useFetch, Stat, Loading, Empty, Modal, money, dt, Badge } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  FinanceIcon,
  WalletIcon,
  RefundsIcon,
  ClockIcon,
  SparklesIcon,
  EyeIcon,
  PlusIcon,
  StoreIcon,
  CheckIcon,
} from '../components/icons';

type Tab = 'overview' | 'payments' | 'settlements' | 'refunds';

const TABS: { key: Tab; label: string; Icon: any }[] = [
  { key: 'overview', label: 'Overview', Icon: EyeIcon },
  { key: 'payments', label: 'Payments', Icon: WalletIcon },
  { key: 'settlements', label: 'Settlements', Icon: FinanceIcon },
  { key: 'refunds', label: 'Refunds', Icon: RefundsIcon },
];

export default function Finance() {
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero finance-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <FinanceIcon />
          </span>
          <div>
            <h3>Finance</h3>
            <p>Payments, commissions & vendor settlements at a glance</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> Mock gateway
          </span>
        </div>
      </div>

      {/* ===== SEGMENTED TABS ===== */}
      <div className="tabs premium-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? 'active' : ''}
            onClick={() => setTab(t.key)}
          >
            <t.Icon /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? <Overview /> : null}
      {tab === 'payments' ? <Payments /> : null}
      {tab === 'settlements' ? <Settlements /> : null}
      {tab === 'refunds' ? <Refunds /> : null}
    </>
  );
}

/* ================= OVERVIEW ================= */
function Overview() {
  const { data, loading } = useFetch('/admin/finance/overview');
  if (loading) return <Loading />;
  const d = data || {};
  const paymentCount = d.payments?.c ?? d.payment_count ?? 0;
  const paymentAmount = d.payments?.amount ?? d.payments_total;

  return (
    <>
      <div className="grid stats fin-stats">
        <Stat
          icon={<WalletIcon />}
          label="Advance Collected"
          value={money(d.advance ?? d.total_advance)}
          tone="green"
          sub="Customer advance payments"
        />
        <Stat
          icon={<FinanceIcon />}
          label="Platform Commissions"
          value={money(d.commissions ?? d.total_commissions)}
          tone="blue"
          sub="Earnings from platform fee"
        />
        <Stat
          icon={<RefundsIcon />}
          label="Refunds Paid"
          value={money(d.refunds ?? d.total_refunds)}
          tone="red"
          sub="Returned to customers"
        />
        <Stat
          icon={<ClockIcon />}
          label="Pending Settlements"
          value={money(d.pendingSettlements ?? d.pending_settlements)}
          tone="orange"
          sub="Awaiting vendor payout"
        />
        <Stat
          icon={<SparklesIcon />}
          label="Successful Payments"
          value={`${paymentCount} · ${money(paymentAmount)}`}
          tone="purple"
          sub="Captured via gateway"
        />
      </div>

      <div className="fin-note">
        <span className="fin-note-ico">
          <SparklesIcon />
        </span>
        <div>
          <strong>Mock gateway active</strong>
          <p>
            Payments are simulated for now — the integration is Razorpay-ready, so switching to live
            mode only needs API keys.
          </p>
        </div>
      </div>
    </>
  );
}

/* ================= PAYMENTS ================= */
function Payments() {
  const { data, loading } = useFetch('/admin/finance/payments');
  const items = Array.isArray(data) ? data : data?.items || [];

  return (
    <div className="card panel finance-card">
      <div className="panel-head">
        <div className="panel-title">
          <span className="panel-ico green">
            <WalletIcon />
          </span>
          <div>
            <h3>Payments</h3>
            <small>All gateway transactions</small>
          </div>
        </div>
        <span className="count-badge">{items.length}</span>
      </div>
      {loading ? (
        <Loading />
      ) : !items.length ? (
        <Empty icon="💳" msg="No payments yet" />
      ) : (
        <div className="table-wrap">
          <table className="tbl fin-tbl">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Order</th>
                <th>Gateway</th>
                <th className="num">Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p: any) => (
                <tr key={p.id}>
                  <td>
                    <span className="tx-chip mono">{p.gateway_ref || `TXN-${p.id}`}</span>
                  </td>
                  <td>
                    <span className="order-no">#{p.order_no || p.order_id}</span>
                  </td>
                  <td>
                    <span className="gateway-chip">{p.gateway || p.method || 'mock'}</span>
                  </td>
                  <td className="num">
                    <span className="amount-cell">{money(p.amount)}</span>
                  </td>
                  <td>
                    <Badge s={p.status} />
                  </td>
                  <td>
                    <span className="date-cell">{dt(p.created_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ================= SETTLEMENTS ================= */
function Settlements() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch('/admin/finance/settlements');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ vendor_id: '', period_from: '', period_to: '' });
  const [busy, setBusy] = useState(false);
  const { data: vendors } = useFetch<any[]>('/admin/vendors');

  const items = Array.isArray(data) ? data : data?.items || [];
  const pending = items.filter((s: any) => s.status === 'pending');
  const pendingTotal = pending.reduce((n: number, s: any) => n + (Number(s.net_payable) || 0), 0);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/finance/settlements', {
        vendor_id: Number(form.vendor_id),
        period_from: form.period_from,
        period_to: form.period_to,
      });
      toast('Settlement created');
      setCreating(false);
      setForm({ vendor_id: '', period_from: '', period_to: '' });
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function markPaid(id: number) {
    if (!confirm('Mark this settlement as paid?')) return;
    try {
      await api.put(`/admin/finance/settlements/${id}`, { status: 'paid' });
      toast('Settlement marked paid');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    }
  }

  return (
    <>
      {/* mini stats */}
      <div className="grid stats fin-stats">
        <Stat
          icon={<FinanceIcon />}
          label="Total Settlements"
          value={items.length}
          tone="blue"
          sub="All payout records"
        />
        <Stat
          icon={<ClockIcon />}
          label="Pending Payouts"
          value={pending.length}
          tone="orange"
          sub={`${money(pendingTotal)} to settle`}
        />
        <Stat
          icon={<CheckIcon />}
          label="Paid Out"
          value={items.filter((s: any) => s.status === 'paid').length}
          tone="green"
          sub="Completed transfers"
        />
      </div>

      <div className="toolbar premium">
        <span className="count-pill">
          Vendor payouts · <strong>{items.length}</strong>
        </span>
        <div className="spacer" />
        <button className="btn btn-accent add-btn" onClick={() => setCreating(true)}>
          <PlusIcon /> New Settlement
        </button>
      </div>

      <div className="card panel finance-card">
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🏦" msg="No settlements" />
        ) : (
          <div className="table-wrap">
            <table className="tbl fin-tbl">
              <thead>
                <tr>
                  <th>Settlement</th>
                  <th>Vendor</th>
                  <th className="num">Gross</th>
                  <th className="num">Fee</th>
                  <th className="num">Net Payable</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((s: any) => (
                  <tr key={s.id}>
                    <td>
                      <span className="tx-chip mono">SET-{s.id}</span>
                    </td>
                    <td>
                      <span className="prod-cell">
                        <span className="vendor-dot" aria-hidden>
                          <StoreIcon />
                        </span>
                        <span className="prod-meta">
                          <strong>{s.shop_name || s.vendor_name || `Vendor #${s.vendor_id}`}</strong>
                          <span className="muted" style={{ fontSize: 11 }}>
                            {s.period_from ? `${dt(s.period_from)} → ${dt(s.period_to)}` : 'period n/a'}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="num muted">{money(s.gross_amount)}</td>
                    <td className="num muted">− {money(s.platform_fee)}</td>
                    <td className="num">
                      <span className="net-pay">{money(s.net_payable)}</span>
                    </td>
                    <td>
                      <Badge s={s.status} />
                    </td>
                    <td className="right">
                      {s.status === 'pending' ? (
                        <button className="btn btn-primary btn-sm pay-btn" onClick={() => markPaid(s.id)}>
                          <CheckIcon /> Mark paid
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        title="New Settlement"
        subtitle="Generate a payout for a vendor"
        icon={<FinanceIcon />}
        open={creating}
        onClose={() => setCreating(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary save-btn"
              form="settlement-form"
              disabled={busy || !form.vendor_id || !form.period_from || !form.period_to}
            >
              {busy ? 'Creating…' : 'Create Settlement'}
            </button>
          </>
        }
      >
        <form id="settlement-form" onSubmit={create} className="pf">
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">1</span>
              <div>
                <h4>Vendor</h4>
                <p>Who gets paid</p>
              </div>
            </div>
            <div className="pf-body" style={{ marginBottom: 0 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Vendor *</label>
                <select
                  value={form.vendor_id}
                  onChange={(e) => setForm({ ...form, vendor_id: e.target.value })}
                  required
                >
                  <option value="">Select a vendor…</option>
                  {(vendors || []).map((v: any) => (
                    <option key={v.id} value={v.id}>
                      {v.shop_name || v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">2</span>
              <div>
                <h4>Billing period</h4>
                <p>Orders within this window are settled</p>
              </div>
            </div>
            <div className="pf-body" style={{ marginBottom: 0 }}>
              <div className="form-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Period From *</label>
                  <input
                    type="date"
                    value={form.period_from}
                    onChange={(e) => setForm({ ...form, period_from: e.target.value })}
                    required
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Period To *</label>
                  <input
                    type="date"
                    value={form.period_to}
                    onChange={(e) => setForm({ ...form, period_to: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
          </section>
        </form>
      </Modal>
    </>
  );
}

/* ================= REFUNDS (tab) ================= */
function Refunds() {
  const { data, loading } = useFetch('/admin/finance/refunds');
  const items = Array.isArray(data) ? data : data?.items || [];
  const total = items.reduce((n: number, r: any) => n + (Number(r.amount) || 0), 0);

  return (
    <>
      <div className="grid stats fin-stats">
        <Stat
          icon={<RefundsIcon />}
          label="Total Refunds"
          value={items.length}
          tone="red"
          sub="All refund requests"
        />
        <Stat
          icon={<WalletIcon />}
          label="Refund Value"
          value={money(total)}
          tone="orange"
          sub="Amount returned"
        />
        <Stat
          icon={<ClockIcon />}
          label="Pending"
          value={items.filter((r: any) => r.status === 'pending').length}
          tone="blue"
          sub="Awaiting action"
        />
      </div>

      <div className="card panel finance-card">
        <div className="panel-head">
          <div className="panel-title">
            <span className="panel-ico orange">
              <RefundsIcon />
            </span>
            <div>
              <h3>Refunds</h3>
              <small>Money returned to customers</small>
            </div>
          </div>
          <span className="count-badge">{items.length}</span>
        </div>
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="↩️" msg="No refunds" />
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
