import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_MEDICINES,
  INITIAL_WHOLESALERS,
  INITIAL_RETAILERS,
  INITIAL_ORDERS,
  INITIAL_INVOICES,
  INITIAL_VERIFICATIONS,
  INITIAL_COMPLAINTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppContext = createContext(null);

export const DEMO_USERS = {
  retailer: {
    id: 'ret-1',
    role: 'retailer',
    name: 'Dr. Priya Nair',
    businessName: 'CityCare Pharmacy',
    email: 'procurement@citycarepharmacy.demo',
    phone: '+91 98204 55110',
    location: 'Mumbai, Maharashtra',
    licenseNo: 'RTL-MH-442190',
    avatarInitials: 'PN',
  },
  wholesaler: {
    id: 'ws-1',
    role: 'wholesaler',
    name: 'Rajesh Kulkarni',
    businessName: 'Apex MedSupply Distributors',
    email: 'dispatch@apexmedsupply.demo',
    phone: '+91 98201 44120',
    location: 'Mumbai, Maharashtra',
    licenseNo: 'DL-MH-MZ4-204819',
    avatarInitials: 'RK',
  },
  admin: {
    id: 'adm-1',
    role: 'admin',
    name: 'Siddharth Menon',
    businessName: 'MediStock Operations',
    email: 'admin@medistock.demo',
    phone: '+91 98200 00100',
    location: 'HQ Operations, Mumbai',
    licenseNo: 'SYS-ADMIN-01',
    avatarInitials: 'SM',
  },
};

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [wholesalers, setWholesalers] = useState(INITIAL_WHOLESALERS);
  const [retailers, setRetailers] = useState(INITIAL_RETAILERS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [verifications, setVerifications] = useState(INITIAL_VERIFICATIONS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [selectedCompareMedicineId, setSelectedCompareMedicineId] = useState('med-1');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', title = '') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushAuditLog = useCallback((actor, role, action, target, status = 'Success') => {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAuditLogs((prev) => [
      { id: `AUD-${Math.floor(900 + Math.random() * 900)}`, timestamp: stamp, actor, role, action, target, status },
      ...prev,
    ]);
  }, []);

  const pushNotification = useCallback((role, title, message, type = 'info') => {
    setNotifications((prev) => [
      { id: `n-${Date.now()}`, role, title, message, time: 'Just now', read: false, type },
      ...prev,
    ]);
  }, []);

  const loginAsRole = useCallback(
    (role, customOverrides = {}) => {
      const base = DEMO_USERS[role] || DEMO_USERS.retailer;
      const user = { ...base, ...customOverrides, role };
      setCurrentUser(user);
      addToast(`Signed in as ${user.name} (${role.toUpperCase()} demo)`, 'success', 'Demo Session Active');
      return user;
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    addToast('You have been signed out of the demo session.', 'info', 'Signed Out');
  }, [addToast]);

  const updateCurrentUserProfile = useCallback(
    (updates) => {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
      addToast('Profile details updated in demo session.', 'success', 'Profile Saved');
    },
    [addToast]
  );

  // Retailer submits a purchase request
  const submitPurchaseRequest = useCallback(
    ({ medicine, offer, quantity, notes, paymentTerms = 'Net 15 Days' }) => {
      const orderId = `ORD-MS-${Math.floor(9050 + Math.random() * 900)}`;
      const lineTotal = Number((offer.price * quantity).toFixed(2));
      const newOrder = {
        id: orderId,
        retailerId: currentUser?.id || 'ret-1',
        retailerName: currentUser?.businessName || 'CityCare Pharmacy',
        wholesalerId: offer.wholesalerId,
        wholesalerName: offer.wholesalerName,
        date: new Date().toISOString().slice(0, 10),
        status: 'Pending',
        totalAmount: lineTotal,
        itemsCount: 1,
        paymentTerms,
        notes: notes || 'Standard pharmacy restock request.',
        items: [
          {
            medicineId: medicine.id,
            name: medicine.name,
            strength: medicine.strength,
            qty: Number(quantity),
            unitPrice: offer.price,
            lineTotal,
          },
        ],
      };
      setOrders((prev) => [newOrder, ...prev]);
      pushNotification(
        'wholesaler',
        `New Purchase Request ${orderId}`,
        `${newOrder.retailerName} requested ${quantity} packs of ${medicine.name}.`,
        'info'
      );
      pushAuditLog(newOrder.retailerName, 'Retailer', `Submitted purchase request ${orderId}`, offer.wholesalerName, 'Success');
      addToast(`Purchase request ${orderId} sent to ${offer.wholesalerName}.`, 'success', 'Order Submitted');
      return newOrder;
    },
    [currentUser, addToast, pushNotification, pushAuditLog]
  );

  // Wholesaler / Admin updates order status
  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      const targetOrder = orders.find((o) => o.id === orderId);
      if (newStatus === 'Accepted' && targetOrder) {
        const exists = invoices.some((inv) => inv.orderId === orderId);
        if (!exists) {
          const subtotal = Math.round(targetOrder.totalAmount / 1.12);
          const gstAmount = Math.round(targetOrder.totalAmount - subtotal);
          setInvoices((prev) => [
            {
              id: `INV-MS-2026-${Math.floor(450 + Math.random() * 500)}`,
              orderId,
              retailerName: targetOrder.retailerName,
              wholesalerName: targetOrder.wholesalerName,
              issueDate: new Date().toISOString().slice(0, 10),
              dueDate: '2026-12-15',
              subtotal,
              gstAmount,
              totalAmount: targetOrder.totalAmount,
              status: 'Pending',
            },
            ...prev,
          ]);
        }
      }
      pushNotification(
        'retailer',
        `Order ${orderId} ${newStatus}`,
        `Status updated to ${newStatus} by ${targetOrder?.wholesalerName || 'Wholesaler'}.`,
        newStatus === 'Rejected' ? 'danger' : 'success'
      );
      pushAuditLog(
        currentUser?.businessName || 'Wholesaler',
        currentUser?.role || 'wholesaler',
        `Updated order ${orderId} to ${newStatus}`,
        targetOrder?.retailerName || orderId,
        newStatus === 'Rejected' ? 'Warning' : 'Success'
      );
      addToast(`Order ${orderId} marked as ${newStatus}.`, newStatus === 'Rejected' ? 'warning' : 'success', 'Order Updated');
    },
    [orders, invoices, currentUser, addToast, pushNotification, pushAuditLog]
  );

  // Medicine CRUD
  const addMedicine = useCallback(
    (medData) => {
      const id = `med-${Date.now()}`;
      const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
      const wsId = currentUser?.id || 'ws-1';
      const newMed = {
        id,
        ...medData,
        price: Number(medData.price),
        stock: Number(medData.stock),
        moq: Number(medData.moq || 10),
        reorderLevel: Number(medData.reorderLevel || 50),
        wholesalerId: wsId,
        wholesalerName: wsName,
        lastUpdated: 'Just now',
        batchNo: medData.batchNo || `MS-${Math.floor(1000 + Math.random() * 8999)}`,
        expiryDate: medData.expiryDate || '2028-12',
        frequentlyPurchased: false,
        offers: [
          {
            wholesalerId: wsId,
            wholesalerName: wsName,
            location: currentUser?.location || 'Mumbai, MH',
            price: Number(medData.price),
            stock: Number(medData.stock),
            moq: Number(medData.moq || 10),
            lastUpdated: 'Just now',
            deliverySla: '24 hrs',
            rating: 4.8,
          },
        ],
      };
      setMedicines((prev) => [newMed, ...prev]);
      pushAuditLog(wsName, currentUser?.role || 'Wholesaler', `Added medicine ${newMed.name}`, `SKU ${id}`, 'Success');
      addToast(`${newMed.name} added to inventory catalog.`, 'success', 'Medicine Added');
      return newMed;
    },
    [currentUser, addToast, pushAuditLog]
  );

  const addBulkMedicines = useCallback(
    (rows) => {
      const wsName = currentUser?.businessName || 'Apex MedSupply Distributors';
      const wsId = currentUser?.id || 'ws-1';
      const created = rows.map((row, idx) => ({
        id: `med-bulk-${Date.now()}-${idx}`,
        name: row.name,
        brand: row.brand,
        genericName: row.genericName || row.saltComposition,
        saltComposition: row.saltComposition,
        category: row.category || 'Antibiotics',
        strength: row.strength,
        dosageForm: row.dosageForm || 'Tablet',
        packSize: row.packSize || '10x10 Strip',
        price: Number(row.price),
        stock: Number(row.stock),
        moq: Number(row.moq || 10),
        reorderLevel: 50,
        expiryDate: '2028-11',
        batchNo: `BLK-${Math.floor(1000 + Math.random() * 8999)}`,
        wholesalerId: wsId,
        wholesalerName: wsName,
        lastUpdated: 'Just now',
        frequentlyPurchased: false,
        offers: [
          {
            wholesalerId: wsId,
            wholesalerName: wsName,
            location: currentUser?.location || 'Mumbai, MH',
            price: Number(row.price),
            stock: Number(row.stock),
            moq: Number(row.moq || 10),
            lastUpdated: 'Just now',
            deliverySla: '24 hrs',
            rating: 4.8,
          },
        ],
      }));
      setMedicines((prev) => [...created, ...prev]);
      pushAuditLog(wsName, 'Wholesaler', `Bulk imported ${created.length} medicine SKUs`, 'CSV Upload', 'Success');
      addToast(`${created.length} medicines imported successfully.`, 'success', 'Bulk Import Complete');
    },
    [currentUser, addToast, pushAuditLog]
  );

  const updateMedicine = useCallback(
    (medId, updates) => {
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id !== medId) return m;
          const updatedPrice = updates.price !== undefined ? Number(updates.price) : m.price;
          const updatedStock = updates.stock !== undefined ? Number(updates.stock) : m.stock;
          const updatedMoq = updates.moq !== undefined ? Number(updates.moq) : m.moq;
          const updatedOffers = m.offers.map((off) =>
            off.wholesalerId === m.wholesalerId
              ? { ...off, price: updatedPrice, stock: updatedStock, moq: updatedMoq, lastUpdated: 'Just now' }
              : off
          );
          return {
            ...m,
            ...updates,
            price: updatedPrice,
            stock: updatedStock,
            moq: updatedMoq,
            lastUpdated: 'Just now',
            offers: updatedOffers,
          };
        })
      );
      addToast('Medicine listing updated.', 'success', 'Changes Saved');
    },
    [addToast]
  );

  const deleteMedicine = useCallback(
    (medId) => {
      const target = medicines.find((m) => m.id === medId);
      setMedicines((prev) => prev.filter((m) => m.id !== medId));
      pushAuditLog(currentUser?.businessName || 'User', currentUser?.role || 'Admin', `Removed medicine ${target?.name || medId}`, medId, 'Warning');
      addToast(`${target?.name || 'Medicine'} removed from catalog.`, 'info', 'Listing Removed');
    },
    [medicines, currentUser, addToast, pushAuditLog]
  );

  // Admin: Retailer & Wholesaler verification & status management
  const updateRetailerStatus = useCallback(
    (retailerId, status) => {
      setRetailers((prev) => prev.map((r) => (r.id === retailerId ? { ...r, status } : r)));
      setVerifications((prev) =>
        prev.map((v) =>
          v.entityId === retailerId ? { ...v, status: status === 'Verified' ? 'Approved' : status } : v
        )
      );
      const ret = retailers.find((r) => r.id === retailerId);
      pushAuditLog('Platform Admin', 'Admin', `Set retailer status to ${status}`, ret?.shopName || retailerId, status === 'Suspended' ? 'Warning' : 'Success');
      addToast(`${ret?.shopName || 'Retailer'} status updated to ${status}.`, status === 'Suspended' ? 'warning' : 'success');
    },
    [retailers, addToast, pushAuditLog]
  );

  const updateWholesalerStatus = useCallback(
    (wholesalerId, status) => {
      setWholesalers((prev) => prev.map((w) => (w.id === wholesalerId ? { ...w, status } : w)));
      setVerifications((prev) =>
        prev.map((v) =>
          v.entityId === wholesalerId ? { ...v, status: status === 'Verified' ? 'Approved' : status } : v
        )
      );
      const ws = wholesalers.find((w) => w.id === wholesalerId);
      pushAuditLog('Platform Admin', 'Admin', `Set wholesaler status to ${status}`, ws?.name || wholesalerId, status === 'Suspended' ? 'Warning' : 'Success');
      addToast(`${ws?.name || 'Wholesaler'} status updated to ${status}.`, status === 'Suspended' ? 'warning' : 'success');
    },
    [wholesalers, addToast, pushAuditLog]
  );

  const handleVerificationDecision = useCallback(
    (verId, decision) => {
      const target = verifications.find((v) => v.id === verId);
      setVerifications((prev) => prev.map((v) => (v.id === verId ? { ...v, status: decision } : v)));
      if (target) {
        const mappedStatus = decision === 'Approved' ? 'Verified' : 'Rejected';
        if (target.userType === 'Retailer') {
          setRetailers((prev) => prev.map((r) => (r.id === target.entityId ? { ...r, status: mappedStatus } : r)));
        } else {
          setWholesalers((prev) => prev.map((w) => (w.id === target.entityId ? { ...w, status: mappedStatus } : w)));
        }
        pushAuditLog('Platform Admin', 'Admin', `${decision} verification ${verId}`, target.businessName, decision === 'Approved' ? 'Success' : 'Warning');
        addToast(`${target.businessName} verification ${decision.toLowerCase()}.`, decision === 'Approved' ? 'success' : 'warning');
      }
    },
    [verifications, addToast, pushAuditLog]
  );

  const updateComplaintStatus = useCallback(
    (cmpId, status) => {
      setComplaints((prev) => prev.map((c) => (c.id === cmpId ? { ...c, status } : c)));
      pushAuditLog('Platform Admin', 'Admin', `Updated ticket ${cmpId} to ${status}`, cmpId, 'Success');
      addToast(`Ticket ${cmpId} marked as ${status}.`, 'success');
    },
    [addToast, pushAuditLog]
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(
    (role) => {
      setNotifications((prev) => prev.map((n) => (n.role === role ? { ...n, read: true } : n)));
      addToast('All notifications marked as read.', 'info');
    },
    [addToast]
  );

  const markInvoicePaid = useCallback(
    (invId) => {
      setInvoices((prev) => prev.map((inv) => (inv.id === invId ? { ...inv, status: 'Paid' } : inv)));
      addToast(`Invoice ${invId} recorded as Paid (demo).`, 'success');
    },
    [addToast]
  );

  const value = {
    currentUser,
    medicines,
    wholesalers,
    retailers,
    orders,
    invoices,
    verifications,
    complaints,
    auditLogs,
    notifications,
    selectedCompareMedicineId,
    setSelectedCompareMedicineId,
    toasts,
    addToast,
    dismissToast,
    loginAsRole,
    logout,
    updateCurrentUserProfile,
    submitPurchaseRequest,
    updateOrderStatus,
    addMedicine,
    addBulkMedicines,
    updateMedicine,
    deleteMedicine,
    updateRetailerStatus,
    updateWholesalerStatus,
    handleVerificationDecision,
    updateComplaintStatus,
    markNotificationRead,
    markAllNotificationsRead,
    markInvoicePaid,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
