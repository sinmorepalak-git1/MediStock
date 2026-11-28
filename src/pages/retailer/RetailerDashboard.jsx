import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  Scale,
  ShoppingBag,
  History,
  FileText,
  Bell,
  Store,
  Settings,
  LogOut,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import {
  RetailerOverview,
  FindMedicinesPage,
  ComparePricesPage,
  RetailerOrdersPage,
} from './RetailerPages';
import {
  InvoicesView,
  NotificationsView,
  ProfileView,
  SettingsView,
} from '../../components/shared/SharedViews';

const PAGE_TITLES = {
  '/retailer': ['Retailer Overview', 'Track purchase requests, spend, and frequent medicines'],
  '/retailer/find-medicines': ['Find Medicines', 'Search verified wholesale catalog by brand, molecule, or strength'],
  '/retailer/compare-prices': ['Compare Wholesaler Prices', 'Evaluate indicative pricing, stock levels, and MOQs side by side'],
  '/retailer/orders': ['My Orders', 'Monitor active and recent pharmacy purchase requests'],
  '/retailer/order-history': ['Order History', 'Archive of completed and closed procurement requests'],
  '/retailer/invoices': ['Invoices', 'Download and review GST tax invoice previews'],
  '/retailer/notifications': ['Notifications', 'Updates on order confirmations and price changes'],
  '/retailer/shop': ['My Shop Profile', 'Manage pharmacy registration and drug license details'],
  '/retailer/settings': ['Settings', 'Configure alerts and demo workspace preferences'],
};

export default function RetailerDashboard() {
  const { notifications } = useApp();
  const location = useLocation();
  const unreadNotifs = notifications.filter((n) => n.role === 'retailer' && !n.read).length;

  const navItems = [
    { label: 'Overview', to: '/retailer', icon: LayoutDashboard, end: true },
    { label: 'Find Medicines', to: '/retailer/find-medicines', icon: Search },
    { label: 'Compare Prices', to: '/retailer/compare-prices', icon: Scale },
    { label: 'My Orders', to: '/retailer/orders', icon: ShoppingBag },
    { label: 'Order History', to: '/retailer/order-history', icon: History },
    { label: 'Invoices', to: '/retailer/invoices', icon: FileText },
    { label: 'Notifications', to: '/retailer/notifications', icon: Bell, badge: unreadNotifs },
    { label: 'My Shop', to: '/retailer/shop', icon: Store },
    { label: 'Settings', to: '/retailer/settings', icon: Settings },
    { label: 'Logout', action: 'logout', icon: LogOut },
  ];

  const [pageTitle, pageSubtitle] = PAGE_TITLES[location.pathname] || [
    'Retailer Dashboard',
    'Smart Medicine Procurement Portal',
  ];

  return (
    <DashboardLayout
      roleLabel="Retailer Portal"
      navItems={navItems}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
    >
      <Routes>
        <Route index element={<RetailerOverview />} />
        <Route path="find-medicines" element={<FindMedicinesPage />} />
        <Route path="compare-prices" element={<ComparePricesPage />} />
        <Route path="orders" element={<RetailerOrdersPage />} />
        <Route path="order-history" element={<RetailerOrdersPage historyOnly />} />
        <Route path="invoices" element={<InvoicesView role="retailer" />} />
        <Route path="notifications" element={<NotificationsView role="retailer" />} />
        <Route path="shop" element={<ProfileView title="My Pharmacy Shop Profile" />} />
        <Route path="settings" element={<SettingsView role="retailer" />} />
        <Route path="*" element={<Navigate to="/retailer" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
