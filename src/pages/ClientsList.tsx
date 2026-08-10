import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { Client } from '../types';
import { Plus, Search, Edit, Trash2, Mail, Phone, MapPin, User, FileText, X } from 'lucide-react';
import { motion } from 'motion/react';

export const ClientsList: React.FC = () => {
  const { clients, addClient, updateClient, deleteClient } = useData();
  const [search, setSearch] = useState('');
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [taxId, setTaxId] = useState('');
  const [vatNumber, setVatNumber] = useState('');

  // Filter clients
  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setTaxId('');
    setVatNumber('');
    setEditingClient(null);
    setShowForm(false);
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setEmail(client.email);
    setPhone(client.phone);
    setAddress(client.address);
    setTaxId(client.taxId || '');
    setVatNumber(client.vatNumber || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const payload = { name, email, phone, address, taxId, vatNumber };

    if (editingClient) {
      await updateClient(editingClient.id, payload);
    } else {
      await addClient(payload);
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous certain de vouloir supprimer ce client de votre catalogue ?')) {
      await deleteClient(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-semibold text-slate-900">Répertoire des Clients</h1>
          <p className="text-xs text-slate-500">Gerez les coordonnées et informations de facturation de vos clients.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-luxury-gold hover:bg-luxury-gold-dark text-white font-bold py-2.5 px-5 rounded-xl text-xs transition cursor-pointer shadow-md shadow-luxury-gold/15"
          >
            <Plus size={14} /> Ajouter un Client
          </button>
        )}
      </div>

      {showForm ? (
        /* Edit or Add Form */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] max-w-xl"
        >
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-mono font-bold tracking-widest text-luxury-gold uppercase">
              {editingClient ? 'Modifier le Client' : 'Nouveau Client'}
            </h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                Raison sociale / Nom Complet *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex : LVMH Moët Hennessy Louis Vuitton"
                className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Email de Facturation
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="billing@client.com"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Téléphone direct
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+33 (0)1..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                Adresse de Facturation complète
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="22 Avenue Montaigne, 75008 Paris, France"
                className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans resize-none transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  SIRET / Identifiant Fiscal (Tax ID)
                </label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="ex : SIRET 338 222 345 00018"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Numéro de TVA Intracommunautaire
                </label>
                <input
                  type="text"
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  placeholder="ex : FR 42 338222345"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 text-xs py-2 px-4 rounded-xl transition cursor-pointer font-semibold"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="bg-luxury-gold text-white font-bold text-xs py-2 px-5 rounded-xl hover:bg-luxury-gold-dark transition cursor-pointer"
              >
                {editingClient ? 'Mettre à jour' : 'Ajouter le Client'}
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        /* Clients Listing Grid */
        <>
          {/* Searching */}
          <div className="flex items-center gap-2 bg-white border border-slate-100 rounded-2xl px-3 py-2 max-w-md shadow-[0_4px_20px_rgb(0,0,0,0.01)] focus-within:border-luxury-gold/40 focus-within:ring-2 focus-within:ring-luxury-gold/10 transition">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-700 outline-none w-full font-sans"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.05)] transition-all duration-300 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="text-sm font-semibold text-slate-900 line-clamp-1">{client.name}</div>
                      <div className="flex items-center gap-1.5 pl-3">
                        <button
                          onClick={() => handleEdit(client)}
                          className="p-1.5 text-slate-400 hover:text-luxury-gold hover:bg-slate-50 rounded-lg transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(client.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                      {client.email && (
                        <div className="flex items-center gap-2">
                          <Mail size={12} className="text-luxury-gold" />
                          <span className="line-clamp-1 font-medium">{client.email}</span>
                        </div>
                      )}
                      {client.phone && (
                        <div className="flex items-center gap-2">
                          <Phone size={12} className="text-luxury-gold" />
                          <span className="font-medium">{client.phone}</span>
                        </div>
                      )}
                      <div className="flex items-start gap-2 pt-1.5">
                        <MapPin size={12} className="text-luxury-gold mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2 text-[10px] leading-tight text-slate-500">{client.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-slate-400 flex justify-between items-center pt-2 border-t border-slate-100">
                    <span>Créé le: {client.createdAt.substring(0, 10)}</span>
                    {client.taxId && <span className="text-slate-500 font-semibold">{client.taxId.split(' ')[0]}</span>}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-slate-400">
                <User size={32} className="text-slate-200 mx-auto mb-2" />
                <p>Aucun client trouvé.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
