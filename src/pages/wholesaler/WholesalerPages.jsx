import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Upload,
  Download,
  Pencil,
  Trash2,
  Search,
  Pill,
  FileSpreadsheet,
  Check,
  X,
  ImagePlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MEDICINE_CATEGORIES,
  DOSAGE_FORMS,
  WHOLESALER_MONTHLY_DATA,
} from '../../data/mockData';
import StatCard from '../../components/ui/StatCard';
import StatusBadge, { getStockStatus } from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import OrderDetailsModal from '../../components/shared/OrderDetailsModal';
import { ChartCard, MonthlyOrdersBarChart } from '../../components/charts/AnalyticsCharts';

const SAMPLE_BULK_ROWS = [
  { name: 'Cefixime-O 200', brand: 'AlkemCare Demo', genericName: 'Cefixime Trihydrate', saltComposition: 'Cefixime 200mg', category: 'Antibiotics', strength: '200mg', dosageForm: 'Tablet', packSize: '10x10 Strip', price: 112.5, stock: 240, moq: 10 },
  { name: 'RosuStat 10', brand: 'SunLife Demo', genericName: 'Rosuvastatin Calcium', saltComposition: 'Rosuvastatin 10mg', category: 'Cardiovascular', strength: '10mg', dosageForm: 'Tablet', packSize: '10x15 Strip', price: 144.0, stock: 180, moq: 10 },
  { name: 'RabePraz-DSR', brand: 'CiplaMed Demo', genericName: 'Rabeprazole & Domperidone', saltComposition: 'Rabeprazole 20mg + Domperidone 30mg', category: 'Gastrointestinal', strength: '20mg/30mg', dosageForm: 'Capsule', packSize: '10x10 Strip', price: 96.0, stock: 320, moq: 15 },
];

export function WholesalerOverview() {
  const { currentUser, medicines, orders } = useApp();
  const navigate = useNavigate();
  const [viewOrder, setViewOrder] = useState(null);

  const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
  const myMeds = useMemo(
    () => medicines.filter((m) => m.wholesalerId === (currentUser?.id || 'ws-1') || m.wholesalerName === wsName),
    [medicines, currentUser, wsName]
  );

  const myOrders = useMemo(
    () => orders.filter((o) => o.wholesalerId === (currentUser?.id || 'ws-1') || o.wholesalerName === wsName),
    [orders, currentUser, wsName]
  );

  const inventoryValue = myMeds.reduce((sum, m) => sum + m.price * m.stock, 0);
  const pendingRequests = myOrders.filter((o) => o.status === 'Pending').length;
  const completedOrders = myOrders.filter((o) => o.status === 'Completed').length;
  const lowStockItems = myMeds.filter((m) => m.stock <= (m.reorderLevel || 50));

  const recentOrderCols = [
    { key: 'id', header: 'Order ID', render: (r) => <span className="font-bold text-[#15345B]">{r.id}</span> },
    { key: 'retailerName', header: 'Retailer' },
    { key: 'date', header: 'Date' },
    {
      key: 'totalAmount',
      header: 'Value (Demo)',
      align: 'right',
      render: (r) => <span className="font-semibold">₹{r.totalAmount.toLocaleString('en-IN')}</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'View',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setViewOrder(r)}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
        >
          Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A6A1]">
            Wholesaler Operations • Demo
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#15345B] mt-0.5">
            {wsName}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Managed by {currentUser?.name} • {currentUser?.location} • Lic: {currentUser?.licenseNo}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/wholesaler/add-medicine')}
            className="px-4 py-2.5 rounded-xl bg-[#15345B] text-white text-xs sm:text-sm font-semibold hover:bg-[#1E4473] inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Medicine
          </button>
          <button
            type="button"
            onClick={() => navigate('/wholesaler/incoming-orders')}
            className="px-4 py-2.5 rounded-xl bg-[#16A6A1] text-white text-xs sm:text-sm font-semibold hover:bg-[#118A85] inline-flex items-center gap-2 cursor-pointer"
          >
            Incoming Requests ({pendingRequests})
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Medicines"
          value={myMeds.length}
          subtitle="Active SKUs in catalog"
          icon={Package}
          tone="navy"
          badge="Demo"
          onClick={() => navigate('/wholesaler/inventory')}
        />
        <StatCard
          title="Total Inventory Value"
          value={`₹${Math.round(inventoryValue).toLocaleString('en-IN')}`}
          subtitle="Indicative stock valuation"
          icon={IndianRupee}
          tone="teal"
          badge="Demo"
        />
        <StatCard
          title="Pending Requests"
          value={pendingRequests}
          subtitle="Require accept / reject"
          icon={Clock}
          tone="amber"
          badge="Demo"
          onClick={() => navigate('/wholesaler/incoming-orders')}
        />
        <StatCard
          title="Completed Orders"
          value={completedOrders}
          subtitle="Successfully fulfilled"
          icon={CheckCircle2}
          tone="green"
          badge="Demo"
        />
      </div>

      {/* Monthly Orders Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Monthly Orders Fulfilled vs Pending"
            subtitle="6-month order volume across pharmacy buyers"
            badge="Illustrative Demo Data"
          >
            <MonthlyOrdersBarChart
              data={WHOLESALER_MONTHLY_DATA}
              bars={[
                { key: 'fulfilled', name: 'Fulfilled Orders', color: '#16A6A1' },
                { key: 'pending', name: 'Pending Requests', color: '#15345B' },
              ]}
            />
          </ChartCard>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#15345B]">Low Stock Alerts</h3>
                <p className="text-xs text-slate-500">{lowStockItems.length} SKUs need restocking</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/wholesaler/inventory')}
              className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
            >
              Manage Stock
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {lowStockItems.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">All inventory SKUs are healthy.</p>
            ) : (
              lowStockItems.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#15345B] truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.strength} • Reorder at {item.reorderLevel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={getStockStatus(item.stock, item.reorderLevel)} />
                    <p className="text-xs font-bold text-[#15345B] mt-1">{item.stock} left</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#15345B]">Recent Incoming Orders</h3>
            <p className="text-xs text-slate-500">Latest pharmacy requests assigned to your warehouse</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/wholesaler/incoming-orders')}
            className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
          >
            Process Orders →
          </button>
        </div>
        <DataTable columns={recentOrderCols} data={myOrders.slice(0, 5)} />
      </div>

      <OrderDetailsModal order={viewOrder} onClose={() => setViewOrder(null)} />
    </div>
  );
}

export function WholesalerInventoryPage() {
  const { currentUser, medicines, updateMedicine, deleteMedicine } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('All');
  const [editingMed, setEditingMed] = useState(null);
  const [deletingMed, setDeletingMed] = useState(null);

  const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
  const myMeds = useMemo(() => {
    return medicines
      .filter((m) => m.wholesalerId === (currentUser?.id || 'ws-1') || m.wholesalerName === wsName)
      .filter((m) => {
        const q = search.trim().toLowerCase();
        const matchesQuery =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.brand.toLowerCase().includes(q) ||
          m.saltComposition.toLowerCase().includes(q);
        const status = getStockStatus(m.stock, m.reorderLevel);
        const matchesStock = stockFilter === 'All' || status === stockFilter;
        return matchesQuery && matchesStock;
      });
  }, [medicines, currentUser, wsName, search, stockFilter]);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingMed) return;
    updateMedicine(editingMed.id, {
      name: editingMed.name,
      brand: editingMed.brand,
      strength: editingMed.strength,
      packSize: editingMed.packSize,
      price: Number(editingMed.price),
      stock: Number(editingMed.stock),
      moq: Number(editingMed.moq),
    });
    setEditingMed(null);
  };

  const columns = [
    {
      key: 'medicine',
      header: 'Medicine',
      render: (m) => (
        <div className="flex items-center gap-3">
          {m.imageUrl ? (
            <img src={m.imageUrl} alt={m.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-center justify-center text-[#16A6A1] shrink-0">
              <Pill className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="font-bold text-[#15345B]">{m.name}</p>
            <p className="text-xs text-slate-500">{m.brand}</p>
          </div>
        </div>
      ),
    },
    { key: 'strength', header: 'Strength' },
    { key: 'packSize', header: 'Pack Size' },
    {
      key: 'price',
      header: 'Price (Demo)',
      align: 'right',
      render: (m) => <span className="font-semibold">₹{Number(m.price).toFixed(2)}</span>,
    },
    {
      key: 'stock',
      header: 'Available Qty',
      align: 'right',
      render: (m) => <span className="font-semibold">{m.stock} packs</span>,
    },
    {
      key: 'status',
      header: 'Stock Status',
      render: (m) => <StatusBadge status={getStockStatus(m.stock, m.reorderLevel)} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (m) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditingMed({ ...m })}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#15345B] cursor-pointer"
            title="Edit medicine"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingMed(m)}
            className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            title="Delete medicine"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStockFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                stockFilter === st
                  ? 'bg-[#15345B] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/wholesaler/add-medicine')}
            className="px-3.5 py-2 rounded-xl bg-[#16A6A1] text-white text-xs font-semibold hover:bg-[#118A85] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add SKU
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={myMeds}
        emptyTitle="No inventory items found"
        emptyDescription="Try clearing filters or add a new medicine SKU."
        emptyActionLabel="Reset Filters"
        onEmptyAction={() => {
          setSearch('');
          setStockFilter('All');
        }}
      />

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingMed}
        onClose={() => setEditingMed(null)}
        title={`Edit ${editingMed?.name || ''}`}
        subtitle="Update indicative price, stock quantity, and pack details"
      >
        {editingMed && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Medicine Name</label>
                <input
                  type="text"
                  value={editingMed.name}
                  onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
                <input
                  type="text"
                  value={editingMed.brand}
                  onChange={(e) => setEditingMed({ ...editingMed, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wholesale Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingMed.price}
                  onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Available Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={editingMed.stock}
                  onChange={(e) => setEditingMed({ ...editingMed, stock: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Minimum Order Qty</label>
                <input
                  type="number"
                  min="1"
                  value={editingMed.moq}
                  onChange={(e) => setEditingMed({ ...editingMed, moq: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Pack Size</label>
                <input
                  type="text"
                  value={editingMed.packSize}
                  onChange={(e) => setEditingMed({ ...editingMed, packSize: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deletingMed}
        onClose={() => setDeletingMed(null)}
        title="Remove Medicine Listing"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeletingMed(null)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                deleteMedicine(deletingMed.id);
                setDeletingMed(null);
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
            >
              Confirm Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to remove <strong className="text-[#15345B]">{deletingMed?.name}</strong> from your wholesale inventory?
        </p>
      </Modal>
    </div>
  );
}

export function AddMedicinePage() {
  const { addMedicine } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    brand: '',
    genericName: '',
    saltComposition: '',
    category: 'Antibiotics',
    strength: '',
    dosageForm: 'Tablet',
    packSize: '10x10 Strip',
    price: '',
    stock: '',
    moq: '10',
    imageUrl: '',
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, imageUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addMedicine(form);
    navigate('/wholesaler/inventory');
  };

  return (
    <div className="max-w-4xl">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-[#15345B]">Add New Medicine SKU</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publish a new medicine listing to your wholesale catalog (stored in local demo state).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Medicine Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Amoxil-CV 625"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Brand *</label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g., GlaxoCare Demo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Generic Name *</label>
            <input
              type="text"
              value={form.genericName}
              onChange={(e) => setForm({ ...form, genericName: e.target.value })}
              placeholder="e.g., Amoxicillin & Clavulanate"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Salt Composition *</label>
            <input
              type="text"
              value={form.saltComposition}
              onChange={(e) => setForm({ ...form, saltComposition: e.target.value })}
              placeholder="e.g., Amoxicillin 500mg + Clavulanic Acid 125mg"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Therapeutic Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
            >
              {MEDICINE_CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Strength *</label>
            <input
              type="text"
              value={form.strength}
              onChange={(e) => setForm({ ...form, strength: e.target.value })}
              placeholder="e.g., 625mg or 100ml"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Dosage Form *</label>
            <select
              value={form.dosageForm}
              onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
            >
              {DOSAGE_FORMS.filter((f) => f !== 'All Forms').map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pack Size *</label>
            <input
              type="text"
              value={form.packSize}
              onChange={(e) => setForm({ ...form, packSize: e.target.value })}
              placeholder="e.g., 10x10 Strip"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Wholesale Price (₹) *</label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="e.g., 145.00"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Available Quantity (Packs) *</label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="e.g., 250"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Minimum Order Quantity *</label>
            <input
              type="number"
              min="1"
              value={form.moq}
              onChange={(e) => setForm({ ...form, moq: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Medicine Image Upload</label>
            <label className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-[#F5F8FC] hover:border-[#16A6A1] cursor-pointer">
              <ImagePlus className="w-5 h-5 text-[#16A6A1] shrink-0" />
              <span className="text-xs text-slate-600 truncate">
                {form.imageUrl ? 'Image selected (click to change)' : 'Upload pack photo (PNG/JPG)'}
              </span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/wholesaler/inventory')}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] cursor-pointer"
          >
            Publish Medicine to Inventory
          </button>
        </div>
      </form>
    </div>
  );
}

export function BulkUploadPage() {
  const { addBulkMedicines, addToast } = useApp();
  const navigate = useNavigate();
  const [previewRows, setPreviewRows] = useState([]);
  const [fileName, setFileName] = useState('');

  const handleDownloadTemplate = () => {
    const csv = [
      'name,brand,genericName,saltComposition,category,strength,dosageForm,packSize,price,stock,moq',
      'Cefixime-O 200,AlkemCare Demo,Cefixime Trihydrate,Cefixime 200mg,Antibiotics,200mg,Tablet,10x10 Strip,112.5,240,10',
      'RosuStat 10,SunLife Demo,Rosuvastatin Calcium,Rosuvastatin 10mg,Cardiovascular,10mg,Tablet,10x15 Strip,144.0,180,10',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'medistock_bulk_inventory_template.csv';
    link.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded sample CSV template.', 'info');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const lines = String(ev.target.result || '')
          .split(/\r?\n/)
          .filter(Boolean);
        if (lines.length > 1) {
          const parsed = lines.slice(1).map((line) => {
            const cols = line.split(',').map((c) => c.trim());
            return {
              name: cols[0] || 'Imported Med',
              brand: cols[1] || 'Generic Brand',
              genericName: cols[2] || 'Generic Salt',
              saltComposition: cols[3] || cols[2] || 'Standard Formulation',
              category: cols[4] || 'Antibiotics',
              strength: cols[5] || '500mg',
              dosageForm: cols[6] || 'Tablet',
              packSize: cols[7] || '10x10 Strip',
              price: Number(cols[8]) || 95,
              stock: Number(cols[9]) || 100,
              moq: Number(cols[10]) || 10,
            };
          });
          setPreviewRows(parsed);
          addToast(`Parsed ${parsed.length} rows from ${file.name}.`, 'success');
          return;
        }
        setPreviewRows(SAMPLE_BULK_ROWS);
      };
      reader.readAsText(file);
    } else {
      setPreviewRows(SAMPLE_BULK_ROWS);
      addToast(`Loaded preview for ${file.name}.`, 'info');
    }
  };

  const handleImport = () => {
    if (!previewRows.length) return;
    addBulkMedicines(previewRows);
    navigate('/wholesaler/inventory');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#15345B]">Excel / CSV Bulk Inventory Upload</h2>
              <p className="text-xs text-slate-500">Upload multiple medicine SKUs and stock counts at once.</p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#15345B] hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#16A6A1]" />
              Download Sample Template
            </button>
          </div>

          <label className="block border-2 border-dashed border-slate-300 hover:border-[#16A6A1] rounded-2xl p-8 text-center bg-[#F5F8FC] transition-colors cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#16A6A1] mx-auto mb-3 shadow-2xs">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#15345B]">
              {fileName ? `Selected: ${fileName}` : 'Click to upload CSV or Excel (.xlsx) file'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Supports .csv, .xlsx up to 5,000 SKUs per upload
            </p>
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setFileName('sample_wholesaler_catalog.csv');
                setPreviewRows(SAMPLE_BULK_ROWS);
              }}
              className="text-xs font-semibold text-[#16A6A1] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Load Sample Upload Preview (3 SKUs)
            </button>

            {previewRows.length > 0 && (
              <button
                type="button"
                onClick={handleImport}
                className="px-5 py-2.5 rounded-xl bg-[#15345B] text-white text-xs sm:text-sm font-semibold hover:bg-[#1E4473] cursor-pointer"
              >
                Import {previewRows.length} Valid SKUs
              </button>
            )}
          </div>
        </div>

        {/* Upload Instructions */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <h3 className="text-base font-bold text-[#15345B]">Upload Instructions</h3>
          <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#16A6A1]/15 text-[#118A85] font-bold flex items-center justify-center shrink-0">1</span>
              Download the standard CSV template to ensure column headers match.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#16A6A1]/15 text-[#118A85] font-bold flex items-center justify-center shrink-0">2</span>
              Include medicine name, salt composition, strength, pack size, indicative price, and stock quantity.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#16A6A1]/15 text-[#118A85] font-bold flex items-center justify-center shrink-0">3</span>
              Review the parsed table preview below before importing into your live demo catalog.
            </li>
          </ul>
        </div>
      </div>

      {/* Upload Preview Area */}
      {previewRows.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#15345B]">
            Upload Preview ({previewRows.length} Ready to Import)
          </h3>
          <DataTable
            data={previewRows}
            keyExtractor={(r, idx) => `${r.name}-${idx}`}
            columns={[
              { key: 'name', header: 'Medicine Name', render: (r) => <span className="font-bold text-[#15345B]">{r.name}</span> },
              { key: 'brand', header: 'Brand' },
              { key: 'saltComposition', header: 'Salt Composition' },
              { key: 'strength', header: 'Strength' },
              { key: 'packSize', header: 'Pack Size' },
              { key: 'price', header: 'Price', align: 'right', render: (r) => `₹${Number(r.price).toFixed(2)}` },
              { key: 'stock', header: 'Qty', align: 'right' },
              { key: 'status', header: 'Validation', render: () => <StatusBadge status="Verified" /> },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export function PriceManagementPage() {
  const { currentUser, medicines, updateMedicine, addToast } = useApp();
  const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
  const myMeds = medicines.filter((m) => m.wholesalerId === (currentUser?.id || 'ws-1') || m.wholesalerName === wsName);

  const [drafts, setDrafts] = useState({});

  const handleDraftChange = (id, field, val) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [field]: val },
    }));
  };

  const handleSaveRow = (med) => {
    const d = drafts[med.id];
    if (!d) return;
    updateMedicine(med.id, {
      price: d.price !== undefined ? Number(d.price) : med.price,
      moq: d.moq !== undefined ? Number(d.moq) : med.moq,
    });
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[med.id];
      return next;
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'Medicine',
      render: (m) => (
        <div>
          <p className="font-bold text-[#15345B]">{m.name}</p>
          <p className="text-xs text-slate-500">{m.strength} • {m.packSize}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Wholesale Price (₹ Demo)',
      render: (m) => {
        const val = drafts[m.id]?.price ?? m.price;
        return (
          <input
            type="number"
            step="0.01"
            value={val}
            onChange={(e) => handleDraftChange(m.id, 'price', e.target.value)}
            className="w-28 px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#16A6A1]"
          />
        );
      },
    },
    {
      key: 'moq',
      header: 'Min Order Qty',
      render: (m) => {
        const val = drafts[m.id]?.moq ?? m.moq;
        return (
          <input
            type="number"
            min="1"
            value={val}
            onChange={(e) => handleDraftChange(m.id, 'moq', e.target.value)}
            className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
          />
        );
      },
    },
    { key: 'lastUpdated', header: 'Last Updated' },
    {
      key: 'save',
      header: 'Action',
      align: 'right',
      render: (m) => {
        const dirty = !!drafts[m.id];
        return (
          <button
            type="button"
            disabled={!dirty}
            onClick={() => handleSaveRow(m)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              dirty
                ? 'bg-[#16A6A1] text-white hover:bg-[#118A85]'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            Update Price
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#15345B]">Indicative Wholesale Price Controls</h2>
          <p className="text-xs text-slate-500">Adjust unit pack prices and minimum order quantities inline.</p>
        </div>
        <button
          type="button"
          onClick={() => addToast('Indicative pricing synced across retailer discovery (demo).', 'success')}
          className="px-4 py-2 rounded-xl bg-[#15345B] text-white text-xs font-semibold hover:bg-[#1E4473] cursor-pointer"
        >
          Sync Rate Card
        </button>
      </div>

      <DataTable columns={columns} data={myMeds} />
    </div>
  );
}

export function WholesalerOrdersPage({ historyOnly = false }) {
  const { currentUser, orders, updateOrderStatus } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';

  const filteredOrders = useMemo(() => {
    const base = orders.filter((o) => o.wholesalerId === (currentUser?.id || 'ws-1') || o.wholesalerName === wsName);
    const scoped = historyOnly
      ? base.filter((o) => o.status === 'Completed' || o.status === 'Rejected')
      : base;
    return scoped.filter((o) => statusFilter === 'All' || o.status === statusFilter);
  }, [orders, currentUser, wsName, historyOnly, statusFilter]);

  const statuses = historyOnly
    ? ['All', 'Completed', 'Rejected']
    : ['All', 'Pending', 'Accepted', 'Processing', 'Completed', 'Rejected'];

  const columns = [
    { key: 'id', header: 'Order ID', render: (r) => <span className="font-bold text-[#15345B]">{r.id}</span> },
    { key: 'retailerName', header: 'Retailer Name' },
    {
      key: 'medicines',
      header: 'Medicines',
      render: (r) => (
        <span className="text-xs text-slate-600">
          {r.items.map((i) => i.name).join(', ')}
        </span>
      ),
    },
    {
      key: 'qty',
      header: 'Requested Qty',
      render: (r) => `${r.items.reduce((s, i) => s + i.qty, 0)} packs`,
    },
    { key: 'date', header: 'Order Date' },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      align: 'right',
      render: (r) => <span className="font-semibold">₹{r.totalAmount.toLocaleString('en-IN')}</span>,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          {r.status === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => updateOrderStatus(r.id, 'Accepted')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Accept
              </button>
              <button
                type="button"
                onClick={() => updateOrderStatus(r.id, 'Rejected')}
                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reject
              </button>
            </>
          )}
          {r.status === 'Accepted' && (
            <button
              type="button"
              onClick={() => updateOrderStatus(r.id, 'Processing')}
              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
            >
              Dispatch
            </button>
          )}
          {r.status === 'Processing' && (
            <button
              type="button"
              onClick={() => updateOrderStatus(r.id, 'Completed')}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
            >
              Complete
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelectedOrder(r)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#15345B] hover:bg-slate-200 text-xs font-semibold cursor-pointer"
          >
            View
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap gap-1.5">
        {statuses.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              statusFilter === st
                ? 'bg-[#15345B] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filteredOrders}
        emptyTitle="No incoming orders"
        emptyDescription="No purchase requests match the selected status filter."
      />

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        actions={
          selectedOrder?.status === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => {
                  updateOrderStatus(selectedOrder.id, 'Rejected');
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
              >
                Reject Order
              </button>
              <button
                type="button"
                onClick={() => {
                  updateOrderStatus(selectedOrder.id, 'Accepted');
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#16A6A1] text-white hover:bg-[#118A85] cursor-pointer"
              >
                Accept Order
              </button>
            </>
          )
        }
      />
    </div>
  );
}
