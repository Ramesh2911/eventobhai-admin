import { useState, useRef, type FormEvent, type DragEvent } from 'react';
import { useFetch, Badge, Loading, Empty, Modal, money, Pager } from '../components/ui';
import { useApp } from '../app-context';
import { api, qs, uploadFile } from '../lib/api';
import {
  ProductsIcon,
  SearchIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  StarIcon,
  ImageIcon,
  SparklesIcon,
} from '../components/icons';

function stockMeta(qty: number) {
  if (qty <= 0) return { cls: 'out', label: 'Out of stock' };
  if (qty < 10) return { cls: 'low', label: `${qty} left` };
  return { cls: 'ok', label: `${qty} in stock` };
}

export default function Products() {
  const { toast } = useApp();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [creating, setCreating] = useState(false);

  const { data, loading } = useFetch(`/admin/products${qs({ page, search })}`, [page, search]);
  const cats = useFetch<any[]>('/catalog/categories');
  const units = useFetch<any[]>('/catalog/units');

  const items = data?.items || [];
  const pages = data?.pages || 1;
  const total = data?.total ?? 0;

  async function remove(p: any) {
    if (!confirm(`Delete product "${p.name}"?`)) return;
    try {
      await api.del(`/admin/products/${p.id}`);
      toast('Product deleted');
      window.location.reload();
    } catch (e: any) {
      toast(e.message, 'error');
    }
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero products-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <ProductsIcon />
          </span>
          <div>
            <h3>Products</h3>
            <p>Manage catalogue, pricing, stock and visibility</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {Number(total).toLocaleString('en-IN')} products
          </span>
        </div>
      </div>

      {/* ===== TOOLBAR ===== */}
      <div className="toolbar premium">
        <label className="search-box">
          <SearchIcon />
          <input
            placeholder="Search products…"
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
        <button className="btn btn-accent add-btn" onClick={() => setCreating(true)}>
          <PlusIcon /> Add Product
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <div className="card panel products-card">
        {loading ? (
          <Loading />
        ) : !items.length ? (
          <Empty icon="📦" msg="No products yet" />
        ) : (
          <div className="table-wrap">
            <table className="tbl products-tbl">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th className="num">Price</th>
                  <th className="num">Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((p: any) => {
                  const sm = stockMeta(Number(p.stock_qty || 0));
                  return (
                    <tr key={p.id}>
                      <td>
                        <span className="prod-cell">
                          {p.image ? (
                            <img src={p.image} alt="" className="prod-thumb" />
                          ) : (
                            <span className="prod-thumb fallback">
                              <ImageIcon />
                            </span>
                          )}
                          <span className="prod-meta">
                            <strong>{p.name}</strong>
                            <span className="muted mono">{p.slug}</span>
                          </span>
                          {Number(p.is_featured) === 1 ? (
                            <span className="star-badge" title="Featured">
                              <StarIcon />
                            </span>
                          ) : null}
                        </span>
                      </td>
                      <td>
                        <span className="cat-chip">{p.category_name || '—'}</span>
                      </td>
                      <td className="num">
                        <strong className="money-cell">{money(p.price)}</strong>
                        {p.mrp && Number(p.mrp) > Number(p.price) ? (
                          <div className="mrp">MRP {money(p.mrp)}</div>
                        ) : null}
                      </td>
                      <td className="num">
                        <span className={`stock-pill ${sm.cls}`}>{sm.label}</span>
                      </td>
                      <td>
                        <Badge s={p.is_active ? 'active' : 'inactive'} />
                      </td>
                      <td className="right">
                        <div className="row-actions">
                          <button
                            className="icon-btn edit"
                            title="Edit"
                            onClick={() => setEditing(p)}
                          >
                            <EditIcon />
                          </button>
                          <button
                            className="icon-btn danger"
                            title="Delete"
                            onClick={() => remove(p)}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pager page={page} pages={pages} onChange={setPage} />

      <ProductForm
        open={creating || !!editing}
        product={editing}
        categories={cats.data || []}
        units={units.data || []}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={() => {
          setCreating(false);
          setEditing(null);
          toast('Product saved');
          window.location.reload();
        }}
      />
    </>
  );
}

function ProductForm({
  open,
  product,
  categories,
  units,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: any | null;
  categories: any[];
  units: any[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<any>({});

  const key = product?.id || 'new';
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setForm(
      product
        ? { ...product }
        : {
            name: '',
            category_id: categories[0]?.id || '',
            unit_id: units[0]?.id || '',
            price: '',
            mrp: '',
            stock_qty: '',
            description: '',
            image: '',
            is_featured: 0,
            is_active: 1,
          }
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        ...form,
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : null,
        stock_qty: Number(form.stock_qty || 0),
        category_id: Number(form.category_id),
        unit_id: Number(form.unit_id),
        is_featured: Number(form.is_featured) || 0,
        is_active: form.is_active === 0 ? 0 : 1,
      };
      if (product?.id) await api.put(`/admin/products/${product.id}`, body);
      else await api.post('/admin/products', body);
      onSaved();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const isEdit = !!product?.id;
  const preview = String(form.image || '').trim();

  return (
    <Modal
      title={isEdit ? 'Edit Product' : 'Add New Product'}
      subtitle={
        isEdit
          ? `Updating “${product?.name || ''}”`
          : 'Fill in the details to list a product in the catalogue'
      }
      icon={isEdit ? <EditIcon /> : <PlusIcon />}
      open={open}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary save-btn" form="product-form" disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="pf">
        {/* Section 1 — Basic info */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">1</span>
            <div>
              <h4>Basic information</h4>
              <p>Name, category and unit</p>
            </div>
          </div>
          <div className="pf-body">
            <div className="field">
              <label>Product name *</label>
              <input
                className="pf-input"
                value={form.name || ''}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Fresh Farm Milk"
                required
              />
            </div>
            <div className="form-row">
              <div className="field">
                <label>Category *</label>
                <select value={form.category_id || ''} onChange={(e) => set('category_id', e.target.value)} required>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Unit *</label>
                <select value={form.unit_id || ''} onChange={(e) => set('unit_id', e.target.value)} required>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.shortcode})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                rows={3}
                value={form.description || ''}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Short description shown on the product page…"
              />
            </div>
          </div>
        </section>

        {/* Section 2 — Pricing & stock */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">2</span>
            <div>
              <h4>Pricing & inventory</h4>
              <p>Selling price, MRP and available stock</p>
            </div>
          </div>
          <div className="pf-body">
            <div className="form-row">
              <div className="field">
                <label>Selling price ₹ *</label>
                <div className="pf-money">
                  <span className="rupee">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price ?? ''}
                    onChange={(e) => set('price', e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label>MRP ₹</label>
                <div className="pf-money">
                  <span className="rupee">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.mrp ?? ''}
                    onChange={(e) => set('mrp', e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
            <div className="field">
              <label>Stock quantity</label>
              <input
                type="number"
                min="0"
                value={form.stock_qty ?? ''}
                onChange={(e) => set('stock_qty', e.target.value)}
                placeholder="0"
              />
              <small className="pf-hint">Below 10 units the product shows a low-stock warning in the list.</small>
            </div>
          </div>
        </section>

        {/* Section 3 — Image */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">3</span>
            <div>
              <h4>Product image</h4>
              <p>Upload a photo — JPG, PNG, WebP or GIF up to 5 MB</p>
            </div>
          </div>
          <div className="pf-body">
            <ImageUploader
              value={preview}
              busy={uploading}
              onBusy={setUploading}
              onUploaded={(url) => set('image', url)}
              onClear={() => set('image', '')}
              onError={toast}
            />
          </div>
        </section>

        {/* Section 4 — Visibility */}
        <section className="pf-section">
          <div className="pf-head">
            <span className="pf-num">4</span>
            <div>
              <h4>Visibility</h4>
              <p>Control how the product appears in the store</p>
            </div>
          </div>
          <div className="pf-body pf-toggles">
            <label className={`pf-switch ${Number(form.is_featured) === 1 ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={Number(form.is_featured) === 1}
                onChange={(e) => set('is_featured', e.target.checked ? 1 : 0)}
              />
              <span className="track" aria-hidden>
                <span className="knob" />
              </span>
              <span className="pf-switch-meta">
                <strong>
                  <StarIcon /> Featured
                </strong>
                <small>Highlight on homepage & banners</small>
              </span>
            </label>
            <label className={`pf-switch ${Number(form.is_active ?? 1) === 1 ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={Number(form.is_active ?? 1) === 1}
                onChange={(e) => set('is_active', e.target.checked ? 1 : 0)}
              />
              <span className="track" aria-hidden>
                <span className="knob" />
              </span>
              <span className="pf-switch-meta">
                <strong>Active</strong>
                <small>Visible & purchasable in the store</small>
              </span>
            </label>
          </div>
        </section>
      </form>
    </Modal>
  );
}

const MAX_MB = 5;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function ImageUploader({
  value,
  busy,
  onBusy,
  onUploaded,
  onClear,
  onError,
}: {
  value: string;
  busy: boolean;
  onBusy: (b: boolean) => void;
  onUploaded: (url: string) => void;
  onClear: () => void;
  onError: (msg: string, kind?: 'ok' | 'error' | 'warn') => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (!OK_TYPES.includes(file.type)) {
      onError('Only JPEG, PNG, WebP or GIF images are allowed', 'error');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      onError(`Image must be under ${MAX_MB} MB`, 'error');
      return;
    }
    onBusy(true);
    try {
      const res = await uploadFile<{ url: string }>('/admin/uploads/products', file);
      if (res?.url) {
        onUploaded(res.url);
        onError('Image uploaded', 'ok');
      }
    } catch (e: any) {
      onError(e.message || 'Upload failed', 'error');
    } finally {
      onBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDrag(false);
    if (busy) return;
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div
      className={`dropzone ${drag ? 'drag' : ''} ${busy ? 'busy' : ''} ${value ? 'has' : ''}`}
      onClick={() => !busy && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !busy) inputRef.current?.click();
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={OK_TYPES.join(',')}
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {busy ? (
        <div className="dz-inner">
          <span className="dz-spinner" aria-hidden />
          <strong>Uploading…</strong>
          <small>Hang tight, saving your image</small>
        </div>
      ) : value ? (
        <div className="dz-inner has-img">
          <img src={value} alt="" />
          <div className="dz-actions">
            <button
              type="button"
              className="dz-btn replace"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
              Replace
            </button>
            <button
              type="button"
              className="dz-btn remove"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
            >
              Remove
            </button>
          </div>
          <span className="dz-hint">Click or drop a new file to replace</span>
        </div>
      ) : (
        <div className="dz-inner">
          <span className="dz-ico">
            <ImageIcon />
          </span>
          <strong>
            Drop image here or <span className="dz-browse">browse</span>
          </strong>
          <small>Supports JPG, PNG, WebP, GIF · max {MAX_MB} MB</small>
        </div>
      )}
    </div>
  );
}
