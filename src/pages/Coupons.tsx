import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty, Modal, Badge, money, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  CouponsIcon,
  PlusIcon,
  SparklesIcon,
  ClockIcon,
  WalletIcon,
} from '../components/icons';

export default function Coupons() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/coupons');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    value: '',
    min_order: '',
    max_discount: '',
    usage_limit: '',
    starts_at: '',
    ends_at: '',
  });
  const [busy, setBusy] = useState(false);

  const items = data || [];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/coupons', {
        ...form,
        value: Number(form.value),
        min_order: Number(form.min_order || 0),
        max_discount: form.max_discount ? Number(form.max_discount) : null,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
        starts_at: form.starts_at || null,
        ends_at: form.ends_at || null,
      });
      toast('Coupon created');
      setOpen(false);
      setForm({
        code: '',
        type: 'percent',
        value: '',
        min_order: '',
        max_discount: '',
        usage_limit: '',
        starts_at: '',
        ends_at: '',
      });
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero coupons-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <CouponsIcon />
          </span>
          <div>
            <h3>Coupons</h3>
            <p>Discount codes for checkout — percent or flat, with limits & validity</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} coupons
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <span className="count-pill">
          Showing <strong>{items.length}</strong> coupon{items.length === 1 ? '' : 's'}
        </span>
        <div className="spacer" />
        <button className="btn btn-accent add-btn" onClick={() => setOpen(true)}>
          <PlusIcon /> New Coupon
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel coupons-card">
        {loading && !data ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🎟️" msg="No coupons yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl coupons-tbl">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th className="num">Min Order</th>
                  <th>Usage</th>
                  <th>Validity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => {
                  const used = c.used_count ?? 0;
                  const limit = c.usage_limit ?? null;
                  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : null;
                  return (
                    <tr key={c.id}>
                      <td>
                        <span className="coupon-code">{c.code}</span>
                      </td>
                      <td>
                        <span className={`disc-pill ${c.type}`}>
                          {c.type === 'percent' ? `${c.value}% OFF` : `${money(c.value)} OFF`}
                        </span>
                        {c.max_discount ? (
                          <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>
                            up to {money(c.max_discount)}
                          </span>
                        ) : null}
                      </td>
                      <td className="num">{money(c.min_order)}</td>
                      <td>
                        <div className="usage-cell">
                          <span className="usage-num">
                            <strong>{used}</strong>
                            {limit ? ` / ${limit}` : ''}
                          </span>
                          <span className="usage-bar" aria-hidden>
                            <span
                              className={`usage-fill ${pct !== null && pct >= 90 ? 'hot' : ''}`}
                              style={{ width: `${pct ?? (used ? 100 : 0)}%` }}
                            />
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="date-cell">
                          <ClockIcon />
                          {dt(c.starts_at)} → {dt(c.ends_at)}
                        </span>
                      </td>
                      <td>
                        <Badge s={c.is_active ? 'active' : 'inactive'} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== NEW COUPON MODAL ===== */}
      <Modal
        title="New Coupon"
        subtitle="Create a discount code for checkout"
        icon={<CouponsIcon />}
        open={open}
        onClose={() => setOpen(false)}
        wide
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary save-btn" form="coupon-form" disabled={busy}>
              {busy ? 'Creating…' : 'Create Coupon'}
            </button>
          </>
        }
      >
        <form id="coupon-form" onSubmit={submit} className="pf">
          {/* 1 — code & type */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">1</span>
              <div>
                <h4>Code & type</h4>
                <p>What customers type at checkout</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="field">
                <label>Coupon Code *</label>
                <input
                  className="pf-input coupon-input"
                  value={form.code}
                  onChange={(e) => set('code', e.target.value.toUpperCase())}
                  placeholder="WELCOME10"
                  required
                />
                <small className="pf-hint">Letters & numbers only — customers will enter this at checkout.</small>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Discount type</label>
                <div className="pos-chips" role="radiogroup" aria-label="Discount type">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.type === 'percent'}
                    className={`chip ${form.type === 'percent' ? 'on' : ''}`}
                    onClick={() => set('type', 'percent')}
                  >
                    <SparklesIcon /> Percent %
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.type === 'flat'}
                    className={`chip ${form.type === 'flat' ? 'on' : ''}`}
                    onClick={() => set('type', 'flat')}
                  >
                    <WalletIcon /> Flat ₹
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2 — value */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">2</span>
              <div>
                <h4>Discount value</h4>
                <p>How much the customer saves</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="form-row">
                <div className="field">
                  <label>Value *</label>
                  <div className="money-like">
                    <span className="rupee ico">{form.type === 'percent' ? '%' : '₹'}</span>
                    <input
                      type="number"
                      min={1}
                      value={form.value}
                      onChange={(e) => set('value', e.target.value)}
                      placeholder={form.type === 'percent' ? '10' : '50'}
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Min Order ₹</label>
                  <div className="money-like">
                    <span className="rupee ico">₹</span>
                    <input
                      type="number"
                      min={0}
                      value={form.min_order}
                      onChange={(e) => set('min_order', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
              {/* live preview */}
              {form.value ? (
                <div className="coupon-preview" aria-hidden>
                  <span className="cp-notch left" />
                  <span className="cp-body">
                    <strong className="cp-code">{form.code || 'YOURCODE'}</strong>
                    <span className="cp-off">
                      {form.type === 'percent' ? `${form.value}% OFF` : `${money(Number(form.value) || 0)} OFF`}
                    </span>
                  </span>
                  <span className="cp-notch right" />
                </div>
              ) : null}
            </div>
          </section>

          {/* 3 — limits */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">3</span>
              <div>
                <h4>Limits</h4>
                <p>Cap the savings and total redemptions</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="form-row">
                <div className="field">
                  <label>Max Discount ₹</label>
                  <div className="money-like">
                    <span className="rupee ico">₹</span>
                    <input
                      type="number"
                      min={0}
                      value={form.max_discount}
                      onChange={(e) => set('max_discount', e.target.value)}
                      placeholder="e.g. 200"
                    />
                  </div>
                  <small className="pf-hint">Leave blank for no cap.</small>
                </div>
                <div className="field">
                  <label>Usage Limit</label>
                  <input
                    type="number"
                    min={1}
                    value={form.usage_limit}
                    onChange={(e) => set('usage_limit', e.target.value)}
                    placeholder="e.g. 100"
                  />
                  <small className="pf-hint">Total redemptions allowed.</small>
                </div>
              </div>
            </div>
          </section>

          {/* 4 — validity */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">4</span>
              <div>
                <h4>Validity window</h4>
                <p>When the coupon can be used</p>
              </div>
            </div>
            <div className="pf-body" style={{ marginBottom: 0 }}>
              <div className="form-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Starts</label>
                  <input
                    type="date"
                    value={form.starts_at}
                    onChange={(e) => set('starts_at', e.target.value)}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Ends</label>
                  <input
                    type="date"
                    value={form.ends_at}
                    onChange={(e) => set('ends_at', e.target.value)}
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
