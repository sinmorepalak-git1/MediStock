import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Scale,
  PackageCheck,
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Store,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  Clock,
  Layers,
} from 'lucide-react';
import Logo from '../components/ui/Logo';
import { useApp } from '../context/AppContext';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { loginAsRole } = useApp();
  const navigate = useNavigate();

  const handleQuickDemo = (role) => {
    loginAsRole(role);
    navigate(`/${role}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#243247] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none">
            <Logo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-[#15345B] transition-colors">Home</a>
            <a href="#features" className="hover:text-[#15345B] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#15345B] transition-colors">How It Works</a>
            <a href="#about" className="hover:text-[#15345B] transition-colors">About</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#15345B] hover:bg-slate-100 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/login?mode=register"
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] transition-colors shadow-xs"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Home</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">How It Works</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">About</a>
            </div>
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <Link
                to="/login"
                className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-[#15345B]"
              >
                Login
              </Link>
              <Link
                to="/login?mode=register"
                className="flex-1 text-center py-2.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#16A6A1]/10 border border-[#16A6A1]/25 text-[#118A85] text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Smart Medicine Inventory & Wholesaler Discovery Platform
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#15345B] leading-[1.15] tracking-tight">
                Smarter Medicine Procurement Starts Here.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                MediStock connects verified medical retailers and pharmacies with trusted pharmaceutical
                wholesalers. Search formulations by salt or brand, compare indicative wholesale pricing,
                check stock availability, and submit structured purchase requests in one unified workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#features"
                  className="px-6 py-3 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] transition-colors inline-flex items-center gap-2 shadow-sm"
                >
                  Explore Platform
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/login"
                  className="px-6 py-3 rounded-xl bg-[#16A6A1] text-white text-sm font-semibold hover:bg-[#118A85] transition-colors inline-flex items-center gap-2 shadow-sm"
                >
                  Get Started
                </Link>
              </div>

              {/* Instant role launch pills for demo */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Interactive Frontend Demo Portals
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('retailer')}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F5F8FC] hover:bg-slate-200/70 text-[#15345B] border border-slate-200 transition-colors cursor-pointer"
                  >
                    Retailer Demo →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('wholesaler')}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F5F8FC] hover:bg-slate-200/70 text-[#15345B] border border-slate-200 transition-colors cursor-pointer"
                  >
                    Wholesaler Demo →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('admin')}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F5F8FC] hover:bg-slate-200/70 text-[#15345B] border border-slate-200 transition-colors cursor-pointer"
                  >
                    Admin Demo →
                  </button>
                </div>
              </div>
            </div>

            {/* Healthcare Dashboard Illustration / Visual */}
            <div className="lg:col-span-6">
              <div className="relative bg-[#F5F8FC] rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-lg">
                {/* Browser chrome header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      medistock.app/retailer/compare
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">
                    Demo Preview
                  </span>
                </div>

                {/* Search bar preview */}
                <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-3 mb-4 shadow-2xs">
                  <div className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Search className="w-4 h-4 text-[#16A6A1]" />
                    <span className="font-medium">Amoxil-CV 625</span>
                    <span className="hidden sm:inline text-xs text-slate-400">
                      • Amoxicillin 500mg + Clavulanic Acid 125mg
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700">
                    4 Verified Suppliers
                  </span>
                </div>

                {/* Comparison rows */}
                <div className="space-y-2.5">
                  {[
                    { name: 'NovaMed Logistics Pvt. Ltd.', loc: 'New Delhi', price: '₹164.00', stock: '310 packs', badge: 'Best Rate', highlight: true },
                    { name: 'Apex MedSupply Distributors', loc: 'Mumbai', price: '₹168.50', stock: '420 packs', badge: 'Fastest SLA', highlight: false },
                    { name: 'CareLine Pharma Wholesale', loc: 'Bengaluru', price: '₹172.00', stock: '185 packs', badge: 'Low MOQ (5)', highlight: false },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className={`bg-white rounded-xl p-3.5 border flex items-center justify-between gap-3 ${
                        row.highlight ? 'border-[#16A6A1] ring-1 ring-[#16A6A1]/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm font-bold text-[#15345B] truncate">{row.name}</p>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#16A6A1]/12 text-[#118A85] shrink-0">
                            {row.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {row.loc} • Available: {row.stock}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-[#15345B]">{row.price}</p>
                        <p className="text-[10px] text-slate-400">Indicative / pack</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mini footer KPI strip */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Order SLA</p>
                    <p className="text-sm font-bold text-[#15345B] mt-0.5">12–24 hrs</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Drug Licenses</p>
                    <p className="text-sm font-bold text-emerald-600 mt-0.5">100% Checked</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Stock Sync</p>
                    <p className="text-sm font-bold text-[#16A6A1] mt-0.5">Simulated Live</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section (Clearly marked Demo Data) */}
      <section className="bg-[#15345B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#16A6A1]">
              Platform Snapshot
            </p>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/15">
              Illustrative Demo Data Only
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { value: '1,250+', label: 'Verified Pharmacy Retailers (Demo)' },
              { value: '180+', label: 'Licensed Pharma Wholesalers (Demo)' },
              { value: '24,000+', label: 'Indexed Medicine SKUs (Demo)' },
              { value: '98.4%', label: 'Order Fulfillment Accuracy (Demo)' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/6 border border-white/10 rounded-2xl p-5">
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#15345B] mt-2">
              Built for Modern Pharmaceutical Supply Chains
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3">
              Replace fragmented phone calls and spreadsheets with structured medicine discovery,
              transparent price comparison, and reliable order workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Search,
                title: 'Smart Medicine Search',
                desc: 'Instantly locate formulations by brand name, generic molecule, salt composition, strength, or dosage form.',
              },
              {
                icon: Scale,
                title: 'Wholesale Price Comparison',
                desc: 'Evaluate indicative wholesale rates, minimum order quantities, and distributor locations side by side.',
              },
              {
                icon: PackageCheck,
                title: 'Real-Time Stock Visibility',
                desc: 'Prevent backorders with clear stock indicators, reorder alerts, and timestamped inventory updates.',
              },
              {
                icon: ClipboardList,
                title: 'Simplified Order Management',
                desc: 'Submit purchase requests, track approval states from Pending to Completed, and access GST invoice previews.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-[#16A6A1]/12 text-[#118A85] flex items-center justify-center mb-4">
                  <feat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#15345B]">{feat.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
              Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#15345B] mt-2">
              How MediStock Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Three streamlined steps from medicine lookup to confirmed wholesale dispatch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Search Medicines',
                desc: 'Filter across categories, strengths, and dosage forms or look up specific salt compositions in seconds.',
              },
              {
                step: '02',
                title: 'Compare Wholesalers',
                desc: 'Review verified distributors side by side on indicative price, stock quantity, MOQ, and delivery SLA.',
              },
              {
                step: '03',
                title: 'Submit Orders',
                desc: 'Send digital purchase requests directly to your chosen wholesaler and track fulfillment in real time.',
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="relative bg-[#F5F8FC] rounded-2xl border border-slate-200/80 p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-xl bg-[#15345B] text-white font-bold text-sm flex items-center justify-center">
                    {item.step}
                  </span>
                  {idx < 2 && (
                    <ArrowRight className="hidden md:block w-5 h-5 text-[#16A6A1]" />
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#15345B]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Separate Sections for Retailers and Wholesalers */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Retailers Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-9 shadow-xs flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#15345B]/8 text-[#15345B] text-xs font-bold mb-4">
                <Store className="w-4 h-4 text-[#16A6A1]" />
                For Medical Retailers & Pharmacies
              </div>
              <h3 className="text-2xl font-extrabold text-[#15345B]">
                Restock Faster With Full Market Visibility
              </h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Designed for retail pharmacy owners and hospital dispensaries to cut procurement
                time and source verified stock reliably.
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#243247]">
                {[
                  'Compare multiple verified wholesalers per medicine SKU',
                  'Track live-style order statuses from Pending to Completed',
                  'Access frequently purchased items and monthly spend analytics',
                  'Download GST invoice summaries for pharmacy accounting',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleQuickDemo('retailer')}
                className="px-5 py-2.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] inline-flex items-center gap-2 cursor-pointer"
              >
                Open Retailer Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Wholesalers Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-9 shadow-xs flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16A6A1]/12 text-[#118A85] text-xs font-bold mb-4">
                <Building2 className="w-4 h-4" />
                For Medicine Wholesalers & Distributors
              </div>
              <h3 className="text-2xl font-extrabold text-[#15345B]">
                Manage Catalogs, Pricing & Incoming Orders
              </h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Built for licensed pharmaceutical distributors to publish catalog stock, upload bulk
                CSV price lists, and fulfill pharmacy requests seamlessly.
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#243247]">
                {[
                  'Add single SKUs or bulk-import inventory via CSV template',
                  'Receive automatic low-stock alerts before shortages occur',
                  'Approve or reject incoming retailer purchase requests in one click',
                  'Monitor monthly revenue trends and inventory valuation',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleQuickDemo('wholesaler')}
                className="px-5 py-2.5 rounded-xl bg-[#16A6A1] text-white text-sm font-semibold hover:bg-[#118A85] inline-flex items-center gap-2 cursor-pointer"
              >
                Open Wholesaler Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#F5F8FC] rounded-3xl border border-slate-200/80 p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#16A6A1]">
                About MediStock
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#15345B]">
                Bringing Enterprise Clarity to Healthcare Procurement
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                MediStock is designed around strict pharmaceutical compliance and operational speed.
                Every retailer and wholesaler on the platform undergoes drug license verification,
                giving both sides confidence in every transaction.
              </p>
              <div className="flex flex-wrap gap-6 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15345B]">
                  <TrendingUp className="w-4 h-4 text-[#16A6A1]" />
                  Transparent Pricing Discovery
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15345B]">
                  <Clock className="w-4 h-4 text-[#16A6A1]" />
                  Rapid Order Turnaround
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15345B]">
                  <Layers className="w-4 h-4 text-[#16A6A1]" />
                  Audit-Ready Compliance
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl bg-[#15345B] text-white text-sm font-semibold text-center hover:bg-[#1E4473] transition-colors"
              >
                Launch Interactive Demo
              </Link>
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-[#15345B] text-sm font-semibold text-center hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Explore Admin Control Center
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#15345B] text-slate-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Logo variant="light" size="md" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Smart Medicine Inventory & Wholesaler Discovery Platform. Frontend interactive
              demonstration with fictional healthcare supply chain data.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#home" className="hover:text-white">Home</a></li>
              <li><a href="#features" className="hover:text-white">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
              <li><a href="#about" className="hover:text-white">About MediStock</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-3">Demo Portals</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => handleQuickDemo('retailer')} className="hover:text-white cursor-pointer">
                  Retailer Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleQuickDemo('wholesaler')} className="hover:text-white cursor-pointer">
                  Wholesaler Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleQuickDemo('admin')} className="hover:text-white cursor-pointer">
                  Admin Operations Panel
                </button>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">Role Login & Registration</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-3">Contact (Demo)</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#16A6A1]" />
                support@medistock.demo
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#16A6A1]" />
                <a href="tel:+919075458109" className="hover:text-white">
                  +91 9075458109
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                Nagpur, Maharashtra, India
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-slate-400">
          © 2026 MediStock. Frontend Demonstration Interface — All listings and metrics use fictional sample data.
        </div>
      </footer>
    </div>
  );
}
