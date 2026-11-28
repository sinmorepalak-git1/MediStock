import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  UploadCloud,
  Tag,
  Inbox,
  History,
  FileText,
  Bell,
  Building2,
  Settings,
  LogOut,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import {
  WholesalerOverview,
  WholesalerInventoryPage,
  AddMedicinePage,
  BulkUploadPage,
  PriceManagementPage,
  WholesalerOrdersPage,
} from './WholesalerPages';
import {
  InvoicesView,
  NotificationsView,
  ProfileView,
  SettingsView,
} from '../../components/shared/SharedViews';

const PAGE_TITLES = {
  '/wholesaler': ['Wholesaler Overview', 'Monitor inventory valuation, low-stock alerts, and incoming orders'],
  '/wholesaler/inventory': ['Medicine Inventory', 'Manage SKU pricing, stock quantities, and availability'],
  '/wholesaler/add-medicine': ['Add Medicine', 'Create a new pharmaceutical listing in your catalog'],
  '/wholesaler/bulk-upload': ['Bulk Upload', 'Import multiple SKUs and wholesale pricing via CSV/Excel'],
  '/wholesaler/pricing': ['Price Management', 'Adjust indicative unit prices and minimum order quantities'],
  '/wholesaler/incoming-orders': ['Incoming Orders', 'Review, accept, or reject pharmacy purchase requests'],
  '/wholesaler/order-history': ['Order History', 'Completed and closed wholesale fulfillments'],
  '/wholesaler/invoices': ['Invoices', 'Tax invoices generated from accepted retailer orders'],
  '/wholesaler/notifications': ['Notifications', 'Alerts for new requests and low stock thresholds'],
  '/wholesaler/profile': ['Business Profile', 'Distributor credentials, drug license, and warehouse info'],
  '/wholesaler/settings': ['Settings', 'Manage order alerts and catalog preferences'],
};

export default function WholesalerDashboard() {
  const { notifications, orders, currentUser } = useApp();
  const location = useLocation();

  const unreadNotifs = notifications.filter((n) => n.role === 'wholesaler' && !n.read).length;
  const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
  const pendingOrders = orders.filter(
    (o) => (o.wholesalerId === (currentUser?.id || 'ws-1') || o.wholesalerName === wsName) && o.status === 'Pending'
  ).length;

  const navItems = [
    { label: 'Overview', to: '/wholesaler', icon: LayoutDashboard, end: true },
    { label: 'Medicine Inventory', to: '/wholesaler/inventory', icon: Package },
    { label: 'Add Medicine', to: '/wholesaler/add-medicine', icon: PlusCircle },
    { label: 'Bulk Upload', to: '/wholesaler/bulk-upload', icon: UploadCloud },
    { label: 'Price Management', to: '/wholesaler/pricing', icon: Tag },
    { label: 'Incoming Orders', to: '/wholesaler/incoming-orders', icon: Inbox, badge: pendingOrders },
    { label: 'Order History', to: '/wholesaler/order-history', icon: History },
    { label: 'Invoices', to: '/wholesaler/invoices', icon: FileText },
    { label: 'Notifications', to: '/wholesaler/notifications', icon: Bell, badge: unreadNotifs },
    { label: 'Business Profile', to: '/wholesaler/profile', icon: Building2 },
    { label: 'Settings', to: '/wholesaler/settings', icon: Settings },
    { label: 'Logout', action: 'logout', icon: LogOut },
  ];

  const [pageTitle, pageSubtitle] = PAGE_TITLES[location.pathname] || [
    'Wholesaler Dashboard',
    'Pharmaceutical Distribution Portal',
  ];

  return (
    <DashboardLayout
      roleLabel="Wholesaler Portal"
      navItems={navItems}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
    >
      <Routes>
        <Route index element={<WholesalerOverview />} />
        <Route path="inventory" element={<WholesalerInventoryPage />} />
        <Route path="add-medicine" element={<AddMedicinePage />} />
        <Route path="bulk-upload" element={<BulkUploadPage />} />
        <Route path="pricing" element={<PriceManagementPage />} />
        <Route path="incoming-orders" element={<WholesalerOrdersPage />} />
        <Route path="order-history" element={<WholesalerOrdersPage historyOnly />} />
        <Route path="invoices" element={<InvoicesView role="wholesaler" />} />
        <Route path="notifications" element={<NotificationsView role="wholesaler" />} />
        <Route path="profile" element={<ProfileView title="Wholesaler Business Profile" />} />
        <Route path="settings" element={<SettingsView role="wholesaler" />} />
        <Route path="*" element={<Navigate to="/wholesaler" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
