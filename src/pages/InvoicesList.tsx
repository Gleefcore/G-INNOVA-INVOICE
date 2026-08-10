import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { formatMoney } from '../lib/money';
import { Invoice, InvoiceStatus } from '../types';
import { Search, Plus, Filter, Edit, Copy, Trash2, Download, AlertCircle, FileText } from 'lucide-react';
import { motion } from 'motion/react';

interface InvoicesListProps {
  onCreateInvoice: () => void;
  onEditInvoice: (id: string) => void;
}

export const InvoicesList: React.FC<InvoicesListProps> = ({ onCreateInvoice, onEditInvoice }) => {
  const { invoices, deleteInvoice, addInvoice } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter invoices based on search terms and selected status
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.clientInfo.name.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleDuplicate = async (invoice: Invoice, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent row click triggers
    const { invoiceNumber, createdAt, id, ...duplicationPayload } = invoice;
    await addInvoice({
      ...duplicationPayload,
      status: 'brouillon',
    });
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Êtes-vous certain de vouloir supprimer définitivement cette facture ?')) {
      await deleteInvoice(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-semibold text-slate-900">Registre des Factures</h1>
          <p className="text-xs text-slate-500">Gérez, éditez et exportez l'ensemble de vos factures clients.</p>
        </div>
        <button
          onClick={onCreateInvoice}
          className="flex items-center gap-1.5 bg-luxury-gold hover:bg-luxury-gold-dark text-white font-bold py-2.5 px-5 rounded-xl text-xs transition cursor-pointer shadow-md shadow-luxury-gold/15"
        >
          <Plus size={14} /> Nouvelle Facture
        </button>
      </div>

      {/* Searching & Filtering Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-slate-100 p-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl px-3 py-2 w-full sm:max-w-md focus-within:border-luxury-gold/40 focus-within:ring-2 focus-within:ring-luxury-gold/10 transition">
          <Search size={14} className="text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par numéro ou par client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none text-xs text-slate-700 outline-none w-full font-sans"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Filter size={14} className="text-luxury-gold" />
          <span className="text-xs text-slate-500 font-semibold">Filtrer par :</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200/60 text-slate-700 text-xs rounded-xl px-3 py-2 outline-none font-sans cursor-pointer focus:border-luxury-gold/40 transition"
          >
            <option value="all">Tous les Statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="envoyée">Envoyée</option>
            <option value="payée">Payée</option>
            <option value="en_retard">En retard</option>
            <option value="annulée">Annulée</option>
          </select>
        </div>
      </div>

      {/* Invoices List Content */}
      <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-mono text-[10px] font-bold">
                <th className="py-3.5 px-5">Numéro</th>
                <th className="py-3.5 px-5">Client</th>
                <th className="py-3.5 px-5">Émission</th>
                <th className="py-3.5 px-5">Échéance</th>
                <th className="py-3.5 px-5 text-right">Total TTC</th>
                <th className="py-3.5 px-5 text-center">Statut</th>
                <th className="py-3.5 px-5 text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => onEditInvoice(inv.id)}
                    className="hover:bg-slate-50/50 cursor-pointer transition"
                  >
                    <td className="py-4 px-5 font-mono font-bold text-slate-800">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-4 px-5 font-sans font-semibold text-slate-700">
                      {inv.clientInfo.name}
                    </td>
                    <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                      {inv.issueDate}
                    </td>
                    <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                      {inv.dueDate}
                    </td>
                    <td className="py-4 px-5 text-right font-mono font-bold text-slate-900">
                      {formatMoney(inv.totalTTC, inv.currency)}
                    </td>
                    <td className="py-4 px-5 text-center">
                      <span
                        className={`inline-block text-[9px] font-bold font-sans px-2.5 py-0.5 rounded-full capitalize ${
                          inv.status === 'payée'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : inv.status === 'envoyée'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : inv.status === 'en_retard'
                            ? 'bg-rose-50 text-rose-700 border border-rose-100'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {inv.status === 'en_retard' ? 'en retard' : inv.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditInvoice(inv.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-luxury-gold hover:bg-slate-50 rounded-lg transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={(e) => handleDuplicate(inv, e)}
                          className="p-1.5 text-slate-400 hover:text-luxury-gold hover:bg-slate-50 rounded-lg transition cursor-pointer"
                          title="Dupliquer"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          onClick={(e) => handleDelete(inv.id, e)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText size={32} className="text-slate-200" />
                      <p>Aucune facture ne correspond à vos critères.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
