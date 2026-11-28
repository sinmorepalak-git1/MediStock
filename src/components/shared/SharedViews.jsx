import React, { useState } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  Bell,
  CheckCheck,
  Building2,
  Save,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DataTable from '../ui/DataTable';
import StatusBadge from '../ui/StatusBadge';
import Modal from '../ui/Modal';
import EmptyState from '../ui/EmptyState';

export function InvoicesView({ role }) {
  const { invoices, currentUser, markInvoicePaid, addToast } = useApp();
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filteredInvoices =
    role === 'retailer'
      ? invoices.filter((inv) => inv.retailerName === (currentUser?.businessName || 'CityCare Pharmacy'))
      : role === 'wholesaler'
      ? invoices.filter((inv) => inv.wholesalerName === (currentUser?.businessName || 'Apex MedSupply Distributors'))
      : invoices;

  const columns = [
    { key: 'id', header: 'Invoice ID', render: (r) => <span className="font-semibold text-[#15345B]">{r.id}</span> },
    { key: 'orderId', header: 'Order Ref' },
    {
      key: 'counterparty',
      header: role === 'retailer' ? 'Wholesaler' : 'Retailer',
      render: (r) => (role === 'retailer' ? r.wholesalerName : r.retailerName),
    },
    { key: 'issueDate', header: 'Issue Date' },
    { key: 'dueDate', header: 'Due Date' },
    {
      key: 'totalAmount',
      header: 'Amount (Demo)',
      align: 'right',
      render: (r) => <span className="font-semibold">₹{r.totalAmount.toLocaleString('en-IN')}</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedInvoice(r)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
          >
            View
          </button>
          {r.status !== 'Paid' && (
            <button
              type="button"
              onClick={() => markInvoicePaid(r.id)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#16A6A1]/12 text-[#118A85] hover:bg-[#16A6A1]/20 cursor-pointer"
            >
              Mark Paid
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#15345B]">Tax Invoices & Billing</h2>
          <p className="text-xs text-slate-500">Indicative B2B GST invoice records for demo purchase requests.</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredInvoices}
        emptyTitle="No invoices generated yet"
        emptyDescription="Accepted orders automatically generate demo tax invoices here."
      />

      <Modal
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title={`Invoice ${selectedInvoice?.id || ''}`}
        subtitle="Demo GST Tax Invoice Preview"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedInvoice(null)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                addToast(`Downloaded demo PDF summary for ${selectedInvoice?.id}.`, 'success');
                setSelectedInvoice(null);
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PDF (Demo)
            </button>
          </>
        }
      >
        {selectedInvoice && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex flex-wrap justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Billed By (Wholesaler)</p>
                <p className="font-bold text-[#15345B]">{selectedInvoice.wholesalerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Billed To (Retailer)</p>
                <p className="font-bold text-[#15345B]">{selectedInvoice.retailerName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Status</p>
                <StatusBadge status={selectedInvoice.status} />
              </div>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Order Reference</span>
                <span className="font-semibold">{selectedInvoice.orderId}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Taxable Subtotal</span>
                <span>₹{selectedInvoice.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">GST (12% Indicative)</span>
                <span>₹{selectedInvoice.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3 flex justify-between font-bold text-[#15345B] text-base">
                <span>Total Invoice Value</span>
                <span>₹{selectedInvoice.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function NotificationsView({ role }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const list = notifications.filter((n) => n.role === role);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#15345B]">Notification Center</h2>
          <p className="text-xs text-slate-500">Real-time order updates, stock alerts, and verification notices.</p>
        </div>
        {list.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(role)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#16A6A1] text-white hover:bg-[#118A85] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New order alerts and stock updates will appear here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden shadow-xs">
          {list.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 ${
                !n.read ? 'bg-[#F5F8FC]/80' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    !n.read ? 'bg-[#16A6A1]' : 'bg-slate-300'
                  }`}
                />
                <div>
                  <p className="text-sm font-bold text-[#15345B]">{n.title}</p>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1.5">{n.time}</p>
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="text-xs font-medium text-[#16A6A1] hover:underline shrink-0 cursor-pointer"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfileView({ title = 'Business Profile' }) {
  const { currentUser, updateCurrentUserProfile } = useApp();
  const [form, setForm] = useState({
    businessName: currentUser?.businessName || '',
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    location: currentUser?.location || '',
    licenseNo: currentUser?.licenseNo || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateCurrentUserProfile(form);
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-14 h-14 rounded-2xl bg-[#15345B] text-white flex items-center justify-center text-lg font-bold">
            {currentUser?.avatarInitials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#15345B]">{title}</h2>
            <p className="text-xs text-slate-500">
              Verified Demo Entity • License {currentUser?.licenseNo}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Business / Pharmacy Name</label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Primary Contact Person</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">City & State</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Drug License Number</label>
            <input
              type="text"
              value={form.licenseNo}
              onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsView({ role }) {
  const { addToast } = useApp();
  const [prefs, setPrefs] = useState({
    orderAlerts: true,
    lowStockDigest: true,
    priceDropAlerts: true,
    twoFactorDemo: true,
    autoInvoiceGen: true,
  });

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#16A6A1]/12 text-[#118A85] flex items-center justify-center">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#15345B] capitalize">{role} Account Settings</h2>
            <p className="text-xs text-slate-500">Manage alert preferences and demo workspace behavior.</p>
          </div>
        </div>

        {[
          { key: 'orderAlerts', label: 'Real-time Order Status Notifications', desc: 'Get instant alerts when orders are submitted, accepted, or dispatched.' },
          { key: 'lowStockDigest', label: 'Daily Low-Stock & Expiry Digest', desc: 'Receive a summary of SKUs dropping below reorder threshold.' },
          { key: 'priceDropAlerts', label: 'Wholesale Price Change Alerts', desc: 'Notify when verified suppliers update indicative unit pricing.' },
          { key: 'autoInvoiceGen', label: 'Auto-Generate GST Tax Invoice Preview', desc: 'Create demo invoice records automatically upon order acceptance.' },
          { key: 'twoFactorDemo', label: 'Compliance Audit Logging', desc: 'Record inventory and verification decisions in platform audit trail.' },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-2">
            <div>
              <p className="text-sm font-semibold text-[#15345B]">{item.label}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => toggle(item.key)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                prefs[item.key] ? 'bg-[#16A6A1]' : 'bg-slate-300'
              }`}
              aria-pressed={prefs[item.key]}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  prefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={() => addToast('Workspace preferences saved for this demo session.', 'success', 'Settings Updated')}
            className="px-5 py-2.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
