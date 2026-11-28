import React from 'react';
import { Building2, Calendar, CreditCard, FileText } from 'lucide-react';
import Modal from '../ui/Modal';
import StatusBadge from '../ui/StatusBadge';

export default function OrderDetailsModal({ order, onClose, actions }) {
  return (
    <Modal
      isOpen={!!order}
      onClose={onClose}
      title={order ? `Order ${order.id}` : 'Order Details'}
      subtitle={order ? `Placed on ${order.date} • Demo Purchase Request` : ''}
      size="lg"
      footer={
        <>
          {actions}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 text-[#15345B] hover:bg-slate-200 cursor-pointer"
          >
            Close
          </button>
        </>
      }
    >
      {order && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="w-3.5 h-3.5 text-[#16A6A1]" />
                Retailer
              </div>
              <p className="text-sm font-bold text-[#15345B] mt-1">{order.retailerName}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="w-3.5 h-3.5 text-[#15345B]" />
                Wholesaler
              </div>
              <p className="text-sm font-bold text-[#15345B] mt-1">{order.wholesalerName}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <CreditCard className="w-3.5 h-3.5 text-[#16A6A1]" />
                Payment Terms
              </div>
              <p className="text-sm font-semibold text-[#15345B] mt-1">{order.paymentTerms || 'Net 15 Days'}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-[#16A6A1]" />
                Order Status
              </div>
              <div className="mt-1">
                <StatusBadge status={order.status} />
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 text-xs font-semibold uppercase text-slate-500">Medicine</th>
                  <th className="px-4 py-2.5 text-xs font-semibold uppercase text-slate-500">Strength</th>
                  <th className="px-4 py-2.5 text-xs font-semibold uppercase text-slate-500 text-right">Qty</th>
                  <th className="px-4 py-2.5 text-xs font-semibold uppercase text-slate-500 text-right">Unit Price</th>
                  <th className="px-4 py-2.5 text-xs font-semibold uppercase text-slate-500 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-medium text-[#15345B]">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.strength}</td>
                    <td className="px-4 py-3 text-right">{item.qty} packs</td>
                    <td className="px-4 py-3 text-right">₹{Number(item.unitPrice).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-semibold">₹{Number(item.lineTotal).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-right font-bold text-[#15345B]">
                    Total Purchase Value (Indicative Demo)
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-base text-[#15345B]">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {order.notes && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-amber-900">Order Notes</p>
                <p className="text-xs text-amber-800 mt-0.5">{order.notes}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
