import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { CatalogItem } from '../types';
import { formatMoney } from '../lib/money';
import { Plus, Search, Edit, Trash2, Box, Briefcase, X } from 'lucide-react';
import { motion } from 'motion/react';

export const CatalogList: React.FC = () => {
  const { catalog, addCatalogItem, updateCatalogItem, deleteCatalogItem, settings } = useData();
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [vatRate, setVatRate] = useState<number>(settings.defaultVatRate);
  const [type, setType] = useState<'service' | 'product'>('service');
  const [sku, setSku] = useState('');

  // Filter items
  const filteredCatalog = catalog.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    (item.sku && item.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const resetForm = () => {
    setName('');
    setDescription('');
    setUnitPrice(0);
    setVatRate(settings.defaultVatRate);
    setType('service');
    setSku('');
    setEditingItem(null);
    setShowForm(false);
  };

  const handleEdit = (item: CatalogItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setUnitPrice(item.unitPrice);
    setVatRate(item.vatRate);
    setType(item.type);
    setSku(item.sku || '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || unitPrice < 0) return;

    const payload = { name, description, unitPrice, vatRate, type, sku };

    if (editingItem) {
      await updateCatalogItem(editingItem.id, payload);
    } else {
      await addCatalogItem(payload);
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article du catalogue de vente ?')) {
      await deleteCatalogItem(id);
    }
  };  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-display font-semibold text-slate-900">Catalogue d'Offres</h1>
          <p className="text-xs text-slate-500">Enregistrez vos prestations de services et produits d'exception.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-luxury-gold hover:bg-luxury-gold-dark text-white font-bold py-2.5 px-5 rounded-xl text-xs transition cursor-pointer shadow-md shadow-luxury-gold/15"
          >
            <Plus size={14} /> Nouvel Article
          </button>
        )}
      </div>

      {showForm ? (
        /* Form content */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-100 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] max-w-xl"
        >
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-mono font-bold tracking-widest text-luxury-gold uppercase">
              {editingItem ? 'Modifier l\'Article' : 'Ajouter une Offre'}
            </h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Intitulé de l'Offre *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex : Conseil en Stratégie de Marque"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Type d'Offre
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'service' | 'product')}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition cursor-pointer"
                >
                  <option value="service">Service</option>
                  <option value="product">Produit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                Description détaillée (Aperçue dans la facture)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description concise du lot de prestation ou caractéristiques du produit..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans resize-none transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Prix Unitaire HT *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="any"
                  value={unitPrice || ''}
                  onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                  placeholder="ex : 1500"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono text-right transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  TVA par défaut (%)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={vatRate}
                  onChange={(e) => setVatRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono text-center transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">
                  Code Article / SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-MARQUE-01"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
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
                {editingItem ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        /* Catalog List view */
        <>
          {/* Search bar */}
          <div className="flex items-center gap-2 bg-white border border-slate-100 rounded-2xl px-3 py-2 max-w-md shadow-[0_4px_20px_rgb(0,0,0,0.01)] focus-within:border-luxury-gold/40 focus-within:ring-2 focus-within:ring-luxury-gold/10 transition">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par intitulé, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-700 outline-none w-full font-sans"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCatalog.length > 0 ? (
              filteredCatalog.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.05)] transition-all duration-300 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="text-[10px] font-mono font-bold tracking-wider text-slate-400 flex items-center gap-1.5 uppercase">
                          {item.type === 'service' ? (
                            <Briefcase size={12} className="text-luxury-gold" />
                          ) : (
                            <Box size={12} className="text-luxury-gold" />
                          )}
                          {item.type === 'service' ? 'Service' : 'Produit'}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 line-clamp-1">{item.name}</div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-1.5 text-slate-400 hover:text-luxury-gold hover:bg-slate-50 rounded-lg transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 min-h-[32px]">
                      {item.description || 'Aucune description disponible.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="space-y-0.5">
                      <div className="text-[9px] text-slate-400 uppercase tracking-widest font-mono font-bold">TARIF DE VENTE</div>
                      <div className="text-sm font-mono font-bold text-luxury-gold">
                        {formatMoney(item.unitPrice, 'EUR')}
                      </div>
                    </div>

                    <div className="text-right space-y-0.5 font-mono text-[10px] text-slate-400">
                      {item.sku && <div className="font-semibold text-slate-500">CODE: {item.sku}</div>}
                      <div>TVA: {item.vatRate}%</div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-slate-400">
                <Box size={32} className="text-slate-200 mx-auto mb-2" />
                <p>Aucun article disponible.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
