import React, { useState, useRef, useEffect } from 'react';
import { useData } from '../hooks/useData';
import { Invoice, InvoiceLineItem, Currency, InvoiceTemplateType, Client, CatalogItem, InvoiceStatus, CompanySettings } from '../types';
import { calculateInvoiceTotals, formatMoney } from '../lib/money';
import { InvoiceTemplateSelector } from './InvoiceTemplates';
import { Plus, Trash2, Download, Image as ImageIcon, Save, ArrowLeft, UserPlus, Sparkles, AlertCircle, Loader2, Building2, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { motion } from 'motion/react';

function replaceOklchWithRgb(cssString: string): string {
  if (!cssString || !cssString.includes('oklch')) return cssString;
  
  return cssString.replace(/oklch\(([^)]+)\)/g, (match, content) => {
    try {
      const parts = content.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().split('/');
      const coords = parts[0].trim().split(' ');
      if (coords.length < 3) return match;

      let l = parseFloat(coords[0]);
      if (coords[0].endsWith('%')) {
        l = parseFloat(coords[0]) / 100;
      }
      let c = parseFloat(coords[1]);
      if (coords[1] && coords[1].endsWith('%')) {
        c = parseFloat(coords[1]) / 100;
      }
      let h = parseFloat(coords[2]);
      if (coords[2] && coords[2].endsWith('deg')) {
        h = parseFloat(coords[2]);
      }

      let a = 1;
      if (parts[1]) {
        const alphaStr = parts[1].trim();
        if (alphaStr.endsWith('%')) {
          a = parseFloat(alphaStr) / 100;
        } else {
          a = parseFloat(alphaStr);
        }
      }

      if (isNaN(l) || isNaN(c) || isNaN(h) || isNaN(a)) {
        return match;
      }

      // Convert oklch to rgb
      const hRad = (h * Math.PI) / 180;
      const a_ = c * Math.cos(hRad);
      const b_ = c * Math.sin(hRad);

      const l_ = l + 0.3963377774 * a_ + 0.2158037573 * b_;
      const m_ = l - 0.1055613458 * a_ - 0.0638541728 * b_;
      const s_ = l - 0.0894841775 * a_ - 1.291485548 * b_;

      const l_3 = l_ * l_ * l_;
      const m_3 = m_ * m_ * m_;
      const s_3 = s_ * s_ * s_;

      let r = +4.0767416621 * l_3 - 3.3077115913 * m_3 + 0.2309699292 * s_3;
      let g = -1.2684380046 * l_3 + 2.6097574011 * m_3 - 0.3413193965 * s_3;
      let b = -0.0041960863 * l_3 - 0.7034186147 * m_3 + 1.707621048 * s_3;

      const toSRGB = (val: number) => {
        return val <= 0.0031308 ? 12.92 * val : 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
      };

      r = Math.round(Math.max(0, Math.min(1, toSRGB(r))) * 255);
      g = Math.round(Math.max(0, Math.min(1, toSRGB(g))) * 255);
      b = Math.round(Math.max(0, Math.min(1, toSRGB(b))) * 255);

      if (a === 1) {
        return `rgb(${r}, ${g}, ${b})`;
      } else {
        return `rgba(${r}, ${g}, ${b}, ${a})`;
      }
    } catch (e) {
      return match;
    }
  });
}

const cleanClonedStylesheets = (clonedDocument: Document) => {
  // 1. Gather all CSS rules from the original document
  const cssRulesList: string[] = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    const sheet = document.styleSheets[i];
    try {
      const rules = sheet.cssRules || sheet.rules;
      if (rules) {
        for (let j = 0; j < rules.length; j++) {
          cssRulesList.push(rules[j].cssText);
        }
      }
    } catch (e) {
      // Ignore cross-origin stylesheet errors or fallback to ownerNode content if STYLE
      try {
        if (sheet.ownerNode && sheet.ownerNode.nodeName === 'STYLE') {
          cssRulesList.push(sheet.ownerNode.textContent || '');
        }
      } catch (innerErr) {
        // Safe fallback
      }
    }
  }

  // 2. Direct style elements in original document
  try {
    const originalStyles = document.getElementsByTagName('style');
    for (let i = 0; i < originalStyles.length; i++) {
      const text = originalStyles[i].textContent;
      if (text && !cssRulesList.includes(text)) {
        cssRulesList.push(text);
      }
    }
  } catch (e) {
    // Safe fallback
  }

  const combinedCss = cssRulesList.join('\n');
  const cleanedCss = replaceOklchWithRgb(combinedCss);

  // 3. Remove all link and style tags in cloned document
  const head = clonedDocument.head;
  if (head) {
    const links = Array.from(head.querySelectorAll('link[rel="stylesheet"]'));
    links.forEach(link => link.remove());

    const styles = Array.from(head.querySelectorAll('style'));
    styles.forEach(style => style.remove());

    // 4. Inject our clean, fully parsed CSS
    const newStyle = clonedDocument.createElement('style');
    newStyle.textContent = cleanedCss;
    head.appendChild(newStyle);
  }

  // 5. Clean inline styles on cloned elements
  try {
    const allElements = clonedDocument.getElementsByTagName('*');
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i] as HTMLElement;
      if (el && el.getAttribute) {
        const styleAttr = el.getAttribute('style');
        if (styleAttr && styleAttr.includes('oklch')) {
          el.setAttribute('style', replaceOklchWithRgb(styleAttr));
        }
      }
    }
  } catch (e) {
    // Safe fallback
  }
};

interface InvoiceStudioProps {
  onBack: () => void;
  editInvoiceId?: string;
}

export const InvoiceStudio: React.FC<InvoiceStudioProps> = ({ onBack, editInvoiceId }) => {
  const {
    settings,
    updateSettings,
    clients,
    catalog,
    invoices,
    addInvoice,
    updateInvoice,
    addClient,
    addCatalogItem
  } = useData();

  const previewRef = useRef<HTMLDivElement>(null);
  const isEditing = !!editInvoiceId;

  // Prestataire de Service (Émetteur) local state
  const [providerInfo, setProviderInfo] = useState<CompanySettings>(settings);
  const [savingProviderDefault, setSavingProviderDefault] = useState(false);
  const [providerSavedSuccess, setProviderSavedSuccess] = useState(false);

  useEffect(() => {
    if (settings && !isEditing) {
      setProviderInfo(settings);
    }
  }, [settings, isEditing]);

  // Invoice main fields
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [currency, setCurrency] = useState<Currency>(settings.defaultCurrency);
  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>('');
  const [paymentTerms, setPaymentTerms] = useState<string>(settings.defaultPaymentTerms);
  const [templateType, setTemplateType] = useState<InvoiceTemplateType>('executive');
  const [globalDiscountRate, setGlobalDiscountRate] = useState<number>(0);
  const [notes, setNotes] = useState<string>('Nous vous remercions pour votre confiance continue. Règlement effectué par virement bancaire.');
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>('brouillon');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');

  // Line Items list
  const [lines, setLines] = useState<Omit<InvoiceLineItem, 'totalHT' | 'totalVat' | 'totalTTC'>[]>([
    { id: '1', description: 'Prestation de service de luxe', quantity: 1, unitPrice: 1500, vatRate: settings.defaultVatRate, discountRate: 0 }
  ]);

  // Modal / form states for quick creation
  const [showClientModal, setShowClientModal] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', address: '', taxId: '', vatNumber: '' });
  
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [newCatalog, setNewCatalog] = useState({ name: '', description: '', unitPrice: 0, vatRate: settings.defaultVatRate, type: 'service' as 'service' | 'product', sku: '' });
  const [activeLineIndexForCatalog, setActiveLineIndexForCatalog] = useState<number | null>(null);

  const [exporting, setExporting] = useState(false);
  const [zoom, setZoom] = useState<number>(1);

  // Set default due date (30 days from now)
  useEffect(() => {
    if (!dueDate) {
      const date = new Date();
      date.setDate(date.getDate() + 30);
      setDueDate(date.toISOString().split('T')[0]);
    }
  }, []);

  // Zoom / Scale handling for responsive preview
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        // scale preview on mobile
        const containerWidth = window.innerWidth - 32;
        const scale = containerWidth / 794; // 210mm under 96dpi is roughly 794px
        setZoom(Math.max(0.4, Math.min(1, scale)));
      } else {
        setZoom(0.85); // elegant scaling on desktop preview
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pre-fill fields if we are editing an invoice
  useEffect(() => {
    if (isEditing && editInvoiceId) {
      const invoice = invoices.find((inv) => inv.id === editInvoiceId);
      if (invoice) {
        setSelectedClientId(invoice.clientId);
        setCurrency(invoice.currency);
        setIssueDate(invoice.issueDate);
        setDueDate(invoice.dueDate);
        setPaymentTerms(invoice.paymentTerms);
        setTemplateType(invoice.templateType);
        setGlobalDiscountRate(invoice.discountRate);
        setNotes(invoice.notes);
        setInvoiceStatus(invoice.status);
        setInvoiceNumber(invoice.invoiceNumber);
        
        if (invoice.companyInfo) {
          setProviderInfo(invoice.companyInfo);
        }

        // Strip out calculated total fields for react state
        setLines(
          invoice.lines.map((l) => ({
            id: l.id,
            description: l.description,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            vatRate: l.vatRate,
            discountRate: l.discountRate,
          }))
        );
      }
    }
  }, [editInvoiceId, isEditing, invoices]);

  // Set first client as default if nothing selected
  useEffect(() => {
    if (!selectedClientId && clients.length > 0) {
      setSelectedClientId(clients[0].id);
    }
  }, [clients]);

  // Calculate totals on the fly using money.ts
  const { calculatedLines, totalHT, totalVat, totalTTC } = calculateInvoiceTotals(lines, globalDiscountRate);

  // Resolve selected client details
  const currentClient = clients.find((c) => c.id === selectedClientId) || clients[0] || {
    id: 'temp',
    name: 'Client Indéfini',
    email: '',
    phone: '',
    address: 'Veuillez configurer un client.',
    createdAt: ''
  };

  // Build the complete temporary invoice object for preview rendering
  const previewInvoice: Invoice = {
    id: editInvoiceId || 'preview',
    invoiceNumber: invoiceNumber || 'FACTURE-PROFORMA',
    issueDate,
    dueDate,
    clientId: currentClient.id,
    clientInfo: currentClient,
    companyInfo: providerInfo,
    lines: calculatedLines,
    currency,
    status: invoiceStatus,
    templateType,
    discountRate: globalDiscountRate,
    notes,
    paymentTerms,
    totalHT,
    totalVat,
    totalTTC,
    createdAt: new Date().toISOString(),
  };

  // SAVE PROVIDER INFO AS DEFAULT SETTINGS
  const handleSaveProviderDefault = async () => {
    setSavingProviderDefault(true);
    try {
      await updateSettings(providerInfo);
      setProviderSavedSuccess(true);
      setTimeout(() => setProviderSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update provider default:', err);
    } finally {
      setSavingProviderDefault(false);
    }
  };

  // LINE ITEM ACTIONS
  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: 'line_' + Math.random().toString(36).substr(2, 9),
        description: '',
        quantity: 1,
        unitPrice: 0,
        vatRate: settings.defaultVatRate,
        discountRate: 0,
      }
    ]);
  };

  const handleUpdateLine = (index: number, fields: Partial<Omit<InvoiceLineItem, 'totalHT' | 'totalVat' | 'totalTTC'>>) => {
    const updated = lines.map((line, idx) => {
      if (idx === index) {
        return { ...line, ...fields };
      }
      return line;
    });
    setLines(updated);
  };

  const handleRemoveLine = (index: number) => {
    if (lines.length === 1) return; // keep at least one
    setLines(lines.filter((_, idx) => idx !== index));
  };

  const handleApplyCatalogItem = (index: number, item: CatalogItem) => {
    const updated = lines.map((line, idx) => {
      if (idx === index) {
        return {
          ...line,
          description: `${item.name} - ${item.description}`,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
        };
      }
      return line;
    });
    setLines(updated);
    setShowCatalogModal(false);
  };

  // CREATE QUICK CLIENT
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name) return;
    const added = await addClient(newClient);
    setSelectedClientId(added.id);
    setShowClientModal(false);
    setNewClient({ name: '', email: '', phone: '', address: '', taxId: '', vatNumber: '' });
  };

  // CREATE QUICK CATALOG ITEM
  const handleCreateCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalog.name) return;
    const added = await addCatalogItem(newCatalog);
    if (activeLineIndexForCatalog !== null) {
      handleApplyCatalogItem(activeLineIndexForCatalog, added);
    }
    setShowCatalogModal(false);
    setNewCatalog({ name: '', description: '', unitPrice: 0, vatRate: settings.defaultVatRate, type: 'service', sku: '' });
  };

  // EXPORT HANDLERS
  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      if (document.fonts) {
        await document.fonts.ready;
      }

      const captureArea = previewRef.current;
      const originalStyle = captureArea.style.cssText;
      
      captureArea.style.width = '794px';
      captureArea.style.height = 'auto';
      captureArea.style.transform = 'none';

      const canvas = await html2canvas(captureArea, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          cleanClonedStylesheets(clonedDoc);
          const clonedArea = clonedDoc.getElementById('invoice-capture-area');
          if (clonedArea) {
            clonedArea.style.width = '794px';
            clonedArea.style.height = 'auto';
            clonedArea.style.transform = 'none';
          }
        }
      });

      captureArea.style.cssText = originalStyle;

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const contentHeightMM = (canvas.height * pdfWidth) / canvas.width;

      if (contentHeightMM <= pdfHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, contentHeightMM);
      } else {
        let position = 0;
        let heightLeft = contentHeightMM;

        while (heightLeft > 0) {
          pdf.addImage(imgData, 'JPEG', 0, -position, pdfWidth, contentHeightMM);
          heightLeft -= pdfHeight;
          position += pdfHeight;

          if (heightLeft > 0) {
            pdf.addPage();
          }
        }
      }

      pdf.save(`Aurevia_${previewInvoice.invoiceNumber || 'Facture'}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPNG = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    try {
      if (document.fonts) {
        await document.fonts.ready;
      }

      const captureArea = previewRef.current;
      const originalStyle = captureArea.style.cssText;
      
      captureArea.style.width = '794px';
      captureArea.style.height = 'auto';
      captureArea.style.transform = 'none';

      const canvas = await html2canvas(captureArea, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          cleanClonedStylesheets(clonedDoc);
          const clonedArea = clonedDoc.getElementById('invoice-capture-area');
          if (clonedArea) {
            clonedArea.style.width = '794px';
            clonedArea.style.height = 'auto';
            clonedArea.style.transform = 'none';
          }
        }
      });

      captureArea.style.cssText = originalStyle;

      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Aurevia_${previewInvoice.invoiceNumber || 'Facture'}.png`;
      link.href = imgData;
      link.click();
    } catch (err) {
      console.error('Error generating PNG:', err);
    } finally {
      setExporting(false);
    }
  };

  // SAVE INVOICE TO DATABASE
  const handleSaveInvoice = async () => {
    if (!selectedClientId) return;
    setExporting(true);

    try {
      const payload = {
        invoiceNumber,
        issueDate,
        dueDate,
        clientId: selectedClientId,
        clientInfo: currentClient,
        companyInfo: providerInfo,
        lines: calculatedLines,
        currency,
        status: invoiceStatus,
        templateType,
        discountRate: globalDiscountRate,
        notes,
        paymentTerms,
        totalHT,
        totalVat,
        totalTTC,
      };

      if (isEditing && editInvoiceId) {
        await updateInvoice(editInvoiceId, payload);
      } else {
        await addInvoice(payload);
      }
      onBack();
    } catch (e) {
      console.error('Failed to save invoice:', e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-full">
      {/* 1. Left controls panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-luxury-slate">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-semibold text-luxury-gold hover:text-white transition cursor-pointer"
          >
            <ArrowLeft size={16} /> Retour aux Factures
          </button>
          <span className="text-xs font-mono tracking-widest text-stone-500 uppercase">
            {isEditing ? 'Édition de Facture' : 'Studio de Création'}
          </span>
        </div>

        {/* Templates selector */}
        <div className="glass-panel rounded-xl p-5 gold-glow">
          <label className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold block mb-3">
            Modèles de Facture Premium
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['executive', 'lumiere', 'heritage'] as InvoiceTemplateType[]).map((type) => (
              <button
                key={type}
                onClick={() => setTemplateType(type)}
                className={`py-2.5 px-3 rounded text-xs font-medium border capitalize transition cursor-pointer ${
                  templateType === type
                    ? 'bg-luxury-gold text-luxury-navy border-luxury-gold font-semibold'
                    : 'bg-luxury-slate/40 text-stone-300 border-luxury-gold/20 hover:border-luxury-gold/50'
                }`}
              >
                {type === 'lumiere' ? 'Lumière' : type}
              </button>
            ))}
          </div>
        </div>

        {/* PRESTATAIRE DE SERVICE (ÉMETTEUR) SECTION */}
        <div className="glass-panel rounded-xl p-5 gold-glow space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-luxury-slate">
            <div className="flex items-center gap-2">
              <Building2 size={15} className="text-luxury-gold" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold">
                Prestataire de Service (Émetteur)
              </span>
            </div>
            <button
              type="button"
              onClick={handleSaveProviderDefault}
              disabled={savingProviderDefault}
              className="text-[10px] bg-luxury-gold/20 hover:bg-luxury-gold text-luxury-gold hover:text-luxury-navy font-bold py-1 px-2.5 rounded transition cursor-pointer flex items-center gap-1 border border-luxury-gold/30"
              title="Sauvegarder ces coordonnées comme émetteur par défaut"
            >
              {providerSavedSuccess ? (
                <>
                  <Check size={12} className="text-emerald-400" /> Modifié !
                </>
              ) : (
                <>
                  <Save size={12} /> Émetteur par défaut
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-[11px] text-stone-300 block mb-1">Nom / Raison Sociale du Prestataire</span>
              <input
                type="text"
                value={providerInfo.name}
                onChange={(e) => setProviderInfo({ ...providerInfo, name: e.target.value })}
                placeholder="ex. Cabinet Aurevia Privé"
                className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2.5 outline-none font-sans"
              />
            </div>

            <div>
              <span className="text-[11px] text-stone-300 block mb-1">Adresse Professionnelle</span>
              <textarea
                rows={2}
                value={providerInfo.address}
                onChange={(e) => setProviderInfo({ ...providerInfo, address: e.target.value })}
                placeholder="ex. 12 Place Vendôme, 75001 Paris"
                className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2 outline-none font-sans resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-stone-300 block mb-1">Email Pro</span>
                <input
                  type="email"
                  value={providerInfo.email}
                  onChange={(e) => setProviderInfo({ ...providerInfo, email: e.target.value })}
                  placeholder="contact@aurevia.com"
                  className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2 outline-none font-sans"
                />
              </div>
              <div>
                <span className="text-[11px] text-stone-300 block mb-1">Téléphone</span>
                <input
                  type="text"
                  value={providerInfo.phone}
                  onChange={(e) => setProviderInfo({ ...providerInfo, phone: e.target.value })}
                  placeholder="+33 1 42 68 55 00"
                  className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2 outline-none font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-stone-300 block mb-1">SIRET / Tax ID</span>
                <input
                  type="text"
                  value={providerInfo.taxId}
                  onChange={(e) => setProviderInfo({ ...providerInfo, taxId: e.target.value })}
                  placeholder="892 411 092 00018"
                  className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2 outline-none font-mono"
                />
              </div>
              <div>
                <span className="text-[11px] text-stone-300 block mb-1">N° TVA Intracom.</span>
                <input
                  type="text"
                  value={providerInfo.vatNumber}
                  onChange={(e) => setProviderInfo({ ...providerInfo, vatNumber: e.target.value })}
                  placeholder="FR 34 892411092"
                  className="w-full bg-luxury-navy border border-luxury-gold/20 focus:border-luxury-gold text-stone-200 text-xs rounded p-2 outline-none font-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-luxury-slate/30 border border-luxury-gold/10 rounded-lg space-y-2">
              <span className="text-[10px] font-mono text-luxury-gold uppercase tracking-wider block">Coordonnées Bancaires</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-stone-400 block mb-0.5">Banque</span>
                  <input
                    type="text"
                    value={providerInfo.bankName}
                    onChange={(e) => setProviderInfo({ ...providerInfo, bankName: e.target.value })}
                    className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-sans"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block mb-0.5">BIC / SWIFT</span>
                  <input
                    type="text"
                    value={providerInfo.bic}
                    onChange={(e) => setProviderInfo({ ...providerInfo, bic: e.target.value })}
                    className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono"
                  />
                </div>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 block mb-0.5">IBAN</span>
                <input
                  type="text"
                  value={providerInfo.iban}
                  onChange={(e) => setProviderInfo({ ...providerInfo, iban: e.target.value })}
                  className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Primary Metadata */}
        <div className="glass-panel rounded-xl p-5 gold-glow space-y-4">
          <label className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold block mb-1">
            Informations Générales
          </label>

          {/* Client dropdown */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs text-stone-300">Client destinataire</span>
              <button
                onClick={() => setShowClientModal(true)}
                className="flex items-center gap-1 text-[10px] font-bold text-luxury-gold hover:text-white transition cursor-pointer"
              >
                <UserPlus size={12} /> Nouveau Client
              </button>
            </div>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2.5 outline-none font-sans"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Currency selector */}
            <div>
              <span className="text-xs text-stone-300 block mb-1.5">Devise financière</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2.5 outline-none font-mono"
              >
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (CA$)</option>
                <option value="XAF">XAF (FCFA)</option>
                <option value="XOF">XOF (F CFA)</option>
                <option value="NGN">NGN (₦)</option>
                <option value="GHS">GHS (GH₵)</option>
                <option value="ZAR">ZAR (R)</option>
                <option value="AED">AED (د.إ)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>

            {/* Status selector */}
            <div>
              <span className="text-xs text-stone-300 block mb-1.5">Statut de la facture</span>
              <select
                value={invoiceStatus}
                onChange={(e) => setInvoiceStatus(e.target.value as InvoiceStatus)}
                className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2.5 outline-none font-sans"
              >
                <option value="brouillon">Brouillon</option>
                <option value="envoyée">Envoyée</option>
                <option value="payée">Payée</option>
                <option value="en_retard">En retard</option>
                <option value="annulée">Annulée</option>
              </select>
            </div>
          </div>

          {/* Issue and Due dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-stone-300 block mb-1.5">Date d'émission</span>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2 outline-none font-mono"
              />
            </div>
            <div>
              <span className="text-xs text-stone-300 block mb-1.5">Date d'échéance</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2 outline-none font-mono"
              />
            </div>
          </div>

          {/* Payment Terms */}
          <div>
            <span className="text-xs text-stone-300 block mb-1.5">Conditions de paiement</span>
            <select
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full bg-luxury-navy border border-luxury-gold/20 hover:border-luxury-gold/40 text-stone-200 text-xs rounded p-2.5 outline-none"
            >
              <option value="Paiement à réception">Paiement à réception</option>
              <option value="Paiement à 30 jours">Paiement à 30 jours</option>
              <option value="30 jours fin de mois">30 jours fin de mois</option>
              <option value="Paiement à 60 jours">Paiement à 60 jours</option>
            </select>
          </div>
        </div>

        {/* LINE ITEMS MANAGER */}
        <div className="glass-panel rounded-xl p-5 gold-glow space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-luxury-slate">
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold">
              Prestations & Services ({lines.length})
            </span>
            <button
              onClick={handleAddLine}
              className="flex items-center gap-1 text-[10px] bg-luxury-gold text-luxury-navy font-bold py-1 px-2.5 rounded hover:bg-white transition cursor-pointer"
            >
              <Plus size={12} /> Ajouter une ligne
            </button>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {lines.map((line, idx) => (
              <div key={line.id} className="p-3 bg-luxury-slate/30 border border-luxury-gold/10 rounded-lg space-y-3 relative group">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-stone-500">Ligne #{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveLineIndexForCatalog(idx);
                        setShowCatalogModal(true);
                      }}
                      className="text-[10px] text-luxury-gold hover:text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles size={11} /> Choisir du catalogue
                    </button>
                    {lines.length > 1 && (
                      <button
                        onClick={() => handleRemoveLine(idx)}
                        className="text-stone-500 hover:text-red-400 transition cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Line description */}
                <div>
                  <input
                    type="text"
                    value={line.description}
                    onChange={(e) => handleUpdateLine(idx, { description: e.target.value })}
                    placeholder="Description du produit ou service"
                    className="w-full bg-luxury-navy border border-luxury-gold/10 focus:border-luxury-gold/30 text-stone-200 text-xs rounded p-2 outline-none font-sans"
                  />
                </div>

                {/* Pricing / quantities details */}
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-[9px] text-stone-400 block mb-1">Quantité</span>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={line.quantity}
                      onChange={(e) => handleUpdateLine(idx, { quantity: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono text-center"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-stone-400 block mb-1">Unit. HT</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={line.unitPrice}
                      onChange={(e) => handleUpdateLine(idx, { unitPrice: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono text-right"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-stone-400 block mb-1">TVA %</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={line.vatRate}
                      onChange={(e) => handleUpdateLine(idx, { vatRate: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono text-center"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-stone-400 block mb-1">Remise %</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      value={line.discountRate}
                      onChange={(e) => handleUpdateLine(idx, { discountRate: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-luxury-navy border border-luxury-gold/10 text-stone-200 text-xs rounded p-1.5 outline-none font-mono text-center"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global discount & Notes */}
        <div className="glass-panel rounded-xl p-5 gold-glow space-y-4">
          <div>
            <span className="text-xs text-stone-300 block mb-1.5">Remise Globale Additionnelle (%)</span>
            <input
              type="number"
              min="0"
              max="100"
              value={globalDiscountRate}
              onChange={(e) => setGlobalDiscountRate(parseFloat(e.target.value) || 0)}
              className="w-32 bg-luxury-navy border border-luxury-gold/15 focus:border-luxury-gold/30 text-stone-200 text-xs rounded p-2 outline-none font-mono"
            />
          </div>

          <div>
            <span className="text-xs text-stone-300 block mb-1.5">Clauses de Facturation & Notes</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-luxury-navy border border-luxury-gold/15 focus:border-luxury-gold/30 text-stone-200 text-xs rounded p-2.5 outline-none font-sans resize-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Right Live Preview Area */}
      <div className="lg:col-span-7 flex flex-col items-center justify-start h-full space-y-4">
        {/* Export and Action Header */}
        <div className="w-full flex flex-wrap gap-3 items-center justify-between bg-luxury-slate/30 border border-luxury-gold/10 rounded-xl p-4 gold-glow">
          <div className="text-xs text-stone-300">
            Aperçu en direct (A4 physique)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center gap-1.5 bg-luxury-slate/80 border border-luxury-gold/20 text-luxury-gold hover:border-luxury-gold hover:text-white font-semibold py-1.5 px-3 rounded text-xs transition disabled:opacity-50 cursor-pointer"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              {exporting ? 'Génération...' : 'PDF HD'}
            </button>
            <button
              onClick={handleExportPNG}
              disabled={exporting}
              className="flex items-center gap-1.5 bg-luxury-slate/80 border border-luxury-gold/20 text-luxury-gold hover:border-luxury-gold hover:text-white font-semibold py-1.5 px-3 rounded text-xs transition disabled:opacity-50 cursor-pointer"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
              {exporting ? 'Génération...' : 'Image PNG'}
            </button>
            <button
              onClick={handleSaveInvoice}
              disabled={exporting || !selectedClientId}
              className="flex items-center gap-1.5 bg-luxury-gold text-luxury-navy hover:bg-white font-bold py-1.5 px-4 rounded text-xs transition disabled:opacity-50 cursor-pointer"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {exporting ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Enregistrer')}
            </button>
          </div>
        </div>

        {/* Scaled Preview Canvas Wrapper */}
        <div className="w-full bg-slate-950/40 border border-luxury-gold/10 rounded-xl p-6 flex items-center justify-center overflow-auto max-h-[750px] custom-shadow">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              width: '210mm',
              height: '297mm',
              transition: 'transform 0.15s ease-out',
            }}
            className="flex-shrink-0"
          >
            <div
              ref={previewRef}
              id="invoice-capture-area"
              className="invoice-container text-left select-none shadow-2xl h-full"
            >
              <InvoiceTemplateSelector type={templateType} invoice={previewInvoice} />
            </div>
          </div>
        </div>
      </div>

      {/* --- QUICK CLIENT ADD MODAL --- */}
      {showClientModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-luxury-navy border border-luxury-gold/30 rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <h3 className="text-sm font-mono tracking-widest text-luxury-gold uppercase border-b border-luxury-slate pb-2">
              Nouveau Client Destinataire
            </h3>
            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-stone-400 block mb-1">Raison sociale / Nom complet *</label>
                <input
                  type="text"
                  required
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  placeholder="ex : LVMH SA"
                  className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-stone-400 block mb-1">Email</label>
                  <input
                    type="email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    placeholder="compta@client.com"
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-stone-400 block mb-1">Téléphone</label>
                  <input
                    type="text"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    placeholder="+33 (0)..."
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-stone-400 block mb-1">Adresse postale complète</label>
                <textarea
                  rows={2}
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  placeholder="Avenue Montaigne, Paris"
                  className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none resize-none font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-stone-400 block mb-1">SIRET / Tax ID</label>
                  <input
                    type="text"
                    value={newClient.taxId}
                    onChange={(e) => setNewClient({ ...newClient, taxId: e.target.value })}
                    placeholder="SIRET 123456..."
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-stone-400 block mb-1">Numéro de TVA</label>
                  <input
                    type="text"
                    value={newClient.vatNumber}
                    onChange={(e) => setNewClient({ ...newClient, vatNumber: e.target.value })}
                    placeholder="FR 123456789"
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-2 text-xs text-stone-200 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="bg-luxury-slate/40 border border-luxury-gold/10 text-stone-400 text-xs py-1.5 px-3 rounded hover:text-stone-200 transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-luxury-gold text-luxury-navy font-bold text-xs py-1.5 px-4 rounded hover:bg-white transition cursor-pointer"
                >
                  Créer et Choisir
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* --- QUICK CATALOG SELECT MODAL --- */}
      {showCatalogModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-luxury-navy border border-luxury-gold/30 rounded-xl max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-luxury-slate pb-2">
              <h3 className="text-sm font-mono tracking-widest text-luxury-gold uppercase">
                Sélectionner depuis le Catalogue
              </h3>
              <span className="text-[9px] text-stone-500 uppercase">Aurevia Collection</span>
            </div>

            {/* List existing catalog items */}
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {catalog.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (activeLineIndexForCatalog !== null) {
                      handleApplyCatalogItem(activeLineIndexForCatalog, item);
                    }
                  }}
                  className="w-full flex justify-between items-start p-3 bg-luxury-slate/30 border border-luxury-gold/10 hover:border-luxury-gold/50 rounded-lg text-left transition group cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-stone-200 group-hover:text-luxury-gold transition">{item.name}</div>
                    <div className="text-[10px] text-stone-400 line-clamp-1">{item.description}</div>
                  </div>
                  <div className="text-right space-y-0.5 pl-4">
                    <div className="text-xs font-mono font-bold text-stone-200">{formatMoney(item.unitPrice, currency)}</div>
                    <div className="text-[9px] text-stone-500">TVA: {item.vatRate}%</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Add Catalog Item shortcut form */}
            <form
              onSubmit={handleCreateCatalogItem}
              className="border-t border-luxury-slate pt-4 space-y-3"
            >
              <h4 className="text-xs text-stone-300 font-semibold flex items-center gap-1">
                <Plus size={14} /> Créer et insérer un nouvel article
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Intitulé *</label>
                  <input
                    type="text"
                    required
                    value={newCatalog.name}
                    onChange={(e) => setNewCatalog({ ...newCatalog, name: e.target.value })}
                    placeholder="ex : Direction Artistique"
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Prix Unitaire HT *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="any"
                    value={newCatalog.unitPrice || ''}
                    onChange={(e) => setNewCatalog({ ...newCatalog, unitPrice: parseFloat(e.target.value) || 0 })}
                    placeholder="1200"
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Description rapide</label>
                <input
                  type="text"
                  value={newCatalog.description}
                  onChange={(e) => setNewCatalog({ ...newCatalog, description: e.target.value })}
                  placeholder="ex : Accompagnement de création prestige et charte graphique."
                  className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Taux TVA (%)</label>
                  <input
                    type="number"
                    value={newCatalog.vatRate}
                    onChange={(e) => setNewCatalog({ ...newCatalog, vatRate: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Type</label>
                  <select
                    value={newCatalog.type}
                    onChange={(e) => setNewCatalog({ ...newCatalog, type: e.target.value as 'service' | 'product' })}
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none"
                  >
                    <option value="service">Service</option>
                    <option value="product">Produit</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-mono text-stone-400 block mb-0.5">Code / SKU</label>
                  <input
                    type="text"
                    value={newCatalog.sku}
                    onChange={(e) => setNewCatalog({ ...newCatalog, sku: e.target.value })}
                    placeholder="SKU-PREST-01"
                    className="w-full bg-luxury-slate/50 border border-luxury-gold/20 rounded p-1.5 text-xs text-stone-200 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCatalogModal(false)}
                  className="bg-luxury-slate/40 border border-luxury-gold/10 text-stone-400 text-xs py-1 px-3 rounded hover:text-stone-200 transition cursor-pointer"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="bg-luxury-gold text-luxury-navy font-bold text-xs py-1 px-4 rounded hover:bg-white transition cursor-pointer"
                >
                  Créer et Ajouter
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
