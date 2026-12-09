import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  MenusIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  LinkIcon,
  GlobeIcon,
} from '../components/icons';

const POSITIONS = [
  { key: 'header', label: 'Header Menu', hint: 'Top navigation on desktop', Icon: GlobeIcon },
  { key: 'footer', label: 'Footer Menu', hint: 'Links in the site footer', Icon: LinkIcon },
  { key: 'mobile', label: 'Mobile Menu', hint: 'Hamburger menu on phones', Icon: MenusIcon },
] as const;

export default function Menus() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/menus');
  const [form, setForm] = useState({ label: '', url: '', position: 'header', sort_order: 0 });
  const [busy, setBusy] = useState(false);

  const items = data || [];
  const grouped: Record<string, any[]> = {
    header: items.filter((m) => m.position === 'header'),
    footer: items.filter((m) => m.position === 'footer'),
    mobile: items.filter((m) => m.position === 'mobile'),
  };

  async function add(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/menus', { ...form, sort_order: Number(form.sort_order) });
      toast('Menu item added');
      setForm({ label: '', url: '', position: form.position, sort_order: 0 });
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm('Delete this menu item?')) return;
    try {
      await api.del(`/admin/menus/${id}`);
      toast('Deleted');
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero menus-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <MenusIcon />
          </span>
          <div>
            <h3>Menus</h3>
            <p>Navigation links shown in the website header, footer and mobile menu</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} links
          </span>
        </div>
      </div>

      <div className="grid two menus-grid">
        {/* ===== ADD FORM ===== */}
        <div className="card panel">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico green">
                <PlusIcon />
              </span>
              <div>
                <h3>Add menu item</h3>
                <small>New link for the navigation</small>
              </div>
            </div>
          </div>
          <div className="pf-body" style={{ padding: 18 }}>
            <form onSubmit={add}>
              <div className="field">
                <label>Label *</label>
                <input
                  className="pf-input"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g. About Us"
                  required
                />
              </div>
              <div className="field">
                <label>URL *</label>
                <div className="money-like">
                  <span className="rupee ico">
                    <LinkIcon />
                  </span>
                  <input
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    placeholder="/about-us"
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label>Position</label>
                <div className="pos-chips" role="radiogroup" aria-label="Menu position">
                  {POSITIONS.map((p) => (
                    <button
                      type="button"
                      key={p.key}
                      role="radio"
                      aria-checked={form.position === p.key}
                      className={`chip ${form.position === p.key ? 'on' : ''}`}
                      onClick={() => setForm({ ...form, position: p.key })}
                    >
                      <p.Icon />
                      {p.key}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Sort order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                />
                <small className="pf-hint">Lower numbers appear first in the menu.</small>
              </div>
              <button className="btn btn-primary save-btn" disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Adding…' : '+ Add to Menu'}
              </button>
            </form>
          </div>
        </div>

        {/* ===== GROUPED LISTS ===== */}
        <div className="menus-list">
          {loading && !data ? (
            <Loading />
          ) : !items.length ? (
            <div className="card panel">
              <Empty icon="🧭" msg="No menu items yet" />
            </div>
          ) : (
            POSITIONS.map(({ key, label, hint, Icon }) => (
              <div className="card panel menu-group" key={key}>
                <div className="panel-head">
                  <div className="panel-title">
                    <span className="panel-ico orange">
                      <Icon />
                    </span>
                    <div>
                      <h3>{label}</h3>
                      <small>{hint}</small>
                    </div>
                  </div>
                  <span className="count-badge">{grouped[key].length}</span>
                </div>
                {grouped[key].length ? (
                  <ul className="menu-rows">
                    {grouped[key]
                      .slice()
                      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
                      .map((m) => (
                        <li key={m.id}>
                          <span className="menu-drag" aria-hidden>
                            ⠿
                          </span>
                          <span className="menu-meta">
                            <strong>{m.label}</strong>
                            <span className="slug-chip mono">{m.url}</span>
                          </span>
                          <span className="menu-sort">#{m.sort_order ?? 0}</span>
                          <button className="icon-btn danger" title="Delete" onClick={() => remove(m.id)}>
                            <TrashIcon />
                          </button>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="menu-empty">Empty — add links with the form</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
