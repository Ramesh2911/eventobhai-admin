import { useState, type FormEvent } from 'react';
import { useFetch, Loading, Empty, Modal, Badge, dt } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  PagesIcon,
  PlusIcon,
  SparklesIcon,
  EditIcon,
  TrashIcon,
  GlobeIcon,
} from '../components/icons';

function slugify(s: string) {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function Pages() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<any[]>('/admin/pages');
  const [editing, setEditing] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  const items = data || [];

  async function remove(p: any) {
    if (!confirm(`Delete page "${p.title}"?`)) return;
    try {
      await api.del(`/admin/pages/${p.id}`);
      toast('Page deleted');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    }
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero pages-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <PagesIcon />
          </span>
          <div>
            <h3>CMS Pages</h3>
            <p>Static pages served on the website — about, policies, landing pages</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {items.length} pages
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <span className="count-pill">
          Showing <strong>{items.length}</strong> page{items.length === 1 ? '' : 's'}
        </span>
        <div className="spacer" />
        <button className="btn btn-accent add-btn" onClick={() => setCreating(true)}>
          <PlusIcon /> New Page
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel pages-card">
        {loading && !data ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="📄" msg="No CMS pages" />
        ) : (
          <div className="table-wrap">
            <table className="tbl pages-tbl">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Slug</th>
                  <th>SEO Title</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="prod-cell">
                        <span className="page-avatar">
                          <PagesIcon />
                        </span>
                        <span className="prod-meta">
                          <strong>{p.title}</strong>
                          {p.seo_keywords ? <span className="muted">{p.seo_keywords}</span> : null}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="slug-chip mono">/{p.slug}</span>
                    </td>
                    <td>
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {p.seo_title || '—'}
                      </span>
                    </td>
                    <td>
                      <Badge s={p.is_published ? 'published' : 'draft'} />
                    </td>
                    <td>
                      <span className="date-cell">{dt(p.updated_at)}</span>
                    </td>
                    <td className="right">
                      <div className="row-actions">
                        <button className="icon-btn edit" title="Edit" onClick={() => setEditing(p)}>
                          <EditIcon />
                        </button>
                        <button className="icon-btn danger" title="Delete" onClick={() => remove(p)}>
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

      <PageForm
        open={creating || !!editing}
        page={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={() => {
          setCreating(false);
          setEditing(null);
          toast('Page saved');
          reload();
        }}
      />
    </>
  );
}

function PageForm({
  open,
  page,
  onClose,
  onSaved,
}: {
  open: boolean;
  page: any | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({});

  const key = page?.id || 'new';
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setForm(
      page
        ? { ...page, is_published: Number(page.is_published) === 1 }
        : {
            title: '',
            slug: '',
            content: '',
            seo_title: '',
            seo_description: '',
            seo_keywords: '',
            is_published: true,
          }
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form, is_published: !!form.is_published };
      if (page?.id) await api.put(`/admin/pages/${page.id}`, body);
      else await api.post('/admin/pages', body);
      onSaved();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const isEdit = !!page?.id;
  const previewSlug = form.slug || slugify(form.title || '');

  return (
    <Modal
      title={isEdit ? 'Edit Page' : 'New Page'}
      subtitle={
        isEdit ? `Editing “${page?.title || ''}”` : 'Create a static page for the website'
      }
      icon={<PagesIcon />}
      open={open}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary save-btn" form="page-form" disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Page'}
          </button>
        </>
      }
    >
      <form id="page-form" onSubmit={submit} className="pf">
        {/* Section 1 — basics */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">1</span>
            <div>
              <h4>Page details</h4>
              <p>Title and public URL</p>
            </div>
          </div>
          <div className="pf-body">
            <div className="form-row">
              <div className="field">
                <label>Title *</label>
                <input
                  className="pf-input"
                  value={form.title || ''}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="e.g. About Us"
                  required
                />
              </div>
              <div className="field">
                <label>Slug *</label>
                <input
                  value={form.slug || ''}
                  onChange={(e) => set('slug', e.target.value)}
                  placeholder="about-us"
                  required
                />
              </div>
            </div>
            {previewSlug ? (
              <small className="pf-hint slug-preview">
                URL: <span className="slug-chip mono">/{previewSlug}</span>
              </small>
            ) : null}
          </div>
        </section>

        {/* Section 2 — content */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">2</span>
            <div>
              <h4>Content (HTML)</h4>
              <p>Headings, paragraphs, lists — raw HTML allowed</p>
            </div>
          </div>
          <div className="pf-body">
            <div className="field" style={{ marginBottom: 0 }}>
              <textarea
                className="pf-content"
                rows={9}
                value={form.content || ''}
                onChange={(e) => set('content', e.target.value)}
                placeholder={'<h2>Heading</h2>\n<p>Your content here…</p>'}
              />
              <small className="pf-hint">{String(form.content || '').length} characters</small>
            </div>
          </div>
        </section>

        {/* Section 3 — SEO */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">3</span>
            <div>
              <h4>SEO</h4>
              <p>How this page appears in search results</p>
            </div>
          </div>
          <div className="pf-body">
            <div className="field">
              <label>SEO title</label>
              <input
                value={form.seo_title || ''}
                onChange={(e) => set('seo_title', e.target.value)}
                placeholder="About EventoBhai — fresh daily essentials"
              />
            </div>
            <div className="field">
              <label>SEO description</label>
              <textarea
                rows={2}
                value={form.seo_description || ''}
                onChange={(e) => set('seo_description', e.target.value)}
                placeholder="Short meta description (150–160 characters)…"
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>SEO keywords</label>
              <input
                value={form.seo_keywords || ''}
                onChange={(e) => set('seo_keywords', e.target.value)}
                placeholder="fresh groceries, daily essentials, online"
              />
            </div>
          </div>
        </section>

        {/* Section 4 — visibility */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">4</span>
            <div>
              <h4>Visibility</h4>
              <p>Publish live or keep as draft</p>
            </div>
          </div>
          <div className="pf-body pf-toggles" style={{ gridTemplateColumns: '1fr' }}>
            <label className={`pf-switch ${form.is_published ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={!!form.is_published}
                onChange={(e) => set('is_published', e.target.checked)}
              />
              <span className="track" aria-hidden>
                <span className="knob" />
              </span>
              <span className="pf-switch-meta">
                <strong>
                  <GlobeIcon /> Published
                </strong>
                <small>Live and reachable at /{previewSlug || 'slug'}</small>
              </span>
            </label>
          </div>
        </section>
      </form>
    </Modal>
  );
}
