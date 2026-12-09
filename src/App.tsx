import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './app-context';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Customers from './pages/Customers';
import Vendors from './pages/Vendors';
import Pages from './pages/Pages';
import Menus from './pages/Menus';
import Settings from './pages/Settings';
import Coupons from './pages/Coupons';
import Campaigns from './pages/Campaigns';
import Notifications from './pages/Notifications';
import Finance from './pages/Finance';
import Refunds from './pages/Refunds';
import Reports from './pages/Reports';
import Complaints from './pages/Complaints';
import Subadmins from './pages/Subadmins';

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter basename="/admin">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <Protected>
                <Layout />
              </Protected>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/pages" element={<Pages />} />
            <Route path="/menus" element={<Menus />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/refunds" element={<Refunds />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/subadmins" element={<Subadmins />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
