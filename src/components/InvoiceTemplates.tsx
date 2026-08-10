import React from 'react';
import { Invoice, Currency } from '../types';
import { formatMoney } from '../lib/money';

interface TemplateProps {
  invoice: Invoice;
}

/**
 * 1. EXECUTIVE TEMPLATE - Space Grotesk headings, geometric grid, corporate elegance.
 */
export const ExecutiveTemplate: React.FC<TemplateProps> = ({ invoice }) => {
  const { companyInfo, clientInfo, lines, currency } = invoice;

  return (
    <div className="flex flex-col justify-between min-h-full bg-white text-slate-800 font-sans p-2 box-border leading-normal">
      <div>
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-6">
          <div className="space-y-1.5 max-w-[60%]">
            {companyInfo.logoUrl ? (
              <img src={companyInfo.logoUrl} alt="Logo" className="h-12 object-contain mb-3" referrerPolicy="no-referrer" />
            ) : (
              <div className="text-2xl font-bold tracking-tight text-slate-900 font-display">
                {companyInfo.name || 'Prestataire de Service'}
              </div>
            )}
            <div className="text-xs text-slate-600 leading-relaxed space-y-0.5">
              <p className="font-medium text-slate-800 whitespace-pre-line">{companyInfo.address}</p>
              <p>Tél : {companyInfo.phone || '-'} | Email : {companyInfo.email || '-'}</p>
              {companyInfo.taxId && <p>SIRET / NIF : <span className="font-mono">{companyInfo.taxId}</span></p>}
              {companyInfo.vatNumber && <p>TVA Intracom. : <span className="font-mono">{companyInfo.vatNumber}</span></p>}
              {companyInfo.website && <p className="text-amber-700 font-medium">{companyInfo.website}</p>}
            </div>
          </div>

          <div className="text-right space-y-1">
            <div className="inline-block bg-slate-900 text-white font-display font-bold text-xs tracking-widest uppercase px-3.5 py-1.5 rounded mb-2">
              FACTURE
            </div>
            <div className="text-lg font-bold text-slate-900 font-mono tracking-tight">{invoice.invoiceNumber}</div>
            <div className="text-xs text-slate-600 space-y-1 pt-1">
              <p><span className="font-medium text-slate-700">Date d'émission :</span> <span className="font-mono">{invoice.issueDate}</span></p>
              <p><span className="font-medium text-slate-700">Date d'échéance :</span> <span className="font-mono font-semibold text-slate-900">{invoice.dueDate}</span></p>
              <p><span className="font-medium text-slate-700">Modalités :</span> {invoice.paymentTerms}</p>
            </div>
          </div>
        </div>

        {/* Prestataire de Service & Client Destinataire Section */}
        <div className="grid grid-cols-2 gap-6 mb-6 text-xs">
          {/* Prestataire Card */}
          <div className="bg-slate-50/90 p-4 rounded-lg border border-slate-200 space-y-1.5">
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-slate-500 block border-b border-slate-200 pb-1 mb-2">
              PRESTATAIRE DE SERVICE (ÉMETTEUR)
            </span>
            <p className="text-sm font-bold text-slate-900">{companyInfo.name || 'Nom du Prestataire'}</p>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{companyInfo.address}</p>
            <div className="pt-1 text-slate-600 space-y-0.5">
              <p>Email : {companyInfo.email}</p>
              {companyInfo.phone && <p>Tél : {companyInfo.phone}</p>}
              {companyInfo.taxId && <p className="font-mono text-[11px]">SIRET / Tax ID : {companyInfo.taxId}</p>}
              {companyInfo.vatNumber && <p className="font-mono text-[11px]">N° TVA : {companyInfo.vatNumber}</p>}
            </div>
          </div>

          {/* Client Card */}
          <div className="bg-slate-50/90 p-4 rounded-lg border border-slate-200 space-y-1.5">
            <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-slate-500 block border-b border-slate-200 pb-1 mb-2">
              CLIENT DESTINATAIRE (FACTURÉ À)
            </span>
            <p className="text-sm font-bold text-slate-900">{clientInfo.name || 'Nom du Client'}</p>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{clientInfo.address}</p>
            <div className="pt-1 text-slate-600 space-y-0.5">
              <p>Email : {clientInfo.email}</p>
              {clientInfo.phone && <p>Tél : {clientInfo.phone}</p>}
              {clientInfo.taxId && <p className="font-mono text-[11px]">Siret / NIF : {clientInfo.taxId}</p>}
              {clientInfo.vatNumber && <p className="font-mono text-[11px]">N° TVA : {clientInfo.vatNumber}</p>}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-6 overflow-hidden">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="border-b-2 border-slate-900 bg-slate-100/80 text-slate-900 text-[11px] font-bold uppercase tracking-wider font-display">
                <th className="py-2.5 px-3 w-[42%]">Prestation / Description</th>
                <th className="py-2.5 px-2 text-center w-[10%]">Qté</th>
                <th className="py-2.5 px-2 text-right w-[16%]">Prix Unit.</th>
                <th className="py-2.5 px-1 text-center w-[10%]">Remise</th>
                <th className="py-2.5 px-1 text-center w-[8%]">TVA</th>
                <th className="py-2.5 px-3 text-right w-[14%]">Total HT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {lines.map((line, idx) => (
                <tr key={line.id || idx} className="align-top hover:bg-slate-50/50 transition">
                  <td className="py-3 px-3 font-medium text-slate-900 break-words leading-relaxed">
                    {line.description}
                  </td>
                  <td className="py-3 px-2 text-center font-mono">{line.quantity}</td>
                  <td className="py-3 px-2 text-right font-mono">{formatMoney(line.unitPrice, currency)}</td>
                  <td className="py-3 px-1 text-center font-mono">{line.discountRate > 0 ? `${line.discountRate}%` : '-'}</td>
                  <td className="py-3 px-1 text-center font-mono">{line.vatRate}%</td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-950">
                    {formatMoney(line.totalHT, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Totals and Payment Info */}
      <div className="grid grid-cols-2 gap-6 pt-4 border-t-2 border-slate-900 mt-6 text-xs">
        <div className="text-slate-600 space-y-4">
          {invoice.notes && (
            <div>
              <span className="font-bold uppercase tracking-wide text-[10px] text-slate-400 block mb-1">
                Notes & Conditions
              </span>
              <p className="italic whitespace-pre-line text-slate-600 bg-slate-50 p-2.5 border-l-2 border-slate-400 rounded-r text-[11px] leading-relaxed">
                {invoice.notes}
              </p>
            </div>
          )}

          <div>
            <span className="font-bold uppercase tracking-wide text-[10px] text-slate-400 block mb-1">
              Informations de Règlement
            </span>
            <div className="bg-slate-50 p-2.5 rounded text-[11px] font-mono text-slate-700 space-y-1 border border-slate-200/80">
              <p><span className="font-semibold text-slate-900">Banque :</span> {companyInfo.bankName}</p>
              <p><span className="font-semibold text-slate-900">IBAN :</span> {companyInfo.iban}</p>
              <p><span className="font-semibold text-slate-900">BIC / SWIFT :</span> {companyInfo.bic}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between text-right">
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total HT :</span>
              <span className="font-mono font-medium">{formatMoney(invoice.totalHT, currency)}</span>
            </div>
            {invoice.discountRate > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Remise Globale ({invoice.discountRate}%) :</span>
                <span className="font-mono">-{formatMoney((parseFloat(invoice.totalHT) * invoice.discountRate) / (100 - invoice.discountRate), currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>TVA / Taxes :</span>
              <span className="font-mono font-medium">{formatMoney(invoice.totalVat, currency)}</span>
            </div>
            <div className="flex justify-between items-center border-t-2 border-slate-900 pt-2.5 mt-2 text-slate-900">
              <span className="font-display font-bold text-sm">TOTAL TTC :</span>
              <span className="font-mono font-bold text-base bg-slate-900 text-white px-3 py-1 rounded">
                {formatMoney(invoice.totalTTC, currency)}
              </span>
            </div>
          </div>

          {companyInfo.signatureUrl && (
            <div className="text-right mt-6 pt-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Signature & Cachet Officiel</div>
              <img src={companyInfo.signatureUrl} alt="Signature" className="h-12 object-contain ml-auto inline-block" referrerPolicy="no-referrer" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 2. LUMIÈRE TEMPLATE - Warm gold-tinted accents, luxury serif titles, subtle, radiant lines.
 */
export const LumiereTemplate: React.FC<TemplateProps> = ({ invoice }) => {
  const { companyInfo, clientInfo, lines, currency } = invoice;

  return (
    <div className="flex flex-col justify-between min-h-full bg-stone-50 text-stone-800 font-sans p-2 box-border border-t-4 border-luxury-gold leading-normal">
      <div>
        {/* Brand Header */}
        <div className="flex justify-between items-end pb-6 mb-6 border-b border-stone-200">
          <div className="space-y-1">
            {companyInfo.logoUrl ? (
              <img src={companyInfo.logoUrl} alt="Logo" className="h-12 object-contain mb-2" referrerPolicy="no-referrer" />
            ) : (
              <div className="text-3xl font-serif tracking-wide text-stone-900 mb-1 italic">
                {companyInfo.name || 'Prestataire de Luxe'}
              </div>
            )}
            <p className="text-[11px] tracking-widest text-luxury-gold-dark font-mono font-semibold uppercase">
              {companyInfo.website || 'CABINET D\'EXCELLENCE'}
            </p>
          </div>
          <div className="text-right">
            <h1 className="font-serif text-3xl font-light text-stone-800 uppercase tracking-widest mb-1">Facture</h1>
            <p className="text-sm font-mono text-luxury-gold-dark font-semibold">{invoice.invoiceNumber}</p>
          </div>
        </div>

        {/* Meta Grid - Provider, Client, & Dates */}
        <div className="grid grid-cols-3 gap-5 mb-6 text-xs">
          <div className="bg-stone-100/70 p-3.5 rounded border border-stone-200/80 space-y-1">
            <h3 className="font-serif text-luxury-gold-dark font-semibold italic mb-1.5 text-[11px] uppercase tracking-wider border-b border-stone-200 pb-1">
              Prestataire de Service
            </h3>
            <p className="font-bold text-stone-900">{companyInfo.name || 'Nom du Prestataire'}</p>
            <p className="text-stone-600 text-[11px] leading-relaxed whitespace-pre-line">{companyInfo.address}</p>
            <p className="text-stone-500 text-[10px] pt-1">Email : {companyInfo.email}</p>
            {companyInfo.phone && <p className="text-stone-500 text-[10px]">Tél : {companyInfo.phone}</p>}
            {companyInfo.taxId && <p className="text-[10px] text-stone-500 font-mono">SIRET : {companyInfo.taxId}</p>}
            {companyInfo.vatNumber && <p className="text-[10px] text-stone-500 font-mono">TVA : {companyInfo.vatNumber}</p>}
          </div>

          <div className="bg-stone-100/70 p-3.5 rounded border border-stone-200/80 space-y-1">
            <h3 className="font-serif text-stone-500 italic mb-1.5 text-[11px] uppercase tracking-wider border-b border-stone-200 pb-1">
              Client Destinataire
            </h3>
            <p className="font-bold text-stone-900">{clientInfo.name || 'Nom du Client'}</p>
            <p className="text-stone-600 text-[11px] leading-relaxed whitespace-pre-line">{clientInfo.address}</p>
            <p className="text-stone-500 text-[10px] pt-1">Email : {clientInfo.email}</p>
            {clientInfo.phone && <p className="text-stone-500 text-[10px]">Tél : {clientInfo.phone}</p>}
            {clientInfo.vatNumber && <p className="text-[10px] text-stone-500 font-mono">TVA : {clientInfo.vatNumber}</p>}
          </div>

          <div className="bg-stone-100/70 p-3.5 rounded border border-stone-200/80 space-y-1">
            <h3 className="font-serif text-stone-500 italic mb-1.5 text-[11px] uppercase tracking-wider border-b border-stone-200 pb-1">
              Échéance & Modalités
            </h3>
            <p className="text-stone-600"><span className="text-stone-400">Émise le :</span> <span className="font-mono">{invoice.issueDate}</span></p>
            <p className="text-stone-600"><span className="text-stone-400">Échéance :</span> <span className="font-mono text-luxury-gold-dark font-semibold">{invoice.dueDate}</span></p>
            <p className="text-stone-600"><span className="text-stone-400">Paiement :</span> {invoice.paymentTerms}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-6 overflow-hidden">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="border-b-2 border-luxury-gold bg-stone-200/60 text-stone-600 text-[11px] uppercase tracking-wider font-mono">
                <th className="py-2.5 px-3 font-medium w-[42%]">Service / Article</th>
                <th className="py-2.5 px-2 text-center w-[10%] font-medium">Qté</th>
                <th className="py-2.5 px-2 text-right w-[16%] font-medium">Prix Unit.</th>
                <th className="py-2.5 px-1 text-center w-[10%] font-medium">Rem.</th>
                <th className="py-2.5 px-1 text-center w-[8%] font-medium">TVA</th>
                <th className="py-2.5 px-3 text-right w-[14%] font-medium text-stone-800">Total HT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              {lines.map((line, idx) => (
                <tr key={line.id || idx} className="align-top hover:bg-stone-100/40 transition">
                  <td className="py-3 px-3 break-words">
                    <p className="font-medium text-stone-900 leading-relaxed">{line.description}</p>
                  </td>
                  <td className="py-3 px-2 text-center text-stone-600 font-mono">{line.quantity}</td>
                  <td className="py-3 px-2 text-right text-stone-600 font-mono">{formatMoney(line.unitPrice, currency)}</td>
                  <td className="py-3 px-1 text-center text-stone-600 font-mono">{line.discountRate > 0 ? `${line.discountRate}%` : '-'}</td>
                  <td className="py-3 px-1 text-center text-stone-600 font-mono">{line.vatRate}%</td>
                  <td className="py-3 px-3 text-right text-stone-900 font-mono font-semibold">
                    {formatMoney(line.totalHT, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Signature and Totals */}
      <div className="grid grid-cols-12 gap-6 pt-4 border-t border-stone-300 mt-6 text-xs">
        <div className="col-span-7 space-y-4">
          {invoice.notes && (
            <div>
              <h4 className="font-serif text-stone-500 italic mb-1 text-[11px]">Notes du cabinet</h4>
              <p className="text-stone-600 text-[11px] leading-relaxed whitespace-pre-line bg-stone-100 p-2.5 rounded border-l-2 border-luxury-gold">
                {invoice.notes}
              </p>
            </div>
          )}

          <div>
            <h4 className="font-serif text-stone-500 italic mb-1 text-[11px]">Règlement bancaire</h4>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-stone-700 bg-stone-100/70 p-2.5 rounded border border-stone-200">
              <p><span className="text-stone-400">Banque :</span> {companyInfo.bankName}</p>
              <p><span className="text-stone-400">BIC :</span> {companyInfo.bic}</p>
              <p className="col-span-2"><span className="text-stone-400">IBAN :</span> {companyInfo.iban}</p>
            </div>
          </div>
        </div>

        <div className="col-span-5 flex flex-col justify-between text-right">
          <div className="space-y-1.5 font-mono text-stone-700 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500 text-[11px]">Sous-total HT :</span>
              <span>{formatMoney(invoice.totalHT, currency)}</span>
            </div>
            {invoice.discountRate > 0 && (
              <div className="flex justify-between text-amber-800">
                <span className="text-[11px]">Remise ({invoice.discountRate}%) :</span>
                <span>-{formatMoney((parseFloat(invoice.totalHT) * invoice.discountRate) / (100 - invoice.discountRate), currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-500 text-[11px]">Taxes TVA :</span>
              <span>{formatMoney(invoice.totalVat, currency)}</span>
            </div>
            <div className="flex justify-between items-center border-t-2 border-luxury-gold pt-2 mt-2 text-stone-900">
              <span className="font-serif italic text-sm text-stone-800">Total d'Excellence :</span>
              <span className="text-lg font-bold text-luxury-gold-dark font-mono">
                {formatMoney(invoice.totalTTC, currency)}
              </span>
            </div>
          </div>

          {companyInfo.signatureUrl && (
            <div className="mt-6">
              <span className="font-serif text-[10px] text-stone-400 italic block mb-1">Sceau de validation</span>
              <img src={companyInfo.signatureUrl} alt="Signature" className="h-12 object-contain ml-auto inline-block" referrerPolicy="no-referrer" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 3. HÉRITAGE TEMPLATE - Vintage, highly styled with classic Playfair Display fonts and solid margins.
 */
export const HeritageTemplate: React.FC<TemplateProps> = ({ invoice }) => {
  const { companyInfo, clientInfo, lines, currency } = invoice;

  return (
    <div className="flex flex-col justify-between min-h-full bg-amber-50/20 text-stone-900 font-serif p-4 box-border border-8 border-double border-stone-800 leading-normal">
      <div>
        {/* Frame / Header */}
        <div className="text-center pb-6 mb-6 border-b-2 border-stone-800 space-y-1">
          <span className="text-[10px] uppercase tracking-[0.25em] text-stone-500 font-mono block mb-1">
            MAISON FONDÉE ET D'EXCELLENCE
          </span>
          {companyInfo.logoUrl ? (
            <img src={companyInfo.logoUrl} alt="Logo" className="h-14 object-contain mx-auto mb-2" referrerPolicy="no-referrer" />
          ) : (
            <h1 className="text-3xl font-bold tracking-wide text-stone-950 uppercase mb-1">
              {companyInfo.name || 'Cabinet de Prestation'}
            </h1>
          )}
          <p className="text-xs text-stone-600 italic max-w-lg mx-auto whitespace-pre-line">{companyInfo.address}</p>
          <p className="text-[10px] text-stone-500 font-mono pt-1">
            {companyInfo.email} {companyInfo.phone && `| Tél : ${companyInfo.phone}`} {companyInfo.taxId && `| SIRET : ${companyInfo.taxId}`}
          </p>
        </div>

        {/* Invoice Meta */}
        <div className="grid grid-cols-2 gap-6 mb-6 text-xs leading-relaxed">
          <div className="border border-stone-300 p-3.5 rounded bg-stone-100/50 space-y-1">
            <h3 className="font-bold uppercase text-[10px] tracking-wider text-stone-500 font-mono mb-1 border-b border-stone-200 pb-1">
              PRESTATAIRE DE SERVICE (ÉMETTEUR)
            </h3>
            <p className="text-sm font-bold text-stone-900">{companyInfo.name}</p>
            <p className="text-stone-600 whitespace-pre-line">{companyInfo.address}</p>
            <p className="text-stone-500 text-[11px]">Email : {companyInfo.email}</p>
            {companyInfo.vatNumber && <p className="font-mono text-[10px] text-stone-500">TVA: {companyInfo.vatNumber}</p>}
          </div>

          <div className="border border-stone-300 p-3.5 rounded bg-stone-100/50 space-y-1">
            <h3 className="font-bold uppercase text-[10px] tracking-wider text-stone-500 font-mono mb-1 border-b border-stone-200 pb-1">
              ACQUÉREUR (CLIENT DESTINATAIRE)
            </h3>
            <p className="text-sm font-bold text-stone-900">{clientInfo.name}</p>
            <p className="text-stone-600 whitespace-pre-line">{clientInfo.address}</p>
            <p className="text-stone-500 text-[11px]">Email : {clientInfo.email}</p>
            {clientInfo.taxId && <p className="font-mono text-[10px] text-stone-500">SIRET / NIF: {clientInfo.taxId}</p>}
          </div>
        </div>

        {/* Invoice Header Details */}
        <div className="flex justify-between items-center bg-stone-900 text-amber-100 p-3 rounded font-mono text-xs mb-6">
          <div><span className="text-amber-400 font-serif italic">N° FACTURE :</span> <strong>{invoice.invoiceNumber}</strong></div>
          <div><span className="text-amber-400 font-serif italic">ÉMISE LE :</span> {invoice.issueDate}</div>
          <div><span className="text-amber-400 font-serif italic">ÉCHÉANCE :</span> {invoice.dueDate}</div>
        </div>

        {/* Table */}
        <div className="mb-6 overflow-hidden">
          <table className="w-full text-left border-collapse table-fixed text-xs">
            <thead>
              <tr className="border-b-2 border-stone-800 text-[10px] uppercase font-bold tracking-wider font-sans text-stone-700 bg-stone-200/50">
                <th className="py-2.5 px-3 w-[42%]">Désignation des prestations</th>
                <th className="py-2.5 px-2 text-center w-[10%]">Qté</th>
                <th className="py-2.5 px-2 text-right w-[16%]">Prix Unit.</th>
                <th className="py-2.5 px-1 text-center w-[10%]">Rem.</th>
                <th className="py-2.5 px-1 text-center w-[8%]">TVA</th>
                <th className="py-2.5 px-3 text-right w-[14%]">Montant Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-300">
              {lines.map((line, idx) => (
                <tr key={line.id || idx} className="align-top hover:bg-stone-100/30">
                  <td className="py-3 px-3 italic break-words leading-relaxed">
                    <strong className="font-serif not-italic font-semibold text-stone-950 block">{line.description}</strong>
                  </td>
                  <td className="py-3 px-2 text-center font-mono">{line.quantity}</td>
                  <td className="py-3 px-2 text-right font-mono">{formatMoney(line.unitPrice, currency)}</td>
                  <td className="py-3 px-1 text-center font-mono">{line.discountRate > 0 ? `${line.discountRate}%` : '-'}</td>
                  <td className="py-3 px-1 text-center font-mono">{line.vatRate}%</td>
                  <td className="py-3 px-3 text-right font-mono font-bold">
                    {formatMoney(line.totalHT, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes & Bank */}
      <div className="grid grid-cols-12 gap-6 pt-4 border-t-2 border-stone-800 text-xs mt-6">
        <div className="col-span-7 space-y-4">
          {invoice.notes && (
            <div>
              <h4 className="font-bold text-[10px] uppercase tracking-wider text-stone-500 font-mono mb-1">CLAUSE COMMERCIALE</h4>
              <p className="italic text-stone-700 bg-stone-100 p-2.5 border-l-2 border-stone-800 whitespace-pre-line leading-relaxed text-[11px]">
                {invoice.notes}
              </p>
            </div>
          )}

          <div>
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-stone-500 font-mono mb-1">RÈGLEMENT DE CRÉDIT</h4>
            <div className="font-mono text-[11px] text-stone-700 bg-stone-50 p-2.5 border border-stone-300 rounded space-y-0.5">
              <p><span className="text-stone-500">Banque :</span> {companyInfo.bankName}</p>
              <p><span className="text-stone-500">BIC / SWIFT :</span> {companyInfo.bic}</p>
              <p><span className="text-stone-500">IBAN :</span> {companyInfo.iban}</p>
            </div>
          </div>
        </div>

        <div className="col-span-5 flex flex-col justify-between text-right">
          <div className="space-y-1.5 font-mono text-xs text-stone-800">
            <div className="flex justify-between">
              <span className="font-serif italic text-stone-500">Total Brut HT :</span>
              <span>{formatMoney(invoice.totalHT, currency)}</span>
            </div>
            {invoice.discountRate > 0 && (
              <div className="flex justify-between text-stone-600 font-sans font-semibold">
                <span>Escompte ({invoice.discountRate}%) :</span>
                <span>-{formatMoney((parseFloat(invoice.totalHT) * invoice.discountRate) / (100 - invoice.discountRate), currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="font-serif italic text-stone-500">TVA Perçue :</span>
              <span>{formatMoney(invoice.totalVat, currency)}</span>
            </div>
            <div className="flex justify-between items-center border-t-2 border-stone-800 pt-2 mt-2 text-stone-950 font-serif">
              <span className="font-bold uppercase tracking-wide text-xs">Total Net A Payer :</span>
              <span className="text-base font-bold font-mono bg-stone-900 text-amber-100 px-2.5 py-0.5">
                {formatMoney(invoice.totalTTC, currency)}
              </span>
            </div>
          </div>

          {companyInfo.signatureUrl && (
            <div className="pt-4">
              <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block mb-1">Sceau d'Authenticité</span>
              <img src={companyInfo.signatureUrl} alt="Signature" className="h-10 object-contain ml-auto inline-block" referrerPolicy="no-referrer" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const InvoiceTemplateSelector: React.FC<{
  type: Invoice['templateType'];
  invoice: Invoice;
}> = ({ type, invoice }) => {
  switch (type) {
    case 'executive':
      return <ExecutiveTemplate invoice={invoice} />;
    case 'lumiere':
      return <LumiereTemplate invoice={invoice} />;
    case 'heritage':
      return <HeritageTemplate invoice={invoice} />;
    default:
      return <ExecutiveTemplate invoice={invoice} />;
  }
};

