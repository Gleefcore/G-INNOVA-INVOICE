export interface CompanySettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId: string; // SIRET or Tax Registration Number
  vatNumber: string; // VAT Number
  iban: string;
  bic: string;
  bankName: string;
  website: string;
  logoUrl?: string;
  signatureUrl?: string;
  defaultPaymentTerms: string; // e.g. "Paiement à réception", "30 jours fin de mois"
  defaultCurrency: Currency;
  defaultVatRate: number; // e.g. 20 for 20%
}

export type Currency = 'EUR' | 'USD' | 'GBP' | 'CAD' | 'XAF' | 'XOF' | 'NGN' | 'GHS' | 'ZAR' | 'AED' | 'JPY';

export interface CurrencyDetails {
  code: Currency;
  symbol: string;
  name: string;
  locale: string;
}

export const CURRENCIES: Record<Currency, CurrencyDetails> = {
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'fr-FR' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', locale: 'en-CA' },
  XAF: { code: 'XAF', symbol: 'FCFA', name: 'Franc CFA BEAC', locale: 'fr-CM' },
  XOF: { code: 'XOF', symbol: 'F CFA', name: 'Franc CFA BCEAO', locale: 'fr-CI' },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG' },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', locale: 'en-GH' },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
};

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string; // SIRET / NIF
  vatNumber?: string;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  vatRate: number; // e.g. 20
  type: 'product' | 'service';
  sku?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number; // e.g. 20
  discountRate: number; // e.g. 5 for 5%
  // calculated fields
  totalHT: number;
  totalVat: number;
  totalTTC: number;
}

export type InvoiceStatus = 'brouillon' | 'envoyée' | 'payée' | 'en_retard' | 'annulée';

export type InvoiceTemplateType = 'executive' | 'lumiere' | 'heritage';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  clientId: string;
  clientInfo: Client; // cached/snapshot of client info at issuance
  companyInfo: CompanySettings; // snapshot of company info at issuance
  lines: InvoiceLineItem[];
  currency: Currency;
  status: InvoiceStatus;
  templateType: InvoiceTemplateType;
  discountRate: number; // Global discount %
  notes: string;
  paymentTerms: string;
  // Summary calculations
  totalHT: string;
  totalVat: string;
  totalTTC: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  ownerUid: string;
  settings: CompanySettings;
}

export interface DashboardMetrics {
  totalInvoiced: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  paidPercentage: number;
  pendingPercentage: number;
  overduePercentage: number;
  monthlyRevenue: { month: string; amount: number }[];
  statusDistribution: { status: InvoiceStatus; count: number; amount: number }[];
}
