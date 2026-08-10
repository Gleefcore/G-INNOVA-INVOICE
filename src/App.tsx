import React, { useState, useEffect } from 'react';
import { DataProvider, useData } from './hooks/useData';
import { Dashboard } from './pages/Dashboard';
import { InvoicesList } from './pages/InvoicesList';
import { ClientsList } from './pages/ClientsList';
import { CatalogList } from './pages/CatalogList';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { InvoiceStudio } from './components/InvoiceStudio';
import { LayoutDashboard, FileText, Users, Box, BarChart3, Settings as SettingsIcon, LogOut, Moon, Sun, Sparkles, User, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AppContent: React.FC = () => {
  const { user, isFirebaseReady, logout } = useData();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | undefined>(undefined);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const tabs = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'factures', label: 'Factures', icon: FileText },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'catalogue', label: 'Catalogue', icon: Box },
    { id: 'analyses', label: 'Analyses', icon: BarChart3 },
    { id: 'configuration', label: 'Configuration', icon: SettingsIcon },
  ];

  const handleEditInvoice = (id: string) => {
    setEditingInvoiceId(id);
    setIsCreatingInvoice(true);
  };

  const handleCreateInvoice = () => {
    setEditingInvoiceId(undefined);
    setIsCreatingInvoice(true);
  };

  const handleBackToInvoices = () => {
    setIsCreatingInvoice(false);
    setEditingInvoiceId(undefined);
    setActiveTab('factures');
  };

  return (
    <div className="min-h-screen bg-luxury-navy text-slate-800 flex flex-col font-sans selection:bg-luxury-gold selection:text-white">
      
      {/* 1. Global Premium Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100/80 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
        <div className="flex items-center gap-2.5">
          {/* Logo element resembling a luxury crown or shield */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-luxury-gold via-luxury-gold-dark to-[#785D25] flex items-center justify-center font-display font-bold text-white text-base shadow-md shadow-luxury-gold/20">
            A
          </div>
          <div className="space-y-0.5">
            <span className="text-sm font-display font-semibold tracking-wide text-slate-900 flex items-center gap-1.5 uppercase">
              Aurevia <span className="text-[10px] font-mono text-luxury-gold bg-luxury-gold-light tracking-widest lowercase border border-luxury-gold/20 px-1.5 py-0.5 rounded-md font-bold">invoice</span>
            </span>
            <div className="text-[9px] text-slate-400 font-mono tracking-wider flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isFirebaseReady ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              {isFirebaseReady ? 'CLOUD SYNCED' : 'DEMO MODE'}
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        {!isCreatingInvoice && (
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 border border-slate-200/50 p-1 rounded-xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-luxury-gold text-white font-bold shadow-sm shadow-luxury-gold/15'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* User status & Logout shortcut */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end text-right">
            <div className="text-xs font-semibold text-slate-800">
              {user?.displayName || 'Invité Aurevia'}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {user?.email || 'guest@aurevia.com'}
            </div>
          </div>
          
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-luxury-gold dark:hover:text-luxury-gold-light rounded-lg transition cursor-pointer border border-slate-100 flex items-center justify-center"
            title={theme === 'light' ? 'Activer le mode sombre' : 'Activer le mode clair'}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          {isFirebaseReady && (
            <button
              onClick={logout}
              className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-red-500 rounded-lg transition cursor-pointer border border-slate-100"
              title="Se déconnecter"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </header>

      {/* 2. Responsive Mobile Navigation Bar */}
      {!isCreatingInvoice && (
        <div className="lg:hidden bg-white border-b border-slate-100 overflow-x-auto">
          <div className="flex gap-1 p-2 w-max mx-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs transition cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-luxury-gold text-white font-bold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon size={13} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Main Workspace Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {isCreatingInvoice ? (
            <motion.div
              key="studio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <InvoiceStudio onBack={handleBackToInvoices} editInvoiceId={editingInvoiceId} />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && (
                <Dashboard
                  onCreateInvoice={handleCreateInvoice}
                  onEditInvoice={handleEditInvoice}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />
              )}
              {activeTab === 'factures' && (
                <InvoicesList
                  onCreateInvoice={handleCreateInvoice}
                  onEditInvoice={handleEditInvoice}
                />
              )}
              {activeTab === 'clients' && <ClientsList />}
              {activeTab === 'catalogue' && <CatalogList />}
              {activeTab === 'analyses' && <Analytics />}
              {activeTab === 'configuration' && <Settings />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 4. Brand footer */}
      <footer className="border-t border-slate-100 py-5 px-4 md:px-8 flex flex-col md:flex-row justify-between items-center text-[11px] text-slate-400 font-sans gap-4 mt-auto">
        <div>
          &copy; {new Date().getFullYear()} Aurevia Invoice SA. Tous droits réservés.
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold animate-pulse"></span>
            FINANCIAL_ENGINE_STABLE
          </span>
          <span>Conditions d'Utilisation</span>
          <span>Confidentialité</span>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
};
export default App;
