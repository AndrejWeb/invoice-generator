import PDFDocument from 'pdfkit';
import { IInvoice } from '../models/Invoice.js';
import { IUser } from '../models/User.js';
import { Writable } from 'stream';

export function generateInvoicePdf(invoice: IInvoice, user: IUser, stream: Writable): void {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(stream);

  const client = invoice.clientId as any;

  // Header - Company Info
  doc.fontSize(20).font('Helvetica-Bold').text(user.company?.name || user.name, 50, 50);
  doc.fontSize(9).font('Helvetica');
  let headerY = 75;
  if (user.company?.address) {
    doc.text(user.company.address, 50, headerY);
    headerY += 13;
  }
  const cityStateZip = [user.company?.city, user.company?.state, user.company?.zip].filter(Boolean).join(', ');
  if (cityStateZip) {
    doc.text(cityStateZip, 50, headerY);
    headerY += 13;
  }
  if (user.company?.country) {
    doc.text(user.company.country, 50, headerY);
    headerY += 13;
  }
  if (user.company?.phone) {
    doc.text(`Phone: ${user.company.phone}`, 50, headerY);
    headerY += 13;
  }
  if (user.company?.email) {
    doc.text(`Email: ${user.company.email}`, 50, headerY);
    headerY += 13;
  }
  if (user.company?.website) {
    doc.text(user.company.website, 50, headerY);
    headerY += 13;
  }

  // Invoice title
  doc.fontSize(28).font('Helvetica-Bold').text('INVOICE', 400, 50, { align: 'right' });

  // Invoice details (right side)
  const detailsX = 400;
  let detailsY = 90;
  doc.fontSize(9).font('Helvetica');
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, detailsX, detailsY, { align: 'right' });
  detailsY += 15;
  doc.text(`Date: ${new Date(invoice.issueDate).toLocaleDateString()}`, detailsX, detailsY, { align: 'right' });
  detailsY += 15;
  doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, detailsX, detailsY, { align: 'right' });
  detailsY += 15;
  doc.font('Helvetica-Bold').text(`Status: ${invoice.status.toUpperCase()}`, detailsX, detailsY, { align: 'right' });

  // Divider
  const dividerY = Math.max(headerY, detailsY) + 20;
  doc.moveTo(50, dividerY).lineTo(545, dividerY).stroke('#cccccc');

  // Bill To
  let billY = dividerY + 15;
  doc.fontSize(11).font('Helvetica-Bold').text('Bill To:', 50, billY);
  billY += 18;
  doc.fontSize(10).font('Helvetica');
  if (client?.name) { doc.text(client.name, 50, billY); billY += 14; }
  if (client?.company) { doc.text(client.company, 50, billY); billY += 14; }
  if (client?.email) { doc.text(client.email, 50, billY); billY += 14; }
  if (client?.address?.street) { doc.text(client.address.street, 50, billY); billY += 14; }
  const clientCity = [client?.address?.city, client?.address?.state, client?.address?.zip].filter(Boolean).join(', ');
  if (clientCity) { doc.text(clientCity, 50, billY); billY += 14; }
  if (client?.address?.country) { doc.text(client.address.country, 50, billY); billY += 14; }

  // Items Table
  let tableY = billY + 20;

  // Table header
  const colDesc = 50;
  const colQty = 300;
  const colPrice = 360;
  const colTax = 420;
  const colAmount = 480;

  doc.rect(50, tableY, 495, 22).fill('#4a90d9');
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#ffffff');
  doc.text('Description', colDesc + 5, tableY + 6, { width: 240 });
  doc.text('Qty', colQty, tableY + 6, { width: 50, align: 'right' });
  doc.text('Unit Price', colPrice, tableY + 6, { width: 55, align: 'right' });
  doc.text('Tax %', colTax, tableY + 6, { width: 45, align: 'right' });
  doc.text('Amount', colAmount, tableY + 6, { width: 60, align: 'right' });

  tableY += 22;
  doc.fillColor('#000000');

  // Table rows
  invoice.items.forEach((item, index) => {
    if (tableY > 700) {
      doc.addPage();
      tableY = 50;
    }

    const bgColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff';
    doc.rect(50, tableY, 495, 20).fill(bgColor);
    doc.fillColor('#333333').font('Helvetica').fontSize(9);
    doc.text(item.description, colDesc + 5, tableY + 5, { width: 240 });
    doc.text(item.quantity.toString(), colQty, tableY + 5, { width: 50, align: 'right' });
    doc.text(formatCurrency(item.unitPrice, invoice.currency), colPrice, tableY + 5, { width: 55, align: 'right' });
    doc.text(`${item.taxRate}%`, colTax, tableY + 5, { width: 45, align: 'right' });
    doc.text(formatCurrency(item.amount, invoice.currency), colAmount, tableY + 5, { width: 60, align: 'right' });
    tableY += 20;
  });

  // Bottom line of table
  doc.moveTo(50, tableY).lineTo(545, tableY).stroke('#cccccc');

  // Totals
  tableY += 15;
  const totalsX = 400;
  doc.font('Helvetica').fontSize(10);
  doc.text('Subtotal:', totalsX, tableY);
  doc.text(formatCurrency(invoice.subtotal, invoice.currency), colAmount, tableY, { width: 60, align: 'right' });
  tableY += 18;

  doc.text('Tax:', totalsX, tableY);
  doc.text(formatCurrency(invoice.taxTotal, invoice.currency), colAmount, tableY, { width: 60, align: 'right' });
  tableY += 18;

  if (invoice.discount && invoice.discount.value > 0) {
    const discountLabel = invoice.discount.type === 'percentage'
      ? `Discount (${invoice.discount.value}%):`
      : 'Discount:';
    doc.text(discountLabel, totalsX, tableY);
    let discountAmount = 0;
    if (invoice.discount.type === 'percentage') {
      discountAmount = (invoice.subtotal + invoice.taxTotal) * (invoice.discount.value / 100);
    } else {
      discountAmount = invoice.discount.value;
    }
    doc.text(`-${formatCurrency(discountAmount, invoice.currency)}`, colAmount, tableY, { width: 60, align: 'right' });
    tableY += 18;
  }

  // Total
  doc.moveTo(totalsX, tableY).lineTo(545, tableY).stroke('#cccccc');
  tableY += 8;
  doc.font('Helvetica-Bold').fontSize(12);
  doc.text('Total:', totalsX, tableY);
  doc.text(formatCurrency(invoice.total, invoice.currency), colAmount, tableY, { width: 60, align: 'right' });
  tableY += 22;

  if (invoice.paidAmount > 0) {
    doc.font('Helvetica').fontSize(10).fillColor('#27ae60');
    doc.text('Paid:', totalsX, tableY);
    doc.text(formatCurrency(invoice.paidAmount, invoice.currency), colAmount, tableY, { width: 60, align: 'right' });
    tableY += 18;
    doc.fillColor('#e74c3c');
    const balance = invoice.total - invoice.paidAmount;
    doc.text('Balance Due:', totalsX, tableY);
    doc.text(formatCurrency(Math.max(0, balance), invoice.currency), colAmount, tableY, { width: 60, align: 'right' });
    tableY += 18;
    doc.fillColor('#000000');
  }

  // Notes & Terms
  tableY += 20;
  if (invoice.notes) {
    if (tableY > 700) { doc.addPage(); tableY = 50; }
    doc.font('Helvetica-Bold').fontSize(10).text('Notes:', 50, tableY);
    tableY += 15;
    doc.font('Helvetica').fontSize(9).text(invoice.notes, 50, tableY, { width: 495 });
    tableY += doc.heightOfString(invoice.notes, { width: 495 }) + 15;
  }

  if (invoice.terms) {
    if (tableY > 700) { doc.addPage(); tableY = 50; }
    doc.font('Helvetica-Bold').fontSize(10).text('Terms & Conditions:', 50, tableY);
    tableY += 15;
    doc.font('Helvetica').fontSize(9).text(invoice.terms, 50, tableY, { width: 495 });
  }

  doc.end();
}

function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'CA$', AUD: 'A$',
  };
  const symbol = symbols[currency] || currency + ' ';
  return `${symbol}${amount.toFixed(2)}`;
}
