import { describe, it, expect } from 'vitest';
import { calculateLineItem, calculateInvoiceTotals } from './money';

describe('Aurevia Invoicing Financial Engine Tests', () => {
  it('calculates a single line item correctly with VAT and discount', () => {
    // Quantity: 2, Price: 150.00, VAT: 20%, Discount: 10%
    // Base: 300.00, After Discount: 270.00, VAT: 54.00, TTC: 324.00
    const results = calculateLineItem(2, 150, 20, 10);
    expect(results.totalHT).toBe(270.00);
    expect(results.totalVat).toBe(54.00);
    expect(results.totalTTC).toBe(324.00);
  });

  it('handles small fractions exactly without floating point errors', () => {
    // Quantity: 3, Price: 10.15, VAT: 5.5%
    // HT: 30.45, VAT: 1.67475 -> rounded to 1.67, TTC: 32.12
    const results = calculateLineItem(3, 10.15, 5.5, 0);
    expect(results.totalHT).toBe(30.45);
    expect(results.totalVat).toBe(1.67);
    expect(results.totalTTC).toBe(32.12);
  });

  it('calculates correct multi-line invoice totals and global discount', () => {
    const lines = [
      { id: '1', description: 'Item 1', quantity: 1, unitPrice: 100, vatRate: 20, discountRate: 0 },
      { id: '2', description: 'Item 2', quantity: 2, unitPrice: 50, vatRate: 10, discountRate: 5 },
    ];
    // Line 1: HT: 100.00, VAT: 20.00, TTC: 120.00
    // Line 2: Base: 100.00, After 5% Disc: 95.00, VAT: 9.50, TTC: 104.50
    // Sum HT: 195.00, Sum VAT: 29.50
    // Global Discount 10%
    // Final HT: 195 * 0.9 = 175.50
    // Final VAT: 29.5 * 0.9 = 26.55
    // Final TTC: 175.50 + 26.55 = 202.05
    const totals = calculateInvoiceTotals(lines, 10);
    expect(totals.totalHT).toBe('175.50');
    expect(totals.totalVat).toBe('26.55');
    expect(totals.totalTTC).toBe('202.05');
  });
});
