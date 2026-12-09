import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { useApp } from '../app-context';

export function useFetch<T = any>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const { toast } = useApp();

  useEffect(() => {
    if (!path) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    api
      .get<T>(path)
      .then((d) => {
        if (alive) {
          setData(d);
          setError(null);
        }
      })
      .catch((e) => {
        if (alive) {
          setError(e.message);
          toast(e.message, 'error');
        }
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, version, ...deps]);

  // Re-fetch from the server (keeps old data visible until new data arrives)
  const reload = () => setVersion((v) => v + 1);

  return { data, loading, error, reload };
}

export function Loading() {
  return (
    <div className="loading">
      <div className="spinner" /> Loading…
    </div>
  );
}

export function Empty({ icon = '📭', msg = 'No data found' }: { icon?: string; msg?: string }) {
  return (
    <div className="empty">
      <div className="big">{icon}</div>
      <div style={{ fontWeight: 700 }}>{msg}</div>
    </div>
  );
}

export function Stat({
  icon,
  label,
  value,
  tone = '',
  sub,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  tone?: string;
  sub?: ReactNode;
}) {
  return (
    <div className={`stat ${tone}`}>
      <div className={`ico ${tone}`}>{icon}</div>
      <div className="stat-body">
        <div className="lbl">{label}</div>
        <div className="val">{value}</div>
        {sub ? <div className="sub">{sub}</div> : null}
      </div>
      <span className="stat-glow" aria-hidden />
    </div>
  );
}

export function Badge({ s }: { s: string }) {
  const v = (s || '').toLowerCase();
  let cls = 'gray';
  if (['delivered', 'completed', 'active', 'paid', 'approved', 'settled', 'published', 'accepted', 'resolved', 'success'].includes(v)) cls = 'green';
  else if (['pending', 'processing', 'packed', 'confirmed', 'in_progress', 'scheduled', 'open'].includes(v)) cls = 'orange';
  else if (['cancelled', 'rejected', 'failed', 'refunded', 'cancelled_by_customer', 'expired', 'inactive', 'blocked'].includes(v)) cls = 'red';
  else if (['assigned', 'picked_up', 'shipped', 'in_transit', 'out_for_delivery', 'draft'].includes(v)) cls = 'blue';
  else if (['vendor_packing', 'replacement', 'disputed'].includes(v)) cls = 'purple';
  return <span className={`badge ${cls}`}>{s}</span>;
}

export function Modal({
  title,
  open,
  onClose,
  children,
  footer,
  wide,
  icon,
  subtitle,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  icon?: ReactNode;
  subtitle?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${wide ? 'wide' : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="modal-head">
          <div className="modal-head-left">
            {icon ? <span className="modal-ico">{icon}</span> : null}
            <div>
              <h3>{title}</h3>
              {subtitle ? <p className="modal-sub">{subtitle}</p> : null}
            </div>
          </div>
          <button className="x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Toaster() {
  const { toasts } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind === 'ok' ? '' : t.kind}`}>
          {t.kind === 'error' ? '⚠️' : t.kind === 'warn' ? '⚠️' : '✅'} {t.msg}
        </div>
      ))}
    </div>
  );
}

export function Pager({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex between mt">
      <span className="muted" style={{ fontWeight: 700, fontSize: 12 }}>
        Page {page} of {pages}
      </span>
      <div className="flex">
        <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ← Prev
        </button>
        <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  );
}

export function money(n: unknown) {
  let raw: unknown = n;
  if (raw && typeof raw === 'object') raw = (raw as any).amount ?? (raw as any).total ?? 0;
  const v = Number(raw);
  if (!Number.isFinite(v)) return '₹0';
  return `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function dt(v: unknown) {
  if (!v) return '—';
  try {
    return new Date(String(v)).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(v);
  }
}
