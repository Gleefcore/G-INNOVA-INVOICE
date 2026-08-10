import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, signInWithGoogle, logOut } from '../lib/firebase';
import { Invoice, Client, CatalogItem, CompanySettings, InvoiceStatus, DashboardMetrics } from '../types';
import { DEFAULT_SETTINGS, MOCK_CLIENTS, MOCK_CATALOG, getInitialInvoices } from '../lib/mockData';

interface DataContextType {
  user: User | null;
  loading: boolean;
  settings: CompanySettings;
  clients: Client[];
  catalog: CatalogItem[];
  invoices: Invoice[];
  isDemoMode: boolean;
  isFirebaseReady: boolean;
  
  // Auth actions
  login: () => Promise<void>;
  logout: () => Promise<void>;
  
  // Settings actions
  updateSettings: (newSettings: CompanySettings) => Promise<void>;
  
  // Clients CRUD
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Promise<Client>;
  updateClient: (id: string, updated: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  
  // Catalog CRUD
  addCatalogItem: (item: Omit<CatalogItem, 'id'>) => Promise<CatalogItem>;
  updateCatalogItem: (id: string, updated: Partial<CatalogItem>) => Promise<void>;
  deleteCatalogItem: (id: string) => Promise<void>;
  
  // Invoices CRUD
  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt' | 'invoiceNumber'>) => Promise<Invoice>;
  updateInvoice: (id: string, updated: Partial<Invoice>) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  
  // Analytics helper
  getDashboardMetrics: () => DashboardMetrics;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [orgId, setOrgId] = useState<string | null>(null);

  // Core collections in local state
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [clients, setClients] = useState<Client[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  // 1. Initial Local Storage Load (Fallback)
  const loadLocalData = () => {
    try {
      const localSettings = localStorage.getItem('aurevia_settings');
      const localClients = localStorage.getItem('aurevia_clients');
      const localCatalog = localStorage.getItem('aurevia_catalog');
      const localInvoices = localStorage.getItem('aurevia_invoices');

      if (localSettings) setSettings(JSON.parse(localSettings));
      else {
        localStorage.setItem('aurevia_settings', JSON.stringify(DEFAULT_SETTINGS));
        setSettings(DEFAULT_SETTINGS);
      }

      if (localClients) setClients(JSON.parse(localClients));
      else {
        localStorage.setItem('aurevia_clients', JSON.stringify(MOCK_CLIENTS));
        setClients(MOCK_CLIENTS);
      }

      if (localCatalog) setCatalog(JSON.parse(localCatalog));
      else {
        localStorage.setItem('aurevia_catalog', JSON.stringify(MOCK_CATALOG));
        setCatalog(MOCK_CATALOG);
      }

      if (localInvoices) setInvoices(JSON.parse(localInvoices));
      else {
        const initInvoices = getInitialInvoices();
        localStorage.setItem('aurevia_invoices', JSON.stringify(initInvoices));
        setInvoices(initInvoices);
      }
    } catch (e) {
      console.error('Error loading local storage data:', e);
    }
  };

  // 2. Firebase Authentication State Listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      loadLocalData();
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsDemoMode(false);
        await syncUserOrganizationAndData(firebaseUser);
      } else {
        setUser(null);
        setIsDemoMode(true);
        loadLocalData();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

    // 3. Setup/Fetch Multi-tenant Organization in Firestore
  const syncUserOrganizationAndData = async (activeUser: User) => {
    const localDb = db;
    if (!localDb) return;

    try {
      // Find organization where ownerUid == user.uid
      const orgRef = collection(localDb, 'organizations');
      const q = query(orgRef, where('ownerUid', '==', activeUser.uid));
      const querySnapshot = await getDocs(q);

      let targetOrgId = '';
      let targetSettings = DEFAULT_SETTINGS;

      if (querySnapshot.empty) {
        // Create new organization with default data
        const newOrgDoc = await addDoc(collection(localDb, 'organizations'), {
          name: `${activeUser.displayName || activeUser.email || 'Ma Société'} Organization`,
          ownerUid: activeUser.uid,
          createdAt: new Date().toISOString(),
        });
        targetOrgId = newOrgDoc.id;

        // Create initial settings inside organization document or metadata
        const finalSettings = {
          ...DEFAULT_SETTINGS,
          name: activeUser.displayName ? `${activeUser.displayName}` : DEFAULT_SETTINGS.name,
          email: activeUser.email || DEFAULT_SETTINGS.email,
        };
        await setDoc(doc(localDb, 'organizations', targetOrgId, 'config', 'settings'), finalSettings);
        
        // Seed initial clients and catalog and invoices for this tenant
        const seedClientsBatch = MOCK_CLIENTS.map(async (client) => {
          await setDoc(doc(localDb, 'organizations', targetOrgId, 'clients', client.id), client);
        });
        const seedCatalogBatch = MOCK_CATALOG.map(async (item) => {
          await setDoc(doc(localDb, 'organizations', targetOrgId, 'catalog', item.id), item);
        });
        const seedInvoicesBatch = getInitialInvoices().map(async (inv) => {
          await setDoc(doc(localDb, 'organizations', targetOrgId, 'invoices', inv.id), inv);
        });

        await Promise.all([...seedClientsBatch, ...seedCatalogBatch, ...seedInvoicesBatch]);
        
        targetSettings = finalSettings;
        setSettings(finalSettings);
        setClients(MOCK_CLIENTS);
        setCatalog(MOCK_CATALOG);
        setInvoices(getInitialInvoices());
      } else {
        // Read existing organization data
        const orgDoc = querySnapshot.docs[0];
        targetOrgId = orgDoc.id;

        // Fetch settings
        const settingsSnap = await getDoc(doc(localDb, 'organizations', targetOrgId, 'config', 'settings'));
        if (settingsSnap.exists()) {
          targetSettings = settingsSnap.data() as CompanySettings;
          setSettings(targetSettings);
        }

        // Fetch clients
        const clientsSnap = await getDocs(collection(localDb, 'organizations', targetOrgId, 'clients'));
        const cloudClients = clientsSnap.docs.map(doc => doc.data() as Client);
        setClients(cloudClients);

        // Fetch catalog
        const catalogSnap = await getDocs(collection(localDb, 'organizations', targetOrgId, 'catalog'));
        const cloudCatalog = catalogSnap.docs.map(doc => doc.data() as CatalogItem);
        setCatalog(cloudCatalog);

        // Fetch invoices
        const invoicesSnap = await getDocs(collection(localDb, 'organizations', targetOrgId, 'invoices'));
        const cloudInvoices = invoicesSnap.docs.map(doc => doc.data() as Invoice);
        setInvoices(cloudInvoices.sort((a, b) => b.issueDate.localeCompare(a.issueDate)));
      }

      setOrgId(targetOrgId);
    } catch (e) {
      console.error('Failed to sync Firebase data, falling back to local:', e);
      loadLocalData();
    }
  };

  // --- ACTIONS ---

  const login = async () => {
    if (isFirebaseConfigured) {
      await signInWithGoogle();
    } else {
      // Mock login for offline demonstration
      setUser({
        uid: 'demo-user-123',
        displayName: 'Visiteur Premium',
        email: 'demo@aurevia.com',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      } as unknown as User);
      setIsDemoMode(false);
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await logOut();
    } else {
      setUser(null);
      setIsDemoMode(true);
    }
  };

  // Update Settings
  const updateSettings = async (newSettings: CompanySettings) => {
    setSettings(newSettings);
    if (!isDemoMode && db && orgId) {
      await setDoc(doc(db, 'organizations', orgId, 'config', 'settings'), newSettings);
    } else {
      localStorage.setItem('aurevia_settings', JSON.stringify(newSettings));
    }
  };

  // Client actions
  const addClient = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: 'client_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };

    const nextClients = [...clients, newClient];
    setClients(nextClients);

    if (!isDemoMode && db && orgId) {
      await setDoc(doc(db, 'organizations', orgId, 'clients', newClient.id), newClient);
    } else {
      localStorage.setItem('aurevia_clients', JSON.stringify(nextClients));
    }
    return newClient;
  };

  const updateClient = async (id: string, updated: Partial<Client>) => {
    const nextClients = clients.map((c) => (c.id === id ? { ...c, ...updated } : c));
    setClients(nextClients);

    if (!isDemoMode && db && orgId) {
      await updateDoc(doc(db, 'organizations', orgId, 'clients', id), updated);
    } else {
      localStorage.setItem('aurevia_clients', JSON.stringify(nextClients));
    }
  };

  const deleteClient = async (id: string) => {
    const nextClients = clients.filter((c) => c.id !== id);
    setClients(nextClients);

    if (!isDemoMode && db && orgId) {
      await deleteDoc(doc(db, 'organizations', orgId, 'clients', id));
    } else {
      localStorage.setItem('aurevia_clients', JSON.stringify(nextClients));
    }
  };

  // Catalog actions
  const addCatalogItem = async (itemData: Omit<CatalogItem, 'id'>) => {
    const newItem: CatalogItem = {
      ...itemData,
      id: 'catalog_' + Math.random().toString(36).substr(2, 9),
    };

    const nextCatalog = [...catalog, newItem];
    setCatalog(nextCatalog);

    if (!isDemoMode && db && orgId) {
      await setDoc(doc(db, 'organizations', orgId, 'catalog', newItem.id), newItem);
    } else {
      localStorage.setItem('aurevia_catalog', JSON.stringify(nextCatalog));
    }
    return newItem;
  };

  const updateCatalogItem = async (id: string, updated: Partial<CatalogItem>) => {
    const nextCatalog = catalog.map((item) => (item.id === id ? { ...item, ...updated } : item));
    setCatalog(nextCatalog);

    if (!isDemoMode && db && orgId) {
      await updateDoc(doc(db, 'organizations', orgId, 'catalog', id), updated);
    } else {
      localStorage.setItem('aurevia_catalog', JSON.stringify(nextCatalog));
    }
  };

  const deleteCatalogItem = async (id: string) => {
    const nextCatalog = catalog.filter((item) => item.id !== id);
    setCatalog(nextCatalog);

    if (!isDemoMode && db && orgId) {
      await deleteDoc(doc(db, 'organizations', orgId, 'catalog', id));
    } else {
      localStorage.setItem('aurevia_catalog', JSON.stringify(nextCatalog));
    }
  };

  // Invoices actions
  const addInvoice = async (invoiceData: Omit<Invoice, 'id' | 'createdAt' | 'invoiceNumber'>) => {
    // Generate Invoice Number sequential-like or timestamp
    const year = new Date().getFullYear();
    const count = invoices.filter((i) => i.invoiceNumber.startsWith(`INV-${year}`)).length + 1;
    const invoiceNumber = `INV-${year}-${String(count).padStart(3, '0')}`;

    const newInvoice: Invoice = {
      ...invoiceData,
      id: 'invoice_' + Math.random().toString(36).substr(2, 9),
      invoiceNumber,
      createdAt: new Date().toISOString(),
    };

    const nextInvoices = [newInvoice, ...invoices];
    setInvoices(nextInvoices);

    if (!isDemoMode && db && orgId) {
      await setDoc(doc(db, 'organizations', orgId, 'invoices', newInvoice.id), newInvoice);
    } else {
      localStorage.setItem('aurevia_invoices', JSON.stringify(nextInvoices));
    }
    return newInvoice;
  };

  const updateInvoice = async (id: string, updated: Partial<Invoice>) => {
    const nextInvoices = invoices.map((inv) => (inv.id === id ? { ...inv, ...updated } : inv));
    setInvoices(nextInvoices);

    if (!isDemoMode && db && orgId) {
      await updateDoc(doc(db, 'organizations', orgId, 'invoices', id), updated);
    } else {
      localStorage.setItem('aurevia_invoices', JSON.stringify(nextInvoices));
    }
  };

  const deleteInvoice = async (id: string) => {
    const nextInvoices = invoices.filter((inv) => inv.id !== id);
    setInvoices(nextInvoices);

    if (!isDemoMode && db && orgId) {
      await deleteDoc(doc(db, 'organizations', orgId, 'invoices', id));
    } else {
      localStorage.setItem('aurevia_invoices', JSON.stringify(nextInvoices));
    }
  };

  // Metrics Generator for Dashboard
  const getDashboardMetrics = (): DashboardMetrics => {
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalOverdue = 0;

    const today = new Date().toISOString().split('T')[0];

    // Status map
    const statusMap: Record<InvoiceStatus, { count: number; amount: number }> = {
      brouillon: { count: 0, amount: 0 },
      envoyée: { count: 0, amount: 0 },
      payée: { count: 0, amount: 0 },
      en_retard: { count: 0, amount: 0 },
      annulée: { count: 0, amount: 0 },
    };

    // Calculate monthly revenue
    const revenueByMonth: Record<string, number> = {};

    invoices.forEach((inv) => {
      const amount = parseFloat(inv.totalTTC);
      if (inv.status !== 'annulée') {
        totalInvoiced += amount;
        
        if (inv.status === 'payée') {
          totalPaid += amount;
        } else if (inv.status === 'envoyée') {
          totalPending += amount;
          // Check if actually overdue in reality
          if (inv.dueDate < today) {
            totalOverdue += amount;
          }
        } else if (inv.status === 'en_retard') {
          totalPending += amount;
          totalOverdue += amount;
        }
      }

      // Track by status
      statusMap[inv.status].count++;
      statusMap[inv.status].amount += amount;

      // Extract Month (e.g. "2026-06")
      if (inv.status === 'payée') {
        const monthKey = inv.issueDate.substring(0, 7); // "YYYY-MM"
        revenueByMonth[monthKey] = (revenueByMonth[monthKey] || 0) + amount;
      }
    });

    // Format monthly revenue for charts
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = Array.from({ length: 6 }).map((_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const m = date.getMonth();
      const y = date.getFullYear();
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      return {
        month: `${months[m]} ${String(y).substring(2)}`,
        amount: Math.round(revenueByMonth[key] || 0),
      };
    });

    const totalActive = totalInvoiced || 1; // avoid division by zero
    const paidPercentage = Math.round((totalPaid / totalActive) * 100);
    const pendingPercentage = Math.round((totalPending / totalActive) * 100);
    const overduePercentage = Math.round((totalOverdue / totalActive) * 100);

    const statusDistribution = (Object.keys(statusMap) as InvoiceStatus[]).map((status) => ({
      status,
      count: statusMap[status].count,
      amount: Math.round(statusMap[status].amount),
    }));

    return {
      totalInvoiced,
      totalPaid,
      totalPending,
      totalOverdue,
      paidPercentage,
      pendingPercentage,
      overduePercentage,
      monthlyRevenue,
      statusDistribution,
    };
  };

  return (
    <DataContext.Provider
      value={{
        user,
        loading,
        settings,
        clients,
        catalog,
        invoices,
        isDemoMode,
        isFirebaseReady: isFirebaseConfigured,
        login,
        logout,
        updateSettings,
        addClient,
        updateClient,
        deleteClient,
        addCatalogItem,
        updateCatalogItem,
        deleteCatalogItem,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        getDashboardMetrics,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
