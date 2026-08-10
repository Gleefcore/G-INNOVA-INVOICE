import { CompanySettings, Client, CatalogItem, Invoice, InvoiceStatus } from '../types';
import { calculateInvoiceTotals } from './money';

export const DEFAULT_SETTINGS: CompanySettings = {
  name: 'G Innova',
  email: 'finance@aurevia.com',
  phone: '+33 (0)1 42 68 53 00',
  address: '42 Avenue Montaigne, 75008 Paris, France',
  taxId: 'SIRET 482 958 104 00024',
  vatNumber: 'FR 82 482958104',
  bankName: 'Société Générale Premium',
  iban: 'FR76 3000 3020 1000 2000 3000 422',
  bic: 'SOGEFRPPXXX',
  website: 'www.aurevia.com',
  defaultPaymentTerms: 'Paiement à réception',
  defaultCurrency: 'EUR',
  defaultVatRate: 20,
};

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'c-lvmh',
    name: 'LVMH Group (Louis Vuitton Moët Hennessy)',
    email: 'billing@lvmh.com',
    phone: '+33 (0)1 44 13 22 22',
    address: '22 Avenue Montaigne, 75008 Paris, France',
    taxId: 'SIRET 338 222 345 00018',
    vatNumber: 'FR 42 338222345',
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    id: 'c-cartier',
    name: 'Cartier International SNC',
    email: 'compta@cartier.com',
    phone: '+33 (0)1 58 18 10 00',
    address: '13 Rue de la Paix, 75002 Paris, France',
    taxId: 'SIRET 775 690 102 00115',
    vatNumber: 'FR 19 775690102',
    createdAt: '2026-02-10T10:30:00Z',
  },
  {
    id: 'c-chanel',
    name: 'Chanel SAS',
    email: 'invoicing@chanel.com',
    phone: '+33 (0)1 44 50 70 00',
    address: '135 Avenue Charles de Gaulle, 92200 Neuilly-sur-Seine, France',
    taxId: 'SIRET 342 681 502 00039',
    vatNumber: 'FR 55 342681502',
    createdAt: '2026-03-01T14:15:00Z',
  },
  {
    id: 'c-stellar',
    name: 'Stellar Tech Ventures LLC',
    email: 'accounts@stellarventures.com',
    phone: '+1 (415) 555-8291',
    address: '500 Sansome St, Suite 400, San Francisco, CA 94111, USA',
    taxId: 'EIN 45-9281048',
    createdAt: '2026-05-12T09:00:00Z',
  },
];

export const MOCK_CATALOG: CatalogItem[] = [
  {
    id: 'p-strat',
    name: 'Direction Artistique & Branding',
    description: 'Accompagnement créatif premium, refonte d\'identité visuelle et charte de marque de luxe.',
    unitPrice: 2500,
    vatRate: 20,
    type: 'service',
    sku: 'DA-BRAND-01',
  },
  {
    id: 'p-dev',
    name: 'Développement Web & Expérience E-Commerce',
    description: 'Conception et développement d\'une plateforme web e-commerce ultra-rapide sur mesure (Next.js/Shopify Headless).',
    unitPrice: 15000,
    vatRate: 20,
    type: 'service',
    sku: 'DEV-ECOM-HEAD',
  },
  {
    id: 'p-photo',
    name: 'Production Photo & Campagne d\'Automne',
    description: 'Direction de shooting photo, stylisme, retouches haute définition et gestion des mannequins.',
    unitPrice: 8500,
    vatRate: 20,
    type: 'service',
    sku: 'PROD-PHOTO-FALL',
  },
  {
    id: 'p-seo',
    name: 'Audit de Référencement & SEO Technique',
    description: 'Optimisation SEO technique internationale, analyse concurrentielle et plan d\'action sémantique.',
    unitPrice: 1800,
    vatRate: 20,
    type: 'service',
    sku: 'SEO-AUDIT-INT',
  },
  {
    id: 'p-box',
    name: 'Coffret Packaging Éco-Luxueux (Lot de 1000)',
    description: 'Coffret carton rigide certifié FSC, dorure à chaud or précieux, calage personnalisé en soie.',
    unitPrice: 4200,
    vatRate: 20,
    type: 'product',
    sku: 'PKG-LUX-BOX',
  },
];

export function getInitialInvoices(): Invoice[] {
  // Let's build some default invoices using our math module to be 100% mathematically correct.
  const invoicesData: {
    id: string;
    invoiceNumber: string;
    issueDate: string;
    dueDate: string;
    client: Client;
    status: InvoiceStatus;
    lines: Omit<Invoice['lines'][0], 'totalHT' | 'totalVat' | 'totalTTC'>[];
    templateType: Invoice['templateType'];
    currency: Invoice['currency'];
    discountRate: number;
    notes: string;
  }[] = [
    {
      id: 'inv-001',
      invoiceNumber: 'INV-2026-001',
      issueDate: '2026-06-01',
      dueDate: '2026-07-01',
      client: MOCK_CLIENTS[0], // LVMH
      status: 'payée',
      templateType: 'executive',
      currency: 'EUR',
      discountRate: 0,
      notes: 'Nous vous remercions pour votre confiance continue. Règlement effectué par virement bancaire.',
      lines: [
        {
          id: 'l1',
          description: 'Direction Artistique & Branding - Campagne Prestige d\'Été',
          quantity: 2,
          unitPrice: 2500,
          vatRate: 20,
          discountRate: 5, // 5% discount on line item
        },
        {
          id: 'l2',
          description: 'Production Photo & Shooting Prestige',
          quantity: 1,
          unitPrice: 8500,
          vatRate: 20,
          discountRate: 0,
        }
      ],
    },
    {
      id: 'inv-002',
      invoiceNumber: 'INV-2026-002',
      issueDate: '2026-06-15',
      dueDate: '2026-07-15',
      client: MOCK_CLIENTS[1], // Cartier
      status: 'en_retard',
      templateType: 'heritage',
      currency: 'EUR',
      discountRate: 10, // 10% global discount
      notes: 'Pénalités de retard applicables au taux légal en vigueur à défaut de règlement sous 30 jours.',
      lines: [
        {
          id: 'l3',
          description: 'Développement Web - Portail Héritage Cartier',
          quantity: 1,
          unitPrice: 15000,
          vatRate: 20,
          discountRate: 0,
        },
      ],
    },
    {
      id: 'inv-003',
      invoiceNumber: 'INV-2026-003',
      issueDate: '2026-07-10',
      dueDate: '2026-08-10',
      client: MOCK_CLIENTS[2], // Chanel
      status: 'envoyée',
      templateType: 'lumiere',
      currency: 'EUR',
      discountRate: 0,
      notes: 'Veuillez mentionner la référence de la facture sur votre ordre de virement.',
      lines: [
        {
          id: 'l4',
          description: 'Coffret Packaging Éco-Luxueux (Lot de 1000)',
          quantity: 3,
          unitPrice: 4200,
          vatRate: 20,
          discountRate: 0,
        },
        {
          id: 'l5',
          description: 'Audit de Référencement & SEO Technique - International',
          quantity: 1,
          unitPrice: 1800,
          vatRate: 20,
          discountRate: 0,
        }
      ],
    },
    {
      id: 'inv-004',
      invoiceNumber: 'INV-2026-004',
      issueDate: '2026-07-18',
      dueDate: '2026-08-18',
      client: MOCK_CLIENTS[3], // Stellar
      status: 'brouillon',
      templateType: 'executive',
      currency: 'USD',
      discountRate: 0,
      notes: 'Draft invoice for review prior to finalized billing.',
      lines: [
        {
          id: 'l6',
          description: 'Branding & Global Art Direction Strategy',
          quantity: 1,
          unitPrice: 3000,
          vatRate: 0, // No VAT for USA
          discountRate: 0,
        }
      ],
    }
  ];

  return invoicesData.map((data) => {
    const calculated = calculateInvoiceTotals(data.lines, data.discountRate);
    return {
      id: data.id,
      invoiceNumber: data.invoiceNumber,
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      clientId: data.client.id,
      clientInfo: data.client,
      companyInfo: DEFAULT_SETTINGS,
      lines: calculated.calculatedLines,
      currency: data.currency,
      status: data.status,
      templateType: data.templateType,
      discountRate: data.discountRate,
      notes: data.notes,
      paymentTerms: DEFAULT_SETTINGS.defaultPaymentTerms,
      totalHT: calculated.totalHT,
      totalVat: calculated.totalVat,
      totalTTC: calculated.totalTTC,
      createdAt: data.issueDate + 'T09:00:00Z',
    };
  });
}
