import { useEffect, useState, type ComponentType, type SVGProps } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../app-context';
import { Toaster } from '../components/ui';
import logo from '../assets/eventoBhai.jpeg';
import {
  DashboardIcon,
  OrdersIcon,
  ProductsIcon,
  CategoriesIcon,
  CustomersIcon,
  VendorsIcon,
  PagesIcon,
  MenusIcon,
  SettingsIcon,
  CouponsIcon,
  CampaignsIcon,
  NotificationsIcon,
  FinanceIcon,
  RefundsIcon,
  ReportsIcon,
  ComplaintsIcon,
  SubadminsIcon,
  LogoutIcon,
  ClockIcon,
  MenuIcon,
} from '../components/icons';

type IconCmp = ComponentType<SVGProps<SVGSVGElement>>;

const NAV: { label: string; items: { to: string; Icon: IconCmp; label: string }[] }[] = [
  {
    label: 'Overview',
    items: [{ to: '/', Icon: DashboardIcon, label: 'Dashboard' }],
  },
  {
    label: 'Commerce',
    items: [
      { to: '/orders', Icon: OrdersIcon, label: 'Orders' },
      { to: '/products', Icon: ProductsIcon, label: 'Products' },
      { to: '/categories', Icon: CategoriesIcon, label: 'Categories' },
      { to: '/customers', Icon: CustomersIcon, label: 'Customers' },
      { to: '/vendors', Icon: VendorsIcon, label: 'Vendors' },
    ],
  },
  {
    label: 'Website CMS',
    items: [
      { to: '/pages', Icon: PagesIcon, label: 'Pages' },
      { to: '/menus', Icon: MenusIcon, label: 'Menus' },
      { to: '/settings', Icon: SettingsIcon, label: 'Settings' },
    ],
  },
  {
    label: 'Growth',
    items: [
      { to: '/coupons', Icon: CouponsIcon, label: 'Coupons' },
      { to: '/campaigns', Icon: CampaignsIcon, label: 'Campaigns' },
      { to: '/notifications', Icon: NotificationsIcon, label: 'Notifications' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/finance', Icon: FinanceIcon, label: 'Finance' },
      { to: '/refunds', Icon: RefundsIcon, label: 'Refunds' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/reports', Icon: ReportsIcon, label: 'Reports' },
      { to: '/complaints', Icon: ComplaintsIcon, label: 'Complaints' },
      { to: '/subadmins', Icon: SubadminsIcon, label: 'Sub-Admins' },
    ],
  },
];

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/orders': 'Orders',
  '/products': 'Products',
  '/categories': 'Categories',
  '/customers': 'Customers',
  '/vendors': 'Vendors',
  '/pages': 'CMS Pages',
  '/menus': 'Menus',
  '/settings': 'Site Settings',
  '/coupons': 'Coupons',
  '/campaigns': 'Campaigns',
  '/notifications': 'Notification Templates',
  '/finance': 'Finance & Settlements',
  '/refunds': 'Refunds',
  '/reports': 'Reports',
  '/complaints': 'Complaints',
  '/subadmins': 'Sub-Admins',
};

export default function Layout() {
  const { user, logout } = useApp();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const initials = String(user?.name || 'Admin')
    .split(' ')
    .map((w: string) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="shell">
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand">
          <img src={logo} alt="EventoBhai" className="brand-logo" />
          <div>
            <h1>
              Evento<span>Bhai</span>
            </h1>
            <p>Admin Panel</p>
          </div>
        </div>

        <nav className="nav">
          {NAV.map((g) => (
            <div key={g.label} className="nav-group">
              <div className="nav-label">{g.label}</div>
              {g.items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.to === '/'}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={() => setNavOpen(false)}
                >
                  <span className="nav-ico">
                    <it.Icon />
                  </span>
                  <span className="nav-txt">{it.label}</span>
                  <span className="nav-chevron" aria-hidden>
                    ›
                  </span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="user-box">
          <div className="user-row">
            <span className="avatar">{initials}</span>
            <span className="user-meta">
              <strong>{user?.name || 'Admin'}</strong>
              <small>
                {user?.role} · {user?.phone}
              </small>
            </span>
          </div>
          <button onClick={logout}>
            <LogoutIcon /> Sign out
          </button>
        </div>
      </aside>
      <div
        className={`nav-overlay ${navOpen ? 'show' : ''}`}
        aria-hidden
        onClick={() => setNavOpen(false)}
      />

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-btn"
              aria-label="Open navigation"
              onClick={() => setNavOpen((v) => !v)}
            >
              <MenuIcon />
            </button>
            <img src={logo} alt="" className="topbar-logo" aria-hidden />
            <div className="topbar-titles">
              <div className="crumb">
                <span className="live-dot" aria-hidden /> EventoBhai · Admin
              </div>
              <h2>{TITLES[pathname] || 'Admin'}</h2>
            </div>
          </div>
          <div className="topbar-right">
            <span className="date-chip">
              <ClockIcon />
              {dateLabel}
            </span>
            <span className="role-chip">{user?.role || 'Admin'}</span>
          </div>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
      <Toaster />
    </div>
  );
}
