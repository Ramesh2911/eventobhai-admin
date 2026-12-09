import { useState } from 'react';
import { useFetch, Loading, Empty, money, dt, Badge } from '../components/ui';
import {
  ReportsIcon,
  SparklesIcon,
  StoreIcon,
  CategoriesIcon,
  MapPinIcon,
  FinanceIcon,
} from '../components/icons';

const TABS = [
  { key: 'vendor-sales', label: 'Vendor Sales', Icon: StoreIcon },
  { key: 'category-demand', label: 'Category Demand', Icon: CategoriesIcon },
  { key: 'area-demand', label: 'Area Demand', Icon: MapPinIcon },
  { key: 'settlement', label: 'Settlement', Icon: FinanceIcon },
  { key: 'performance', label: 'Performance', Icon: SparklesIcon },
];

const label = (k: string) => k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function Reports() {
  const [tab, setTab] = useState('vendor-sales');
  const { data, loading } = useFetch(`/admin/reports/${tab}`, [tab]);

  const rows: any[] = Array.isArray(data)
    ? data
    : data?.items || data?.rows || Object.values(data || {}).find(Array.isArray) || [];
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const active = TABS.find((t) => t.key === tab) || TABS[0];

  function renderCell(c: string, r: any) {
    if (r[c] === null || r[c] === undefined) return '—';
    if (
      typeof r[c] === 'number' &&
      /amount|sales|revenue|total|value|gmv|fee|payable|profit|commission/i.test(c)
    )
      return <span className="amount-cell">{money(r[c])}</span>;
    if (/_at$|date/i.test(c)) return <span className="date-cell">{dt(r[c])}</span>;
    if (/status/i.test(c)) return <Badge s={String(r[c])} />;
    if (typeof r[c] === 'number') return <strong className="num-cell">{r[c]}</strong>;
    return String(r[c]);
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero reports-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <ReportsIcon />
          </span>
          <div>
            <h3>Reports</h3>
            <p>Sales, demand, settlements & performance — switch views below</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {rows.length} rows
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

      {/* ===== REPORT TABLE ===== */}
      <div className="card panel reports-card">
        <div className="panel-head">
          <div className="panel-title">
            <span className="panel-ico green">
              <active.Icon />
            </span>
            <div>
              <h3>{active.label}</h3>
              <small>{loading ? 'Loading report…' : `${rows.length} row${rows.length === 1 ? '' : 's'} in this report`}</small>
            </div>
          </div>
          <span className="count-badge">{rows.length}</span>
        </div>
        {loading ? (
          <Loading />
        ) : !rows.length ? (
          <Empty icon="📈" msg="No report data yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl reports-tbl">
              <thead>
                <tr>
                  <th className="row-idx">#</th>
                  {cols.map((c) => (
                    <th key={c}>{label(c)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="row-idx">
                      <span className="rank-chip">{i + 1}</span>
                    </td>
                    {cols.map((c) => (
                      <td key={c}>{renderCell(c, r)}</td>
                    ))}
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
