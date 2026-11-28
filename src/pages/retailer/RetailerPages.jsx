import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  IndianRupee,
  Search,
  LayoutGrid,
  List,
  Scale,
  MapPin,
  Star,
  ArrowRight,
  Pill,
  ShieldCheck,
  SlidersHorizontal,
  RotateCcw,
  FileText,
  Store,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MEDICINE_CATEGORIES,
  DOSAGE_FORMS,
  STRENGTH_FILTERS,
  RETAILER_ACTIVITY_DATA,
} from '../../data/mockData';
import StatCard from '../../components/ui/StatCard';
import StatusBadge, { getStockStatus } from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import OrderDetailsModal from '../../components/shared/OrderDetailsModal';
import { ChartCard, OrderActivityAreaChart } from '../../components/charts/AnalyticsCharts';

export function RetailerOverview() {
  const { currentUser, orders, medicines, setSelectedCompareMedicineId } = useApp();
  const navigate = useNavigate();
  const [viewOrder, setViewOrder] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const myOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.retailerId === currentUser?.id ||
          o.retailerName === (currentUser?.businessName || 'CityCare Pharmacy')
      ),
    [orders, currentUser]
  );

  const pendingOrdersList = useMemo(
    () => myOrders.filter((o) => o.status === 'Pending' || o.status === 'Processing'),
    [myOrders]
  );
  const pendingCount = pendingOrdersList.length;
  const completedCount = myOrders.filter((o) => o.status === 'Completed').length;
  const totalPurchaseValue = myOrders
    .filter((o) => o.status !== 'Rejected')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const frequentMeds = medicines.filter((m) => m.frequentlyPurchased).slice(0, 4);

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'desc' }
    );
  };

  const sortedRecentOrders = useMemo(() => {
    const list = [...myOrders];
    list.sort((a, b) => {
      const dir = sortConfig.direction === 'asc' ? 1 : -1;
      if (sortConfig.key === 'totalAmount') return (a.totalAmount - b.totalAmount) * dir;
      if (sortConfig.key === 'date') return a.date.localeCompare(b.date) * dir;
      return String(a[sortConfig.key] || '').localeCompare(String(b[sortConfig.key] || '')) * dir;
    });
    return list.slice(0, 5);
  }, [myOrders, sortConfig]);

  const recentColumns = [
    { key: 'id', header: 'Order ID', sortable: true, render: (r) => <span className="font-bold text-[#15345B]">{r.id}</span> },
    { key: 'wholesalerName', header: 'Wholesaler', sortable: true },
    { key: 'date', header: 'Order Date', sortable: true },
    { key: 'itemsCount', header: 'Items', render: (r) => `${r.itemsCount} SKUs` },
    {
      key: 'totalAmount',
      header: 'Total (Demo)',
      align: 'right',
      sortable: true,
      render: (r) => <span className="font-semibold">₹{r.totalAmount.toLocaleString('en-IN')}</span>,
    },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'Details',
      align: 'right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setViewOrder(r)}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
        >
          View
        </button>
      ),
    },
  ];

  const quickActions = [
    {
      label: 'Search Medicines',
      desc: 'Filter by brand, salt & strength',
      icon: Search,
      tone: 'bg-[#15345B] text-white',
      onClick: () => navigate('/retailer/find-medicines'),
    },
    {
      label: 'Compare Wholesalers',
      desc: 'Check indicative rates & MOQs',
      icon: Scale,
      tone: 'bg-[#16A6A1] text-white',
      onClick: () => navigate('/retailer/compare-prices'),
    },
    {
      label: 'Track My Orders',
      desc: `${pendingCount} active procurement requests`,
      icon: ShoppingBag,
      tone: 'bg-amber-50 text-amber-700 border border-amber-200',
      onClick: () => navigate('/retailer/orders'),
    },
    {
      label: 'Review GST Invoices',
      desc: 'View & download billing previews',
      icon: FileText,
      tone: 'bg-[#F5F8FC] text-[#15345B] border border-slate-200',
      onClick: () => navigate('/retailer/invoices'),
    },
    {
      label: 'My Pharmacy Shop',
      desc: 'Verify license & delivery address',
      icon: Store,
      tone: 'bg-[#F5F8FC] text-[#15345B] border border-slate-200',
      onClick: () => navigate('/retailer/shop'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A6A1]">
            Retailer Procurement Hub • Demo
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#15345B] mt-0.5">
            Welcome back, {currentUser?.name}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {currentUser?.businessName} • {currentUser?.location} • Drug Lic: {currentUser?.licenseNo}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/retailer/find-medicines')}
            className="px-4 py-2.5 rounded-xl bg-[#15345B] text-white text-xs sm:text-sm font-semibold hover:bg-[#1E4473] inline-flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Find Medicines
          </button>
          <button
            type="button"
            onClick={() => navigate('/retailer/compare-prices')}
            className="px-4 py-2.5 rounded-xl bg-[#16A6A1] text-white text-xs sm:text-sm font-semibold hover:bg-[#118A85] inline-flex items-center gap-2 cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            Compare Prices
          </button>
        </div>
      </div>

      {/* Four Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={myOrders.length}
          subtitle="All submitted purchase requests"
          icon={ShoppingBag}
          tone="navy"
          badge="Demo"
          onClick={() => navigate('/retailer/orders')}
        />
        <StatCard
          title="Pending Orders"
          value={pendingCount}
          subtitle="Awaiting wholesaler confirmation"
          icon={Clock}
          tone="amber"
          badge="Demo"
          onClick={() => navigate('/retailer/orders')}
        />
        <StatCard
          title="Completed Orders"
          value={completedCount}
          subtitle="Verified and delivered"
          icon={CheckCircle2}
          tone="green"
          badge="Demo"
          onClick={() => navigate('/retailer/order-history')}
        />
        <StatCard
          title="Total Purchase Value"
          value={`₹${totalPurchaseValue.toLocaleString('en-IN')}`}
          subtitle="Indicative demo spend"
          icon={IndianRupee}
          tone="teal"
          badge="Demo"
          onClick={() => navigate('/retailer/invoices')}
        />
      </div>

      {/* Quick Actions Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#16A6A1]" />
            <h3 className="text-sm font-bold text-[#15345B] uppercase tracking-wider">Quick Actions</h3>
          </div>
          <span className="text-[11px] text-slate-400">One-click procurement shortcuts</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={act.onClick}
                className="text-left p-3.5 rounded-xl border border-slate-200/80 hover:border-[#16A6A1]/60 hover:shadow-xs transition-all flex items-start gap-3 bg-white cursor-pointer group"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${act.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#15345B] group-hover:text-[#16A6A1] transition-colors truncate">
                    {act.label}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{act.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Order Activity Chart + Frequently Purchased Medicines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartCard
            title="Order Activity & Procurement Trend"
            subtitle="Monthly purchase requests submitted over the last 6 months"
            badge="Illustrative Demo Data"
          >
            <OrderActivityAreaChart data={RETAILER_ACTIVITY_DATA} dataKey="orders" />
          </ChartCard>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#15345B]">Frequently Purchased Medicines</h3>
              <p className="text-xs text-slate-500">Quick restock from verified suppliers</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/retailer/find-medicines')}
              className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
            >
              Browse All
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {frequentMeds.map((med) => {
              const bestOffer = [...med.offers].sort((a, b) => a.price - b.price)[0];
              return (
                <div
                  key={med.id}
                  className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#15345B] truncate">{med.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {med.brand} • {med.strength} • {med.packSize}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-bold text-[#15345B]">
                        From ₹{bestOffer?.price.toFixed(2)}
                      </p>
                      <p className="text-[10px] text-slate-400">{med.offers.length} suppliers</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCompareMedicineId(med.id);
                        navigate('/retailer/compare-prices');
                      }}
                      className="p-2 rounded-lg bg-white border border-slate-200 text-[#15345B] hover:border-[#16A6A1] hover:text-[#16A6A1] cursor-pointer"
                      title="Compare Wholesalers"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pending Order Requests + Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#15345B]">Pending Order Requests</h3>
              <p className="text-xs text-slate-500">Orders awaiting confirmation or dispatch</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {pendingOrdersList.length}
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {pendingOrdersList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No pending order requests at the moment.
              </div>
            ) : (
              pendingOrdersList.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#15345B]">{ord.id}</span>
                    <StatusBadge status={ord.status} />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 truncate">{ord.wholesalerName}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {ord.items.map((i) => `${i.name} (${i.qty})`).join(', ')}
                  </p>
                  <div className="pt-1.5 border-t border-slate-200/70 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#15345B]">
                      ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewOrder(ord)}
                      className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
                    >
                      Inspect →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="xl:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#15345B]">Recent Orders</h3>
              <p className="text-xs text-slate-500">Click column headers to sort recent purchase requests</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/retailer/orders')}
              className="text-xs font-semibold text-[#16A6A1] hover:underline cursor-pointer"
            >
              View All Orders →
            </button>
          </div>
          <DataTable
            columns={recentColumns}
            data={sortedRecentOrders}
            sortConfig={sortConfig}
            onSort={handleSort}
          />
        </div>
      </div>

      <OrderDetailsModal order={viewOrder} onClose={() => setViewOrder(null)} />
    </div>
  );
}

export function FindMedicinesPage() {
  const { medicines, setSelectedCompareMedicineId } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [brandFilter, setBrandFilter] = useState('All Brands');
  const [dosageForm, setDosageForm] = useState('All Forms');
  const [strength, setStrength] = useState('All Strengths');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState('cards');
  const [inStockOnly, setInStockOnly] = useState(false);

  const brandOptions = useMemo(
    () => ['All Brands', ...Array.from(new Set(medicines.map((m) => m.brand))).sort()],
    [medicines]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = medicines.filter((m) => {
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.saltComposition.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q);
      const matchesCategory = category === 'All Categories' || m.category === category;
      const matchesBrand = brandFilter === 'All Brands' || m.brand === brandFilter;
      const matchesForm = dosageForm === 'All Forms' || m.dosageForm === dosageForm;
      const matchesStrength = strength === 'All Strengths' || m.strength === strength;
      const totalOfferStock = m.offers.reduce((acc, o) => acc + o.stock, 0);
      const matchesStock = !inStockOnly || totalOfferStock > 0;
      return matchesQuery && matchesCategory && matchesBrand && matchesForm && matchesStrength && matchesStock;
    });

    list.sort((a, b) => {
      const aMin = Math.min(...a.offers.map((o) => o.price));
      const bMin = Math.min(...b.offers.map((o) => o.price));
      const aStock = a.offers.reduce((s, o) => s + o.stock, 0);
      const bStock = b.offers.reduce((s, o) => s + o.stock, 0);
      if (sortBy === 'price-asc') return aMin - bMin;
      if (sortBy === 'price-desc') return bMin - aMin;
      if (sortBy === 'stock-desc') return bStock - aStock;
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [medicines, query, category, brandFilter, dosageForm, strength, sortBy, inStockOnly]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All Categories');
    setBrandFilter('All Brands');
    setDosageForm('All Forms');
    setStrength('All Strengths');
    setSortBy('name-asc');
    setInStockOnly(false);
  };

  const handleCompare = (medId) => {
    setSelectedCompareMedicineId(medId);
    navigate('/retailer/compare-prices');
  };

  const tableColumns = [
    {
      key: 'name',
      header: 'Medicine & Generic',
      render: (m) => (
        <div>
          <p className="font-bold text-[#15345B]">{m.name}</p>
          <p className="text-xs text-slate-500">{m.genericName} • {m.saltComposition}</p>
        </div>
      ),
    },
    { key: 'brand', header: 'Brand' },
    { key: 'strength', header: 'Strength' },
    { key: 'dosageForm', header: 'Dosage Form' },
    { key: 'packSize', header: 'Pack Size' },
    {
      key: 'availability',
      header: 'Availability',
      render: (m) => {
        const totalStock = m.offers.reduce((s, o) => s + o.stock, 0);
        return (
          <div className="space-y-0.5">
            <StatusBadge status={getStockStatus(totalStock, m.reorderLevel)} />
            <p className="text-[11px] text-slate-400">{totalStock} packs across {m.offers.length} suppliers</p>
          </div>
        );
      },
    },
    {
      key: 'compare',
      header: 'Wholesalers',
      align: 'right',
      render: (m) => (
        <button
          type="button"
          onClick={() => handleCompare(m.id)}
          className="px-3 py-1.5 rounded-xl bg-[#16A6A1] text-white text-xs font-semibold hover:bg-[#118A85] cursor-pointer"
        >
          Compare ({m.offers.length})
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by medicine name, brand, generic name, or salt composition (e.g., Amoxicillin, Metformin)..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-[#15345B] focus:outline-none focus:border-[#16A6A1]"
              aria-label="Sort medicines"
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="price-asc">Sort: Lowest Price</option>
              <option value="price-desc">Sort: Highest Price</option>
              <option value="stock-desc">Sort: Highest Stock</option>
            </select>

            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`p-2.5 rounded-xl border cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#15345B] text-white border-[#15345B]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-2.5 rounded-xl border cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#15345B] text-white border-[#15345B]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {brandOptions.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={strength}
            onChange={(e) => setStrength(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {STRENGTH_FILTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={dosageForm}
            onChange={(e) => setDosageForm(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {DOSAGE_FORMS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {MEDICINE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#16A6A1] focus:ring-[#16A6A1]"
              />
              In Stock Only
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#16A6A1] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-[#15345B]">{filtered.length}</strong> medicine listings (Demo Catalog)
        </span>
        <span className="inline-flex items-center gap-1">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Indicative wholesale prices shown
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No medicines match your filters"
          description="Try searching by generic name or salt composition, or clear active brand/strength filters."
          actionLabel="Clear All Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'table' ? (
        <DataTable columns={tableColumns} data={filtered} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((med) => {
            const totalStock = med.offers.reduce((s, o) => s + o.stock, 0);
            const lowestPrice = Math.min(...med.offers.map((o) => o.price));
            const status = getStockStatus(totalStock, med.reorderLevel);

            return (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#15345B]/8 text-[#15345B]">
                      {med.category}
                    </span>
                    <StatusBadge status={status} />
                  </div>

                  <h3 className="text-base font-bold text-[#15345B] mt-3">{med.name}</h3>
                  <p className="text-xs font-semibold text-[#16A6A1] mt-0.5">
                    {med.brand} • <span className="text-slate-500 font-normal">{med.genericName}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{med.saltComposition}</p>

                  <div className="grid grid-cols-3 gap-2 mt-4 p-3 rounded-xl bg-[#F5F8FC] text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Strength</p>
                      <p className="font-bold text-[#15345B] mt-0.5">{med.strength}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Form</p>
                      <p className="font-bold text-[#15345B] mt-0.5">{med.dosageForm}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Pack Size</p>
                      <p className="font-bold text-[#15345B] mt-0.5 truncate" title={med.packSize}>
                        {med.packSize}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400">
                      {totalStock} packs • {med.offers.length} Wholesalers
                    </p>
                    <p className="text-base font-extrabold text-[#15345B]">
                      ₹{lowestPrice.toFixed(2)} <span className="text-xs font-normal text-slate-400">/ pack</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCompare(med.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#15345B] text-white text-xs font-semibold hover:bg-[#1E4473] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    Compare Prices
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ComparePricesPage() {
  const {
    medicines,
    wholesalers,
    selectedCompareMedicineId,
    setSelectedCompareMedicineId,
    submitPurchaseRequest,
  } = useApp();
  const navigate = useNavigate();

  const [sortBy, setSortBy] = useState('price');
  const [viewMode, setViewMode] = useState('cards');
  const [detailWholesaler, setDetailWholesaler] = useState(null);
  const [orderOffer, setOrderOffer] = useState(null);
  const [qty, setQty] = useState(10);
  const [notes, setNotes] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 15 Days');

  const selectedMed =
    medicines.find((m) => m.id === selectedCompareMedicineId) || medicines[0];

  const sortedOffers = useMemo(() => {
    if (!selectedMed) return [];
    const list = [...selectedMed.offers];
    if (sortBy === 'price') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'stock') list.sort((a, b) => b.stock - a.stock);
    if (sortBy === 'moq') list.sort((a, b) => a.moq - b.moq);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [selectedMed, sortBy]);

  const lowestPrice = sortedOffers.length ? Math.min(...sortedOffers.map((o) => o.price)) : 0;

  const openOrderModal = (offer) => {
    setOrderOffer(offer);
    setQty(offer.moq || 10);
    setNotes('');
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!orderOffer || !selectedMed) return;
    submitPurchaseRequest({
      medicine: selectedMed,
      offer: orderOffer,
      quantity: Math.max(Number(qty), orderOffer.moq),
      notes,
      paymentTerms,
    });
    setOrderOffer(null);
    navigate('/retailer/orders');
  };

  const offerColumns = [
    {
      key: 'wholesalerName',
      header: 'Wholesaler',
      render: (o) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#15345B]">{o.wholesalerName}</span>
            {o.price === lowestPrice && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#16A6A1]/15 text-[#118A85]">
                Lowest
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">SLA: {o.deliverySla}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Indicative Price',
      align: 'right',
      render: (o) => <span className="font-bold text-[#15345B]">₹{o.price.toFixed(2)}</span>,
    },
    { key: 'stock', header: 'Available Stock', align: 'right', render: (o) => `${o.stock} packs` },
    { key: 'moq', header: 'Min Order Qty', align: 'right', render: (o) => `${o.moq} packs` },
    { key: 'location', header: 'Location' },
    { key: 'lastUpdated', header: 'Last Updated' },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (o) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailWholesaler(wholesalers.find((w) => w.id === o.wholesalerId) || o)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#15345B] hover:bg-slate-50 cursor-pointer"
          >
            Details
          </button>
          <button
            type="button"
            disabled={o.stock <= 0}
            onClick={() => openOrderModal(o)}
            className="px-3 py-1.5 rounded-xl bg-[#15345B] text-white text-xs font-semibold hover:bg-[#1E4473] disabled:opacity-50 cursor-pointer"
          >
            Select Wholesaler
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Medicine Selector Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A6A1]">
            Wholesale Price Comparison (Indicative Demo Data)
          </span>
          <h2 className="text-lg font-extrabold text-[#15345B]">
            {selectedMed?.name} — {selectedMed?.strength}
          </h2>
          <p className="text-xs text-slate-500">
            {selectedMed?.brand} • {selectedMed?.saltComposition} • {selectedMed?.dosageForm} • {selectedMed?.packSize}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedMed?.id || ''}
            onChange={(e) => setSelectedCompareMedicineId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            {medicines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.strength})
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
          >
            <option value="price">Sort: Lowest Price</option>
            <option value="stock">Sort: Highest Stock</option>
            <option value="moq">Sort: Lowest MOQ</option>
            <option value="rating">Sort: Top Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`p-2.5 rounded-xl border cursor-pointer ${
              viewMode === 'cards' ? 'bg-[#15345B] text-white border-[#15345B]' : 'bg-white text-slate-600 border-slate-200'
            }`}
            title="Card View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`p-2.5 rounded-xl border cursor-pointer ${
              viewMode === 'table' ? 'bg-[#15345B] text-white border-[#15345B]' : 'bg-white text-slate-600 border-slate-200'
            }`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Wholesaler Offers Grid or Table */}
      {viewMode === 'table' ? (
        <DataTable columns={offerColumns} data={sortedOffers} keyExtractor={(o) => o.wholesalerId} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedOffers.map((offer) => {
            const isBestPrice = offer.price === lowestPrice;
            const wsFull = wholesalers.find((w) => w.id === offer.wholesalerId);

            return (
              <div
                key={offer.wholesalerId}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                  isBestPrice ? 'border-[#16A6A1] ring-1 ring-[#16A6A1]/20' : 'border-slate-200/80'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-[#15345B]">{offer.wholesalerName}</h3>
                        {isBestPrice && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#16A6A1]/15 text-[#118A85]">
                            Best Indicative Rate
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-3 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#16A6A1]" />
                          {offer.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {offer.rating}
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xl font-extrabold text-[#15345B]">₹{offer.price.toFixed(2)}</p>
                      <p className="text-[10px] text-slate-400">Indicative / {selectedMed?.packSize}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#F5F8FC] text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Available Stock</p>
                      <p className="font-bold text-[#15345B] mt-0.5">{offer.stock} packs</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Min Order (MOQ)</p>
                      <p className="font-bold text-[#15345B] mt-0.5">{offer.moq} packs</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Last Updated</p>
                      <p className="font-bold text-[#16A6A1] mt-0.5">{offer.lastUpdated}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDetailWholesaler(wsFull || offer)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#15345B] hover:bg-slate-50 cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    disabled={offer.stock <= 0}
                    onClick={() => openOrderModal(offer)}
                    className="px-4 py-2 rounded-xl bg-[#15345B] text-white text-xs font-semibold hover:bg-[#1E4473] disabled:opacity-50 cursor-pointer"
                  >
                    Select Wholesaler
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Wholesaler Details Modal */}
      <Modal
        isOpen={!!detailWholesaler}
        onClose={() => setDetailWholesaler(null)}
        title={detailWholesaler?.name || detailWholesaler?.wholesalerName || 'Wholesaler Details'}
        subtitle="Verified Wholesale Distributor Profile (Demo)"
      >
        {detailWholesaler && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#16A6A1]" />
                <div>
                  <p className="font-bold text-[#15345B]">Drug License Verified</p>
                  <p className="text-xs text-slate-500">
                    {detailWholesaler.licenseNo || 'DL-DEMO-204819'}
                  </p>
                </div>
              </div>
              <StatusBadge status={detailWholesaler.status || 'Verified'} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">Location</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{detailWholesaler.location}</p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">Dispatch SLA</p>
                <p className="font-semibold text-[#15345B] mt-0.5">{detailWholesaler.deliverySla || '24 hrs'}</p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">Fulfillment Rate</p>
                <p className="font-semibold text-emerald-600 mt-0.5">
                  {detailWholesaler.fulfillmentRate || 97.5}%
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400">GSTIN</p>
                <p className="font-semibold text-[#15345B] mt-0.5">
                  {detailWholesaler.gstin || '27AAACA8492K1Z5'}
                </p>
              </div>
            </div>
            {detailWholesaler.address && (
              <p className="text-xs text-slate-600">
                <strong className="text-[#15345B]">Warehouse Address:</strong> {detailWholesaler.address}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Submit Purchase Request Modal */}
      <Modal
        isOpen={!!orderOffer}
        onClose={() => setOrderOffer(null)}
        title="Submit Purchase Request"
        subtitle={orderOffer ? `Supplier: ${orderOffer.wholesalerName}` : ''}
      >
        {orderOffer && selectedMed && (
          <form onSubmit={handleConfirmOrder} className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#15345B]">{selectedMed.name}</p>
                <p className="text-xs text-slate-500">
                  {selectedMed.strength} • {selectedMed.packSize}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#16A6A1]">₹{orderOffer.price.toFixed(2)} / pack</p>
                <p className="text-[11px] text-slate-500">MOQ: {orderOffer.moq} packs</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Order Quantity (Packs)
                </label>
                <input
                  type="number"
                  min={orderOffer.moq}
                  max={orderOffer.stock}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Min {orderOffer.moq} • Available {orderOffer.stock}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Payment Terms
                </label>
                <select
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#16A6A1]"
                >
                  <option>Net 15 Days</option>
                  <option>Net 30 Days</option>
                  <option>UPI on Dispatch</option>
                  <option>NEFT Advance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Delivery Instructions / Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional: batch expiry preference, counter delivery hours..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-900">
                Estimated Purchase Total (Demo)
              </span>
              <span className="text-lg font-extrabold text-emerald-900">
                ₹{(Number(qty || 0) * orderOffer.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setOrderOffer(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#16A6A1] text-white hover:bg-[#118A85] cursor-pointer"
              >
                Submit Purchase Request
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function RetailerOrdersPage({ historyOnly = false }) {
  const { currentUser, orders, setSelectedCompareMedicineId } = useApp();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'desc' }
    );
  };

  const myOrders = useMemo(() => {
    const base = orders.filter(
      (o) =>
        o.retailerId === currentUser?.id ||
        o.retailerName === (currentUser?.businessName || 'CityCare Pharmacy')
    );
    const scoped = historyOnly
      ? base.filter((o) => o.status === 'Completed' || o.status === 'Rejected')
      : base;

    const filtered = scoped.filter((o) => {
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.wholesalerName.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });

    filtered.sort((a, b) => {
      const dir = sortConfig.direction === 'asc' ? 1 : -1;
      if (sortConfig.key === 'totalAmount') return (a.totalAmount - b.totalAmount) * dir;
      if (sortConfig.key === 'quantity') {
        const aQty = a.items.reduce((s, i) => s + i.qty, 0);
        const bQty = b.items.reduce((s, i) => s + i.qty, 0);
        return (aQty - bQty) * dir;
      }
      if (sortConfig.key === 'date') return a.date.localeCompare(b.date) * dir;
      return String(a[sortConfig.key] || '').localeCompare(String(b[sortConfig.key] || '')) * dir;
    });

    return filtered;
  }, [orders, currentUser, historyOnly, statusFilter, search, sortConfig]);

  const statuses = historyOnly
    ? ['All', 'Completed', 'Rejected']
    : ['All', 'Pending', 'Accepted', 'Processing', 'Completed', 'Rejected'];

  const columns = [
    { key: 'id', header: 'Order ID', sortable: true, render: (r) => <span className="font-bold text-[#15345B]">{r.id}</span> },
    {
      key: 'items',
      header: 'Medicine Details',
      render: (r) => (
        <div className="max-w-xs">
          <p className="font-semibold text-[#15345B] text-xs sm:text-sm truncate">
            {r.items.map((i) => `${i.name} (${i.strength})`).join(', ')}
          </p>
          <p className="text-[11px] text-slate-400">
            {r.items.length} line {r.items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
      ),
    },
    { key: 'wholesalerName', header: 'Wholesaler', sortable: true },
    {
      key: 'quantity',
      header: 'Quantity',
      align: 'right',
      sortable: true,
      render: (r) => (
        <span className="font-medium">
          {r.items.reduce((sum, i) => sum + i.qty, 0)} packs
        </span>
      ),
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      align: 'right',
      sortable: true,
      render: (r) => <span className="font-semibold">₹{r.totalAmount.toLocaleString('en-IN')}</span>,
    },
    { key: 'date', header: 'Order Date', sortable: true },
    { key: 'status', header: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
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
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#15345B] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, medicine, or wholesaler..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16A6A1]"
            />
          </div>

          <div className="inline-flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={`${sortConfig.key}-${sortConfig.direction}`}
              onChange={(e) => {
                const [key, direction] = e.target.value.split('-');
                setSortConfig({ key, direction });
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-[#15345B] focus:outline-none focus:border-[#16A6A1]"
              aria-label="Sort orders"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="totalAmount-desc">Highest Amount</option>
              <option value="totalAmount-asc">Lowest Amount</option>
              <option value="quantity-desc">Highest Quantity</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={myOrders}
        sortConfig={sortConfig}
        onSort={handleSort}
        emptyTitle="No orders found"
        emptyDescription="No purchase requests match the selected status or search filter."
        emptyActionLabel="Reset Filters"
        onEmptyAction={() => {
          setStatusFilter('All');
          setSearch('');
        }}
      />

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        actions={
          selectedOrder?.items?.[0]?.medicineId && (
            <button
              type="button"
              onClick={() => {
                setSelectedCompareMedicineId(selectedOrder.items[0].medicineId);
                setSelectedOrder(null);
                navigate('/retailer/compare-prices');
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#16A6A1] text-white hover:bg-[#118A85] cursor-pointer"
            >
              Reorder / Compare Prices
            </button>
          )
        }
      />
    </div>
  );
}
