import { useEffect, useState } from 'react';
import { useFetch, Loading } from '../components/ui';
import { useApp } from '../app-context';
import { api } from '../lib/api';
import {
  SettingsIcon,
  SparklesIcon,
  GlobeIcon,
  FinanceIcon,
  PaletteIcon,
} from '../components/icons';

const GROUPS: {
  group: string;
  hint: string;
  Icon: any;
  tone: string;
  keys: { key: string; label: string; type?: string; hint?: string }[];
}[] = [
  {
    group: 'General',
    hint: 'Brand, support and contact details',
    Icon: GlobeIcon,
    tone: 'green',
    keys: [
      { key: 'site_name', label: 'Site Name', hint: 'Shown in the header & title bar' },
      { key: 'tagline', label: 'Tagline', hint: 'Short slogan under the logo' },
      { key: 'support_phone', label: 'Support Phone' },
      { key: 'support_email', label: 'Support Email' },
      { key: 'whatsapp_number', label: 'WhatsApp Number', hint: 'With country code, e.g. 919999999999' },
    ],
  },
  {
    group: 'Finance',
    hint: 'Fees, advance and payout rules',
    Icon: FinanceIcon,
    tone: 'orange',
    keys: [
      { key: 'advance_percent', label: 'Advance %', type: 'number', hint: 'Customer pays upfront' },
      { key: 'platform_fee_percent', label: 'Platform Fee %', type: 'number' },
      { key: 'delivery_fee', label: 'Delivery Fee ₹', type: 'number' },
      { key: 'settlement_cycle_days', label: 'Settlement Cycle (days)', type: 'number' },
    ],
  },
  {
    group: 'Branding',
    hint: 'Colors and logo for the website',
    Icon: PaletteIcon,
    tone: 'purple',
    keys: [
      { key: 'primary_color', label: 'Primary Color', type: 'color' },
      { key: 'accent_color', label: 'Accent Color', type: 'color' },
      { key: 'logo_url', label: 'Logo URL' },
    ],
  },
];

export default function Settings() {
  const { toast } = useApp();
  const { data, loading } = useFetch<any[]>('/admin/settings');
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (Array.isArray(data)) {
      const map: Record<string, string> = {};
      data.forEach((r) => (map[r.key] = r.value ?? ''));
      setForm(map);
    }
  }, [data]);

  async function save() {
    setBusy(true);
    try {
      const settings = Object.entries(form).map(([key, value]) => ({
        key,
        value: String(value ?? ''),
        group: 'general',
      }));
      await api.put('/admin/settings/bulk', { settings });
      toast('Settings saved');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) return <Loading />;

  const dirty = 0;

  return (
    <>
      {/* ===== HERO ===== */}
      <div className="page-hero settings-hero">
        <span className="ph-blob b1" aria-hidden />
        <span className="ph-blob b2" aria-hidden />
        <div className="ph-left">
          <span className="ph-ico">
            <SettingsIcon />
          </span>
          <div>
            <h3>Site Settings</h3>
            <p>Global configuration — contact, finance and branding</p>
          </div>
        </div>
        <div className="ph-right">
          <span className="ph-chip green">
            <SparklesIcon /> {GROUPS.reduce((n, g) => n + g.keys.length, 0)} settings
          </span>
        </div>
      </div>

      <div className="grid settings-grid">
        {GROUPS.map((g) => (
          <div className="card panel settings-group" key={g.group}>
            <div className="panel-head">
              <div className="panel-title">
                <span className={`panel-ico ${g.tone}`}>
                  <g.Icon />
                </span>
                <div>
                  <h3>{g.group}</h3>
                  <small>{g.hint}</small>
                </div>
              </div>
            </div>
            <div className="settings-body">
              {g.keys.map((k) => (
                <div className="field" key={k.key}>
                  <label>
                    {k.label} <span className="mono muted">{k.key}</span>
                  </label>
                  {k.type === 'color' ? (
                    <div className="color-field">
                      <span
                        className="color-swatch"
                        style={{ background: form[k.key] || '#1b5e20' }}
                        aria-hidden
                      />
                      <input
                        type="color"
                        value={form[k.key] || '#1b5e20'}
                        onChange={(e) => setForm({ ...form, [k.key]: e.target.value })}
                      />
                      <input
                        className="color-hex"
                        value={form[k.key] ?? ''}
                        onChange={(e) => setForm({ ...form, [k.key]: e.target.value })}
                        placeholder="#1b5e20"
                      />
                    </div>
                  ) : (
                    <input
                      type={k.type || 'text'}
                      value={form[k.key] ?? ''}
                      onChange={(e) => setForm({ ...form, [k.key]: e.target.value })}
                      placeholder={form[k.key] === undefined ? 'not set' : ''}
                    />
                  )}
                  {k.hint ? <small className="pf-hint">{k.hint}</small> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ===== STICKY SAVE BAR ===== */}
      <div className="save-bar">
        <div className="save-bar-info">
          <span className="save-bar-ico">
            <SettingsIcon />
          </span>
          <div>
            <strong>{dirty ? `${dirty} unsaved changes` : 'Settings ready'}</strong>
            <small>Changes go live on the website within a minute.</small>
          </div>
        </div>
        <button className="btn btn-primary save-btn" onClick={save} disabled={busy}>
          {busy ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </>
  );
}
