import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Building2,
  Pill,
  ShoppingBag,
  ShieldCheck,
  MessageSquareWarning,
  BarChart3,
  ScrollText,
  Settings,
  LogOut,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import {
  AdminOverview,
  AdminRetailersPage,
  AdminWholesalersPage,
  AdminCataloguePage,
  AdminOrdersPage,
  AdminVerificationsPage,
  AdminComplaintsPage,
  AdminAnalyticsPage,
  AdminAuditLogsPage,
} from './AdminPages';
import { SettingsView } from '../../components/shared/SharedViews';

const PAGE_TITLES = {
  '/admin': ['Admin Control Center', 'Platform-wide operations, KYC verifications, and activity metrics'],
  '/admin/retailers': ['Retailer Management', 'Inspect, verify, or suspend registered pharmacy accounts'],
  '/admin/wholesalers': ['Wholesaler Management', 'Verify wholesale drug licenses and distributor operations'],
  '/admin/catalogue': ['Medicine Catalogue', 'Curate master SKUs, brands, and remove duplicate listings'],
  '/admin/orders': ['Platform Orders', 'Monitor all B2B purchase requests across the marketplace'],
  '/admin/verifications': ['Verification Requests', 'Review submitted Drug License & GST KYC applications'],
  '/admin/complaints': ['Complaints & Compliance', 'Resolve retailer and wholesaler operational tickets'],
  '/admin/analytics': ['Platform Analytics', 'Order growth, user onboarding, and therapeutic distribution'],
  '/admin/audit-logs': ['Audit Logs', 'Immutable session trail of compliance and order actions'],
  '/admin/settings': ['Platform Settings', 'Configure governance, verification rules, and notifications'],
};

export default function AdminDashboard() {
  const { verifications, complaints } = useApp();
  const location = useLocation();

  const pendingVerifications = verifications.filter((v) => v.status === 'Pending').length;
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;

  const navItems = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Retailers', to: '/admin/retailers', icon: Store },
    { label: 'Wholesalers', to: '/admin/wholesalers', icon: Building2 },
    { label: 'Medicine Catalogue', to: '/admin/catalogue', icon: Pill },
    { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
    { label: 'Verification Requests', to: '/admin/verifications', icon: ShieldCheck, badge: pendingVerifications },
    { label: 'Complaints', to: '/admin/complaints', icon: MessageSquareWarning, badge: openComplaints },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
    { label: 'Logout', action: 'logout', icon: LogOut },
  ];

  const [pageTitle, pageSubtitle] = PAGE_TITLES[location.pathname] || [
    'Admin Operations',
    'MediStock Governance Portal',
  ];

  return (
    <DashboardLayout
      roleLabel="Admin Portal"
      navItems={navItems}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
    >
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="retailers" element={<AdminRetailersPage />} />
        <Route path="wholesalers" element={<AdminWholesalersPage />} />
        <Route path="catalogue" element={<AdminCataloguePage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="verifications" element={<AdminVerificationsPage />} />
        <Route path="complaints" element={<AdminComplaintsPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="settings" element={<SettingsView role="admin" />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </DashboardLayout>
  );
}
