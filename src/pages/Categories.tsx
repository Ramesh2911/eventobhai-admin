import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty, Modal } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  CategoriesIcon,
  PlusIcon,
  SparklesIcon,
  EditIcon,
  TrashIcon,
} from '../components/icons';

const EMPTY = { name: '', slug: '', parent_id: '', seo_title: '', seo_description: '', is_active: 1 };

function slugify(s: string) {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function initials(name: string) {
  return String(name || '?')
    .split(' ')
    .map((w) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Categories() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/categories');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({ ...EMPTY });
  const [busy, setBusy] = useState(false);

  const items = data || [];

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY });
    setOpen(true);
  }

  function openEdit(c: any) {
    setEditing(c);
    setForm({
      name: c.name || '',
      slug: c.slug || '',
      parent_id: c.parent_id ? String(c.parent_id) : '',
      seo_title: c.seo_title || '',
      seo_description: c.seo_description || '',
      is_active: Number(c.is_active ?? 1) === 1 ? 1 : 0,
    });
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setEditing(null);
    setForm({ ...EMPTY });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body: any = {
        name: form.name,
        slug: form.slug || undefined,
        parent_id: form.parent_id ? Number(form.parent_id) : null,
        seo_title: form.seo_title || undefined,
        seo_description: form.seo_description || undefined,
      };
      if (editing) {
        body.is_active = Number(form.is_active) === 1 ? 1 : 0;
        await api.put(`/admin/categories/${editing.id}`, body);
        toast('Category updated');
      } else {
        await api.post('/admin/categories', body);
        toast('Category created');
      }
      close();
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: any) {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.del(`/admin/categories/${c.id}`);
      toast('Category deleted');
      reload();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  }

  const previewSlug = form.slug || slugify(form.name);
  const modalOpen = open;
  const parentOptions = items.filter((c: any) => !editing || Number(c.id) !== Number(editing.id));

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero categories-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <CategoriesIcon />
          </span>
          <div>
            <h3>Categories</h3>
            <p>Organise the catalogue into browsable product groups</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} categories
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <span className="count-pill">
          Showing <strong>{items.length}</strong> categor{items.length === 1 ? 'y' : 'ies'}
        </span>
        <div className="spacer" />
        <button className="btn btn-accent add-btn" onClick={openCreate}>
          <PlusIcon /> Add Category
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel categories-card">
        {loading && !data ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="🗂️" msg="No categories yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl categories-tbl">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Parent</th>
                  <th className="num">Products</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((c: any) => (
                  <tr key={c.id}>
                    <td>
                      <span className="prod-cell">
                        <span className="cat-avatar">{initials(c.name)}</span>
                        <span className="prod-meta">
                          <strong>{c.name}</strong>
                          {c.seo_title ? <span className="muted">{c.seo_title}</span> : null}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="slug-chip mono">/{c.slug}</span>
                    </td>
                    <td>
                      {c.parent_name ? (
                        <span className="cat-chip">{c.parent_name}</span>
                      ) : (
                        <span className="muted">— root —</span>
                      )}
                    </td>
                    <td className="num">
                      <span className="count-badge">{c.product_count ?? 0}</span>
                    </td>
                    <td>
                      <span className={`badge ${c.is_active ? 'green' : 'red'}`}>
                        {c.is_active ? 'active' : 'inactive'}
                      </span>
                    </td>
                    <td className="right">
                      <div className="row-actions">
                        <button className="icon-btn edit" title="Edit" onClick={() => openEdit(c)}>
                          <EditIcon />
                        </button>
                        <button className="icon-btn danger" title="Delete" onClick={() => remove(c)}>
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== CREATE / EDIT MODAL ===== */}
      <Modal
        title={editing ? 'Edit Category' : 'Add Category'}
        subtitle={
          editing
            ? `Updating “${editing.name}”`
            : 'Create a new product group for the storefront'
        }
        icon={<CategoriesIcon />}
        open={modalOpen}
        onClose={close}
        footer={
          <>
            <button className="btn btn-ghost" onClick={close}>
              Cancel
            </button>
            <button className="btn btn-primary save-btn" form="cat-form" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="cat-form" onSubmit={submit} className="pf">
          {/* Section 1 — basics */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">1</span>
              <div>
                <h4>Category details</h4>
                <p>Name, URL slug and hierarchy</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="field">
                <label>Name *</label>
                <input
                  className="pf-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Fresh Vegetables"
                  required
                />
              </div>
              <div className="field">
                <label>Slug (auto if empty)</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="fresh-vegetables"
                />
                {previewSlug ? (
                  <small className="pf-hint slug-preview">
                    URL: <span className="slug-chip mono">/{previewSlug}</span>
                  </small>
                ) : null}
              </div>
              <div className="field">
                <label>Parent category</label>
                <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
                  <option value="">— None (top-level) —</option>
                  {parentOptions.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section 2 — SEO */}
          <section className="pf-section">
            <div className="pf-head">
              <span className="pf-num">2</span>
              <div>
                <h4>SEO</h4>
                <p>How this category appears in search results</p>
              </div>
            </div>
            <div className="pf-body">
              <div className="field">
                <label>SEO title</label>
                <input
                  value={form.seo_title}
                  onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                  placeholder="Buy fresh vegetables online — EventoBhai"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>SEO description</label>
                <textarea
                  rows={3}
                  value={form.seo_description}
                  onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                  placeholder="Short meta description (150–160 characters)…"
                />
                <small className="pf-hint">{form.seo_description.length}/160 characters</small>
              </div>
            </div>
          </section>

          {/* Section 3 — status (edit only) */}
          {editing ? (
            <section className="pf-section">
              <div className="pf-head">
                <span className="pf-num">3</span>
                <div>
                  <h4>Status</h4>
                  <p>Show or hide this category in the store</p>
                </div>
              </div>
              <div className="pf-body pf-toggles" style={{ gridTemplateColumns: '1fr' }}>
                <label className={`pf-switch ${Number(form.is_active) === 1 ? 'on' : ''}`}>
                  <input
                    type="checkbox"
                    checked={Number(form.is_active) === 1}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
                  />
                  <span className="track" aria-hidden>
                    <span className="knob" />
                  </span>
                  <span className="pf-switch-meta">
                    <strong>Active</strong>
                    <small>Visible &amp; browsable in the storefront</small>
                  </span>
                </label>
              </div>
            </section>
          ) : null}
        </form>
      </Modal>
    </>
  );
}
