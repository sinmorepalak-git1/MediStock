import React, { useState, useMemo } from 'react';
import {
  Store,
  Building2,
  Pill,
  ShoppingBag,
  ShieldAlert,
  Search,
  Eye,
  Check,
  X,
  Ban,
  Plus,
  Pencil,
  Trash2,
  FileCheck2,
  CopyX,
  MessageSquareWarning,
  Activity,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MONTHLY_ORDER_TREND,
  MEDICINE_CATEGORIES,
  DOSAGE_FORMS,
} from '../../data/mockData';
import StatCard from '../../components/ui/StatCard';
import StatusBadge, { getStockStatus } from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import OrderDetailsModal from '../../components/shared/OrderDetailsModal';
import {
  ChartCard,
  MonthlyOrdersBarChart,
  UserGrowthLineChart,
  DistributionPieChart,
  OrderActivityAreaChart,
} from '../../components/charts/AnalyticsCharts';

export function AdminOverview() {
  const { retailers, wholesalers, medicines, orders, verifications, auditLogs } = useApp();
  const pendingVerifications = verifications.filter((v) => v.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard title="Total Retailers" value={retailers.length} subtitle="Registered pharmacies" icon={Store} tone="navy" badge="Demo" />
        <StatCard title="Total Wholesalers" value={wholesalers.length} subtitle="Licensed distributors" icon={Building2} tone="teal" badge="Demo" />
        <StatCard title="Total Medicines" value={medicines.length} subtitle="Indexed catalog SKUs" icon={Pill} tone="navy" badge="Demo" />
        <StatCard title="Total Orders" value={orders.length} subtitle="Purchase requests" icon={ShoppingBag} tone="green" badge="Demo" />
        <StatCard title="Pending Verifications" value={pendingVerifications} subtitle="KYC queue" icon={ShieldAlert} tone="amber" badge="Demo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Monthly Order Activity"
          subtitle="Platform-wide purchase requests per month"
          badge="Illustrative Demo Data"
        >
          <MonthlyOrdersBarChart
            data={MONTHLY_ORDER_TREND}
            bars={[{ key: 'orders', name: 'Purchase Requests', color: '#15345B' }]}
          />
        </ChartCard>

        <ChartCard
          title="User Registration Growth"
          subtitle="Monthly onboarding across retailers & wholesalers"
          badge="Illustrative Demo Data"
        >
          <UserGrowthLineChart data={MONTHLY_ORDER_TREND} />
        </ChartCard>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#15345B]">Recent Platform Activity</h3>
            <p className="text-xs text-slate-500">Latest audit events across retailers, wholesalers, and admins</p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">
            Live Session Log
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F5F8FC] border border-slate-200 flex items-center justify-center text-[#16A6A1] shrink-0 mt-0.5">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#15345B]">{log.action}</p>
                  <p className="text-xs text-slate-500">
                    {log.actor} ({log.role}) • Target: {log.target}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 self-end sm:self-center">
                <StatusBadge status={log.status} />
                <span className="text-xs text-slate-400 whitespace-nowrap">{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminRetailersPage() {
  const { retailers, updateRetailerStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedShop, setSelectedShop] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return retailers.filter((r) => {
      const matchQ =
        !q ||
        r.shopName.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || r.status === statusFilter;
      return matchQ && matchS;
    });
  }, [retailers, search, statusFilter]);

  const columns = [
    {
      key: 'shopName',
      header: 'Pharmacy Shop',
      render: (r) => (
        <div>
          <p className="font-bold text-[#15345B]">{r.shopName}</p>
          <p className="text-xs text-slate-500">{r.ownerName}</p>
        </div>
      ),
    },
    { key: 'location', header: 'Location' },
    { key: 'licenseNo', header: 'Drug License' },
    { key: 'totalOrders', header: 'Orders', align: 'right' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedShop(r)}
            className="p-1.5 rounded-lg bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
            title="View Shop Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {r.status === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => updateRetailerStatus(r.id, 'Verified')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => updateRetailerStatus(r.id, 'Rejected')}
                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
          {r.status === 'Verified' && (
            <button
              type="button"
              onClick={() => updateRetailerStatus(r.id, 'Suspended')}
              className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold cursor-pointer"
            >
              Suspend
            </button>
          )}
          {r.status === 'Suspended' && (
            <button
              type="button"
              onClick={() => updateRetailerStatus(r.id, 'Verified')}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
            >
              Reactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Verified', 'Pending', 'Suspended', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusFilter === st ? 'bg-[#15345B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pharmacy, owner, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={!!selectedShop}
        onClose={() => setSelectedShop(null)}
        title={selectedShop?.shopName || ''}
        subtitle="Retailer Compliance & Profile Details (Demo)"
      >
        {selectedShop && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F5F8FC] border border-slate-200">
                <p className="text-slate-400">Owner / Pharmacist</p>
                <p className="font-bold text-[#15345B] mt-0.5">{selectedShop.ownerName}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F8FC] border border-slate-200">
                <p className="text-slate-400">Status</p>
                <div className="mt-1"><StatusBadge status={selectedShop.status} /></div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">Drug License</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{selectedShop.licenseNo}</p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">GSTIN</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{selectedShop.gstin}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              <strong className="text-[#15345B]">Address:</strong> {selectedShop.address}
            </p>
            <p className="text-xs text-slate-600">
              <strong className="text-[#15345B]">Contact:</strong> {selectedShop.email} • {selectedShop.phone}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminWholesalersPage() {
  const { wholesalers, updateWholesalerStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedWs, setSelectedWs] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return wholesalers.filter((w) => {
      const matchQ =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.ownerName.toLowerCase().includes(q) ||
        w.location.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || w.status === statusFilter;
      return matchQ && matchS;
    });
  }, [wholesalers, search, statusFilter]);

  const columns = [
    {
      key: 'name',
      header: 'Wholesaler Business',
      render: (w) => (
        <div>
          <p className="font-bold text-[#15345B]">{w.name}</p>
          <p className="text-xs text-slate-500">{w.ownerName}</p>
        </div>
      ),
    },
    { key: 'location', header: 'Location' },
    { key: 'licenseNo', header: 'Licence No.' },
    { key: 'fulfillmentRate', header: 'Fulfillment', align: 'right', render: (w) => `${w.fulfillmentRate}%` },
    { key: 'status', header: 'Licence Status', render: (w) => <StatusBadge status={w.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (w) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedWs(w)}
            className="p-1.5 rounded-lg bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
            title="View Business Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {w.status === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => updateWholesalerStatus(w.id, 'Verified')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => updateWholesalerStatus(w.id, 'Rejected')}
                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
          {w.status === 'Verified' && (
            <button
              type="button"
              onClick={() => updateWholesalerStatus(w.id, 'Suspended')}
              className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold cursor-pointer"
            >
              Suspend
            </button>
          )}
          {w.status === 'Suspended' && (
            <button
              type="button"
              onClick={() => updateWholesalerStatus(w.id, 'Verified')}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
            >
              Reactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Verified', 'Pending', 'Suspended', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusFilter === st ? 'bg-[#15345B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search distributor or licence..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={!!selectedWs}
        onClose={() => setSelectedWs(null)}
        title={selectedWs?.name || ''}
        subtitle="Wholesaler Business & Licence Record (Demo)"
      >
        {selectedWs && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F5F8FC] border border-slate-200">
                <p className="text-slate-400">Director / Contact</p>
                <p className="font-bold text-[#15345B] mt-0.5 text-sm">{selectedWs.ownerName}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F8FC] border border-slate-200">
                <p className="text-slate-400">Verification</p>
                <div className="mt-1"><StatusBadge status={selectedWs.status} /></div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">Wholesale Drug License</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{selectedWs.licenseNo}</p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">GSTIN</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{selectedWs.gstin}</p>
              </div>
            </div>
            <p className="text-slate-600"><strong className="text-[#15345B]">Warehouse:</strong> {selectedWs.address}</p>
            <div>
              <p className="font-bold text-[#15345B] mb-1.5">Submitted Documents</p>
              <div className="flex flex-wrap gap-2">
                {selectedWs.documents.map((d) => (
                  <span key={d} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminCataloguePage() {
  const { medicines, addMedicine, updateMedicine, deleteMedicine, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('All Brands');
  const [modalMed, setModalMed] = useState(null);
  const [isNew, setIsNew] = useState(false);

  const brands = useMemo(
    () => ['All Brands', ...Array.from(new Set(medicines.map((m) => m.brand)))],
    [medicines]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchQ = !q || m.name.toLowerCase().includes(q) || m.saltComposition.toLowerCase().includes(q);
      const matchB = brandFilter === 'All Brands' || m.brand === brandFilter;
      return matchQ && matchB;
    });
  }, [medicines, search, brandFilter]);

  const handleOpenNew = () => {
    setIsNew(true);
    setModalMed({
      name: '',
      brand: '',
      genericName: '',
      saltComposition: '',
      category: 'Antibiotics',
      strength: '500mg',
      dosageForm: 'Tablet',
      packSize: '10x10 Strip',
      price: 100,
      stock: 150,
      moq: 10,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!modalMed) return;
    if (isNew) {
      addMedicine(modalMed);
    } else {
      updateMedicine(modalMed.id, modalMed);
    }
    setModalMed(null);
  };

  const handleRemoveDuplicates = () => {
    const seen = new Set();
    let dupCount = 0;
    medicines.forEach((m) => {
      const key = `${m.name.toLowerCase()}-${m.strength.toLowerCase()}`;
      if (seen.has(key)) {
        dupCount += 1;
        deleteMedicine(m.id);
      } else {
        seen.add(key);
      }
    });
    if (dupCount === 0) {
      addToast('Catalog scan complete: 0 duplicate medicine listings detected.', 'info', 'No Duplicates Found');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Medicine & Salt',
      render: (m) => (
        <div>
          <p className="font-bold text-[#15345B]">{m.name}</p>
          <p className="text-xs text-slate-500">{m.saltComposition}</p>
        </div>
      ),
    },
    { key: 'brand', header: 'Brand' },
    { key: 'category', header: 'Category' },
    { key: 'strength', header: 'Strength' },
    { key: 'price', header: 'Indicative Price', align: 'right', render: (m) => `₹${Number(m.price).toFixed(2)}` },
    { key: 'status', header: 'Stock', render: (m) => <StatusBadge status={getStockStatus(m.stock, m.reorderLevel)} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (m) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsNew(false);
              setModalMed({ ...m });
            }}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#15345B] cursor-pointer"
            title="Edit listing"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => deleteMedicine(m.id)}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            title="Remove listing"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search catalogue SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
            />
          </div>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRemoveDuplicates}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#15345B] hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CopyX className="w-4 h-4 text-[#16A6A1]" />
            Scan & Remove Duplicates
          </button>
          <button
            type="button"
            onClick={handleOpenNew}
            className="px-3.5 py-2 rounded-xl bg-[#15345B] text-white text-xs font-semibold hover:bg-[#1E4473] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Medicine
          </button>
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={!!modalMed}
        onClose={() => setModalMed(null)}
        title={isNew ? 'Add Catalogue Medicine' : `Edit ${modalMed?.name || ''}`}
      >
        {modalMed && (
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Medicine Name</label>
                <input
                  type="text"
                  value={modalMed.name}
                  onChange={(e) => setModalMed({ ...modalMed, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
                <input
                  type="text"
                  value={modalMed.brand}
                  onChange={(e) => setModalMed({ ...modalMed, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Salt Composition</label>
                <input
                  type="text"
                  value={modalMed.saltComposition}
                  onChange={(e) => setModalMed({ ...modalMed, saltComposition: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <select
                  value={modalMed.category}
                  onChange={(e) => setModalMed({ ...modalMed, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {MEDICINE_CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Dosage Form</label>
                <select
                  value={modalMed.dosageForm}
                  onChange={(e) => setModalMed({ ...modalMed, dosageForm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {DOSAGE_FORMS.filter((f) => f !== 'All Forms').map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Strength</label>
                <input
                  type="text"
                  value={modalMed.strength}
                  onChange={(e) => setModalMed({ ...modalMed, strength: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={modalMed.price}
                  onChange={(e) => setModalMed({ ...modalMed, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalMed(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] cursor-pointer"
              >
                {isNew ? 'Add Medicine' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function AdminOrdersPage() {
  const { orders } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchS = statusFilter === 'All' || o.status === statusFilter;
      const matchD = !dateFilter || o.date === dateFilter;
      return matchS && matchD;
    });
  }, [orders, statusFilter, dateFilter]);

  const columns = [
    { key: 'id', header: 'Order ID', render: (r) => <span className="font-bold text-[#15345B]">{r.id}</span> },
    { key: 'retailerName', header: 'Retailer' },
    { key: 'wholesalerName', header: 'Wholesaler' },
    { key: 'date', header: 'Order Date' },
    { key: 'totalAmount', header: 'Total Value', align: 'right', render: (r) => `₹${r.totalAmount.toLocaleString('en-IN')}` },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'view',
      header: 'Details',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedOrder(r)}
          className="px-3 py-1.5 rounded-xl bg-slate-100 text-[#15345B] text-xs font-semibold hover:bg-slate-200 cursor-pointer"
        >
          View Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Accepted', 'Processing', 'Completed', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusFilter === st ? 'bg-[#15345B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
            >
              Clear Date
            </button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyTitle="No matching orders"
        emptyDescription="Try clearing the date or status filter."
        emptyActionLabel="Reset Filters"
        onEmptyAction={() => {
          setStatusFilter('All');
          setDateFilter('');
        }}
      />

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}

export function AdminVerificationsPage() {
  const { verifications, handleVerificationDecision } = useApp();
  const [docPreview, setDocPreview] = useState(null);

  const columns = [
    {
      key: 'businessName',
      header: 'Business Name',
      render: (v) => (
        <div>
          <p className="font-bold text-[#15345B]">{v.businessName}</p>
          <p className="text-xs text-slate-500">{v.ownerName} • {v.location}</p>
        </div>
      ),
    },
    { key: 'userType', header: 'User Type' },
    { key: 'licenseNo', header: 'Licence No.' },
    {
      key: 'documents',
      header: 'Submitted Documents',
      render: (v) => (
        <button
          type="button"
          onClick={() => setDocPreview(v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
        >
          <FileCheck2 className="w-4 h-4" />
          {v.documents.length} Files (Inspect)
        </button>
      ),
    },
    { key: 'status', header: 'Status', render: (v) => <StatusBadge status={v.status} /> },
    {
      key: 'actions',
      header: 'Decision',
      align: 'right',
      render: (v) =>
        v.status === 'Pending' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleVerificationDecision(v.id, 'Approved')}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => handleVerificationDecision(v.id, 'Rejected')}
              className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Reviewed</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <DataTable columns={columns} data={verifications} />

      <Modal
        isOpen={!!docPreview}
        onClose={() => setDocPreview(null)}
        title={`KYC Documents — ${docPreview?.businessName || ''}`}
        subtitle={`Licence ${docPreview?.licenseNo || ''} • Submitted ${docPreview?.submittedDate || ''}`}
      >
        {docPreview && (
          <div className="space-y-3">
            {docPreview.documents.map((doc) => (
              <div
                key={doc}
                className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-[#15345B]">{doc}</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                  Demo Verified Format
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminComplaintsPage() {
  const { complaints, updateComplaintStatus } = useApp();
  const [selected, setSelected] = useState(null);

  const columns = [
    { key: 'id', header: 'Ticket ID', render: (c) => <span className="font-bold text-[#15345B]">{c.id}</span> },
    { key: 'subject', header: 'Subject' },
    { key: 'raisedBy', header: 'Raised By' },
    { key: 'against', header: 'Against' },
    { key: 'priority', header: 'Priority', render: (c) => <StatusBadge status={c.priority} /> },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelected(c)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#15345B] text-xs font-semibold hover:bg-slate-200 cursor-pointer"
          >
            Inspect
          </button>
          {c.status !== 'Resolved' && (
            <button
              type="button"
              onClick={() => updateComplaintStatus(c.id, 'Resolved')}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
            >
              Resolve
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <DataTable columns={columns} data={complaints} />

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={`${selected?.id || ''} — ${selected?.subject || ''}`}
        subtitle={`Order Ref: ${selected?.orderId || ''} • Raised ${selected?.date || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 space-y-2 text-xs">
              <p><strong>Raised By:</strong> {selected.raisedBy}</p>
              <p><strong>Counterparty:</strong> {selected.against}</p>
              <p><strong>Category:</strong> {selected.category}</p>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{selected.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const { retailers, wholesalers, medicines } = useApp();

  const roleDistribution = [
    { name: 'Verified Retailers', value: retailers.filter((r) => r.status === 'Verified').length },
    { name: 'Verified Wholesalers', value: wholesalers.filter((w) => w.status === 'Verified').length },
    { name: 'Pending / Review', value: retailers.filter((r) => r.status === 'Pending').length + wholesalers.filter((w) => w.status === 'Pending').length },
  ];

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    medicines.forEach((m) => {
      counts[m.category] = (counts[m.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [medicines]);

  const popularMedicines = medicines.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Orders & Spend Overview" subtitle="Monthly orders and procurement volume (₹k)" badge="Demo Data">
          <OrderActivityAreaChart data={MONTHLY_ORDER_TREND} dataKey="orders" secondaryKey="spend" />
        </ChartCard>

        <ChartCard title="User Growth Trajectory" subtitle="Active retailers vs wholesalers onboarded" badge="Demo Data">
          <UserGrowthLineChart data={MONTHLY_ORDER_TREND} />
        </ChartCard>

        <ChartCard title="Retailer & Wholesaler Distribution" subtitle="Account verification breakdown" badge="Demo Data">
          <DistributionPieChart data={roleDistribution} />
        </ChartCard>

        <ChartCard title="Inventory Category Distribution" subtitle="Catalog SKU spread across therapeutic segments" badge="Demo Data">
          <DistributionPieChart data={categoryBreakdown} />
        </ChartCard>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#15345B]">Popular Medicines & Inventory Stats (Demo)</h3>
          <p className="text-xs text-slate-500">Top searched formulations across participating pharmacies</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {popularMedicines.map((m) => (
            <div key={m.id} className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
              <p className="text-xs font-bold text-[#15345B] truncate">{m.name}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{m.category}</p>
              <p className="text-sm font-extrabold text-[#16A6A1] mt-2">
                {m.offers.reduce((s, o) => s + o.stock, 0)} packs
              </p>
              <p className="text-[10px] text-slate-400">{m.offers.length} wholesalers</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminAuditLogsPage() {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((l) => {
      const matchR = roleFilter === 'All' || l.role.toLowerCase() === roleFilter.toLowerCase();
      const matchQ =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q);
      return matchR && matchQ;
    });
  }, [auditLogs, search, roleFilter]);

  const columns = [
    { key: 'id', header: 'Log ID', render: (l) => <span className="font-mono text-xs font-bold text-[#15345B]">{l.id}</span> },
    { key: 'timestamp', header: 'Timestamp', render: (l) => <span className="text-xs text-slate-500">{l.timestamp}</span> },
    { key: 'actor', header: 'Actor', render: (l) => <span className="font-semibold">{l.actor}</span> },
    { key: 'role', header: 'Role' },
    { key: 'action', header: 'Action' },
    { key: 'target', header: 'Target' },
    { key: 'status', header: 'Outcome', render: (l) => <StatusBadge status={l.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Retailer', 'Wholesaler', 'Admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                roleFilter === r ? 'bg-[#15345B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter audit trail..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
