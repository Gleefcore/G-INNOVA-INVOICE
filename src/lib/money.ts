import { Decimal } from 'decimal.js';
import { InvoiceLineItem, Currency, CURRENCIES } from '../types';

// Set decimal.js configuration for precision financial calculations
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

/**
 * Calculates a single invoice line item's values exactly.
 */
export function calculateLineItem(
  quantity: number,
  unitPrice: number,
  vatRate: number,
  discountRate: number = 0
): { totalHT: number; totalVat: number; totalTTC: number } {
  const qty = new Decimal(quantity);
  const price = new Decimal(unitPrice);
  const vat = new Decimal(vatRate).div(100);
  const discount = new Decimal(discountRate).div(100);

  // 1. Base Line Cost
  const baseCost = qty.mul(price);

  // 2. Line Discount
  const discountAmount = baseCost.mul(discount);
  const totalHT = baseCost.sub(discountAmount);

  // 3. Line VAT
  const totalVat = totalHT.mul(vat);

  // 4. Line TTC
  const totalTTC = totalHT.add(totalVat);

  return {
    totalHT: totalHT.toDecimalPlaces(2).toNumber(),
    totalVat: totalVat.toDecimalPlaces(2).toNumber(),
    totalTTC: totalTTC.toDecimalPlaces(2).toNumber(),
  };
}

/**
 * Calculates the overall summary of an invoice including list of lines, global discount, and taxes.
 */
export function calculateInvoiceTotals(
  lines: Omit<InvoiceLineItem, 'totalHT' | 'totalVat' | 'totalTTC'>[],
  globalDiscountRate: number = 0
): {
  calculatedLines: InvoiceLineItem[];
  totalHT: string;
  totalVat: string;
  totalTTC: string;
} {
  let sumHT = new Decimal(0);
  let sumVat = new Decimal(0);

  const calculatedLines = lines.map((line) => {
    const calcs = calculateLineItem(line.quantity, line.unitPrice, line.vatRate, line.discountRate);
    sumHT = sumHT.add(calcs.totalHT);
    sumVat = sumVat.add(calcs.totalVat);
    return {
      ...line,
      totalHT: calcs.totalHT,
      totalVat: calcs.totalVat,
      totalTTC: calcs.totalTTC,
    } as InvoiceLineItem;
  });

  // Apply Global Discount to Subtotal HT
  const globalDiscount = new Decimal(globalDiscountRate).div(100);
  const discountAmount = sumHT.mul(globalDiscount);
  const finalHT = sumHT.sub(discountAmount);

  // Pro-rate the Vat if global discount is applied (or simply apply VAT percentage to discounted HT)
  // To keep it simple and mathematically consistent:
  // If global discount is applied, the final totalVat is adjusted by the same discount ratio
  const discountMultiplier = new Decimal(1).sub(globalDiscount);
  const finalVat = sumVat.mul(discountMultiplier);

  const finalTTC = finalHT.add(finalVat);

  return {
    calculatedLines,
    totalHT: finalHT.toFixed(2),
    totalVat: finalVat.toFixed(2),
    totalTTC: finalTTC.toFixed(2),
  };
}

/**
 * Formats a monetary value for a given currency and locale.
 */
export function formatMoney(amount: number | string, currency: Currency): string {
  const val = typeof amount === 'string' ? parseFloat(amount) : amount;
  const currencyInfo = CURRENCIES[currency] || CURRENCIES.EUR;
  
  try {
    return new Intl.NumberFormat(currencyInfo.locale, {
      style: 'currency',
      currency: currencyInfo.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  } catch (e) {
    // Fallback if locale or formatting fails
    return `${val.toFixed(2)} ${currencyInfo.symbol}`;
  }
}
