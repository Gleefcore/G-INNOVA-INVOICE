import React, { useState } from 'react';
import { useData } from '../hooks/useData';
import { CompanySettings, Currency } from '../types';
import { Save, AlertCircle, Shield, Key, HelpCircle, Check, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

export const Settings: React.FC = () => {
  const { settings, updateSettings, isFirebaseReady } = useData();

  // Local state for the form fields
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [taxId, setTaxId] = useState(settings.taxId);
  const [vatNumber, setVatNumber] = useState(settings.vatNumber);
  const [bankName, setBankName] = useState(settings.bankName);
  const [iban, setIban] = useState(settings.iban);
  const [bic, setBic] = useState(settings.bic);
  const [website, setWebsite] = useState(settings.website);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [signatureUrl, setSignatureUrl] = useState(settings.signatureUrl || '');
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState(settings.defaultPaymentTerms);
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>(settings.defaultCurrency);
  const [defaultVatRate, setDefaultVatRate] = useState<number>(settings.defaultVatRate);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    const payload: CompanySettings = {
      name,
      email,
      phone,
      address,
      taxId,
      vatNumber,
      bankName,
      iban,
      bic,
      website,
      logoUrl: logoUrl || undefined,
      signatureUrl: signatureUrl || undefined,
      defaultPaymentTerms,
      defaultCurrency,
      defaultVatRate,
    };

    try {
      await updateSettings(payload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      console.error('Error saving settings:', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-display font-semibold text-slate-900">Configuration du Cabinet</h1>
        <p className="text-xs text-slate-500">Renseignez vos coordonnées légales, bancaires et préférences par défaut.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form controls */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
          {/* Company Identifiers */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-luxury-gold pb-2 border-b border-slate-100">
              Identité de l'Émetteur
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Raison sociale complète *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Site Web institutionnel</label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Email financier de contact</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Numéro de téléphone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Adresse légale du Siège</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans resize-none transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">SIRET / Immatriculation fiscale</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Numéro de TVA de l'Émetteur</label>
                <input
                  type="text"
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
                />
              </div>
            </div>
          </div>

          {/* Bank coordinates */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-luxury-gold pb-2 border-b border-slate-100">
              Coordonnées de Règlement Bancaire
            </h3>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Nom de l'Établissement Bancaire</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-sans transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Numéro de Compte IBAN</label>
                <input
                  type="text"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Code BIC / SWIFT</label>
                <input
                  type="text"
                  value={bic}
                  onChange={(e) => setBic(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
                />
              </div>
            </div>
          </div>

          {/* Premium Signatures & Logos */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-luxury-gold pb-2 border-b border-slate-100">
              Identité Graphique Premium
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">URL de votre Logo</label>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://ex.com/logo.png"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">URL Signature / Cachet de validation</label>
                <input
                  type="url"
                  value={signatureUrl}
                  onChange={(e) => setSignatureUrl(e.target.value)}
                  placeholder="https://ex.com/signature.png"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono transition"
                />
              </div>
            </div>
          </div>

          {/* Invoicing Defaults */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-luxury-gold pb-2 border-b border-slate-100">
              Paramètres Financiers par Défaut
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Devise de Référence</label>
                <select
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value as Currency)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 text-slate-850 text-xs rounded-xl p-2.5 outline-none font-sans transition cursor-pointer"
                >
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="XOF">XOF (F CFA)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">TVA par défaut (%)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={defaultVatRate}
                  onChange={(e) => setDefaultVatRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 focus:ring-2 focus:ring-luxury-gold/5 text-slate-800 text-xs rounded-xl p-2.5 outline-none font-mono text-center transition"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1 font-semibold">Délai par défaut</label>
                <select
                  value={defaultPaymentTerms}
                  onChange={(e) => setDefaultPaymentTerms(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-luxury-gold/40 text-slate-850 text-xs rounded-xl p-2.5 outline-none font-sans transition cursor-pointer"
                >
                  <option value="Paiement à réception">Paiement à réception</option>
                  <option value="Paiement à 30 jours">Paiement à 30 jours</option>
                  <option value="30 jours fin de mois">30 jours fin de mois</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action button */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            {success && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 py-1.5 px-3 rounded-xl border border-emerald-100">
                <Check size={14} /> Préférences enregistrées avec succès !
              </div>
            )}
            <div className="flex-grow"></div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 bg-luxury-gold hover:bg-luxury-gold-dark text-white font-bold py-2.5 px-6 rounded-xl text-xs transition disabled:opacity-50 cursor-pointer ml-auto shadow-md shadow-luxury-gold/15"
            >
              <Save size={14} /> {saving ? 'Enregistrement...' : 'Enregistrer les Preferences'}
            </button>
          </div>
        </form>

        {/* Firebase / OAuth status sidebar card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-luxury-gold pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <Shield size={14} /> Sécurité & Synchronisation
            </h3>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="text-slate-500 font-medium">État de Firebase :</div>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${isFirebaseReady ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                  <span className={`font-mono font-bold ${isFirebaseReady ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {isFirebaseReady ? 'ACTIF (CLOUD FIRESTORE)' : 'DÉMO LOCALE (OFFLINE)'}
                  </span>
                </div>
              </div>

              <p className="text-slate-500 leading-relaxed text-[11px]">
                {isFirebaseReady
                  ? 'Vos factures sont isolées de manière multi-tenant sécurisée dans la base Firestore en accord avec les règles firestore.rules.'
                  : 'L\'application fonctionne en mode de démonstration isolé autonome. Toutes vos données sont stockées localement dans votre navigateur.'}
              </p>

              <div className="border-t border-slate-100 pt-3 space-y-2 text-[11px] text-slate-500 leading-relaxed">
                <div className="font-semibold text-slate-700 flex items-center gap-1">
                  <Key size={12} className="text-luxury-gold" /> Comment connecter mon propre cloud ?
                </div>
                <ol className="list-decimal pl-4 space-y-1 text-slate-500 font-sans">
                  <li>Configurez les variables d'environnement dans <span className="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded">.env</span> (suivant <span className="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded">.env.example</span>).</li>
                  <li>Déployez la base de données Firestore.</li>
                  <li>Rechargez l'application pour activer la synchronisation automatique en temps réel.</li>
                  <li>Vous pouvez également utiliser le service de provisioning automatique dans la console.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
