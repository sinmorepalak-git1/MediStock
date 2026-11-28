import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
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
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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
    status: 'Verified',
    authMode: 'demo',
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
    status: 'Verified',
    authMode: 'demo',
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
    status: 'Verified',
    authMode: 'demo',
  },
};

function getInitials(name = 'MS') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function mapProfileToUser(authUser, profile) {
  const fullName = profile.full_name || authUser.email?.split('@')[0] || 'MediStock User';
  return {
    id: profile.id,
    role: profile.role,
    name: fullName,
    businessName: profile.business_name || 'MediStock Partner',
    email: profile.email || authUser.email,
    phone: profile.phone || '',
    location: profile.location || '',
    licenseNo: profile.license_no || 'Pending Verification',
    status: profile.status || 'Pending',
    avatarInitials: getInitials(fullName),
    emailVerified: Boolean(authUser.email_confirmed_at),
    authMode: 'supabase',
  };
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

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
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch authoritative user profile & role from PostgreSQL (never trust client-supplied role)
  const fetchAuthorizedProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (error || !data) {
      throw new Error(
        error?.message ||
          'User profile not found in database. Please ensure the Supabase SQL migration has been executed.'
      );
    }

    if (data.status === 'Suspended' || data.status === 'Rejected') {
      await supabase.auth.signOut();
      throw new Error(`Your account is currently ${data.status}. Please contact MediStock operations.`);
    }

    return mapProfileToUser(authUser, data);
  }, []);

  // Restore persistent session & subscribe to Supabase auth changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && mounted) {
          const user = await fetchAuthorizedProfile(session.user);
          if (mounted) setCurrentUser(user);
        }
      } catch (err) {
        if (mounted) {
          setCurrentUser(null);
          addToast(err.message, 'warning', 'Session Notice');
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT' || !session?.user) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        // Defer DB profile fetch outside Supabase's auth callback to prevent Web Lock contention
        setTimeout(async () => {
          if (!mounted) return;
          try {
            const user = await fetchAuthorizedProfile(session.user);
            if (mounted) setCurrentUser(user);
          } catch (err) {
            if (mounted) {
              setCurrentUser(null);
              addToast(err.message, 'danger', 'Authentication Error');
            }
          } finally {
            if (mounted) setAuthLoading(false);
          }
        }, 0);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [fetchAuthorizedProfile, addToast]);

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

  // Real Supabase Email/Password Login with DB role lookup
  const signInWithEmail = useCallback(
    async ({ email, password }) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error(
          'Supabase environment variables are not configured. Copy .env.example to .env and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      const user = await fetchAuthorizedProfile(data.user);
      setCurrentUser(user);
      addToast(`Signed in as ${user.name} (${user.role.toUpperCase()})`, 'success', 'Welcome Back');
      return user;
    },
    [fetchAuthorizedProfile, addToast]
  );

  // Real Supabase Registration (Retailer & Wholesaler ONLY — Admin prohibited)
  const registerAccount = useCallback(
    async ({ role, email, password, fullName, businessName, licenseNo, location, phone = '' }) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error(
          'Supabase environment variables are not configured. Copy .env.example to .env and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        );
      }

      // Enforce non-admin roles client-side (also strictly enforced in PostgreSQL trigger)
      const safeRole = role === 'wholesaler' ? 'wholesaler' : 'retailer';

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            role: safeRole,
            full_name: fullName.trim(),
            business_name: businessName.trim(),
            license_no: licenseNo.trim(),
            location: location.trim(),
            phone: phone.trim(),
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.session && data.user) {
        const user = await fetchAuthorizedProfile(data.user);
        setCurrentUser(user);
        addToast('Account created and signed in.', 'success', 'Welcome to MediStock');
        return { user, requiresEmailVerification: false };
      }

      addToast(
        'Verification email sent. Please confirm your email address before signing in.',
        'info',
        'Verify Your Email'
      );
      return { user: null, requiresEmailVerification: true, email: email.trim() };
    },
    [fetchAuthorizedProfile, addToast]
  );

  const resendVerificationEmail = useCallback(
    async (email) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase is not configured.');
      }
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) throw error;
      addToast(`Verification email re-sent to ${email.trim()}.`, 'success', 'Email Sent');
    },
    [addToast]
  );

  const sendPasswordResetEmail = useCallback(
    async (email) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error(
          'Supabase is not configured. Configure .env to enable password recovery emails.'
        );
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      addToast(
        `Password reset link sent to ${email.trim()}. Check your inbox.`,
        'success',
        'Reset Email Sent'
      );
    },
    [addToast]
  );

  const updatePassword = useCallback(
    async (newPassword) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase is not configured.');
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setIsPasswordRecovery(false);
      addToast('Password updated successfully. You can now access your dashboard.', 'success', 'Password Reset');
    },
    [addToast]
  );

  // Fallback local demo login ONLY when Supabase is not configured in .env
  const loginAsRole = useCallback(
    (role, customOverrides = {}) => {
      if (isSupabaseConfigured) {
        addToast(
          'Please sign in with your registered email and password.',
          'info',
          'Authentication Required'
        );
        return null;
      }
      const base = DEMO_USERS[role] || DEMO_USERS.retailer;
      const user = { ...base, ...customOverrides, role, authMode: 'demo' };
      setCurrentUser(user);
      addToast(`Signed in as ${user.name} (${role.toUpperCase()} preview)`, 'success', 'Preview Mode Active');
      return user;
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setIsPasswordRecovery(false);
    addToast('You have been signed out.', 'info', 'Signed Out');
  }, [addToast]);

  const updateCurrentUserProfile = useCallback(
    async (updates) => {
      if (currentUser?.authMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: updates.name,
            business_name: updates.businessName,
            phone: updates.phone,
            location: updates.location,
            license_no: updates.licenseNo,
          })
          .eq('id', currentUser.id);

        if (error) {
          addToast(error.message, 'danger', 'Update Failed');
          return;
        }
      }

      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              name: updates.name ?? prev.name,
              businessName: updates.businessName ?? prev.businessName,
              phone: updates.phone ?? prev.phone,
              location: updates.location ?? prev.location,
              licenseNo: updates.licenseNo ?? prev.licenseNo,
              avatarInitials: getInitials(updates.name ?? prev.name),
            }
          : prev
      );
      addToast('Profile details updated.', 'success', 'Profile Saved');
    },
    [currentUser, addToast]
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
      addToast(`Invoice ${invId} recorded as Paid.`, 'success');
    },
    [addToast]
  );

  const value = {
    currentUser,
    authLoading,
    isPasswordRecovery,
    isSupabaseConfigured,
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
    signInWithEmail,
    registerAccount,
    resendVerificationEmail,
    sendPasswordResetEmail,
    updatePassword,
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
