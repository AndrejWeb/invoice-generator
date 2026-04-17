import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Client } from '../models/Client.js';
import { Invoice } from '../models/Invoice.js';
import { Payment } from '../models/Payment.js';
import config from '../config/index.js';

const clientNames = [
  'Tech Solutions Inc', 'Global Marketing Co', 'Digital Dreams LLC',
  'Sunrise Enterprises', 'Pacific Trading Corp', 'Metro Design Studio',
  'Atlas Consulting Group', 'Nova Software Labs', 'Quantum Analytics',
  'Emerald Financial Services',
];

const descriptions = [
  'Website Design & Development', 'Logo Design', 'SEO Optimization',
  'Social Media Management', 'Content Writing', 'Email Marketing Campaign',
  'Mobile App Development', 'UI/UX Design', 'Database Administration',
  'Cloud Infrastructure Setup', 'API Integration', 'Security Audit',
  'Performance Optimization', 'Technical Consulting', 'Brand Identity Package',
];

const paymentMethods = ['cash', 'bank_transfer', 'credit_card', 'paypal', 'check', 'other'] as const;

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysBack: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - randomBetween(0, daysBack));
  return date;
}

function generateItems(count: number) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const desc = descriptions[randomBetween(0, descriptions.length - 1)];
    const quantity = randomBetween(1, 20);
    const unitPrice = randomBetween(50, 500);
    const taxRate = [0, 5, 10, 15, 18][randomBetween(0, 4)];
    const amount = quantity * unitPrice;
    items.push({ description: desc, quantity, unitPrice, taxRate, amount });
  }
  return items;
}

export async function seed() {
  console.log('🌱 Starting seed...');

  await mongoose.connect(config.mongodbUri);
  console.log('📦 Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Client.deleteMany({}),
    Invoice.deleteMany({}),
    Payment.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // Create users
  const users = await User.create([
    {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      company: {
        name: 'Acme Corp',
        address: '123 Business Ave',
        city: 'San Francisco',
        state: 'CA',
        zip: '94102',
        country: 'USA',
        phone: '+1 (555) 123-4567',
        email: 'billing@acmecorp.com',
        website: 'https://acmecorp.com',
      },
      taxId: 'US-TAX-12345',
      currency: 'USD',
      invoicePrefix: 'ACM',
      nextInvoiceNumber: 1001,
    },
    {
      name: 'Demo User',
      email: 'user@example.com',
      password: 'password123',
      company: {
        name: 'Freelance Design',
        address: '456 Creative Blvd',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'USA',
        phone: '+1 (555) 987-6543',
        email: 'john@freelancedesign.com',
        website: 'https://freelancedesign.com',
      },
      taxId: 'US-TAX-67890',
      currency: 'USD',
      invoicePrefix: 'FLD',
      nextInvoiceNumber: 1001,
    },
  ]);
  console.log(`👤 Created ${users.length} users`);

  for (const user of users) {
    // Create 5 clients per user
    const clientOffset = users.indexOf(user) * 5;
    const clients = await Client.create(
      Array.from({ length: 5 }, (_, i) => ({
        userId: user._id,
        name: clientNames[clientOffset + i],
        email: `contact@${clientNames[clientOffset + i].toLowerCase().replace(/[^a-z]/g, '')}.com`,
        phone: `+1 (555) ${randomBetween(100, 999)}-${randomBetween(1000, 9999)}`,
        company: clientNames[clientOffset + i],
        address: {
          street: `${randomBetween(100, 9999)} ${['Oak', 'Elm', 'Pine', 'Maple', 'Cedar'][i]} Street`,
          city: ['Austin', 'Seattle', 'Chicago', 'Boston', 'Denver'][i],
          state: ['TX', 'WA', 'IL', 'MA', 'CO'][i],
          zip: `${randomBetween(10000, 99999)}`,
          country: 'USA',
        },
        taxId: `TAX-${randomBetween(10000, 99999)}`,
        notes: `Preferred client since ${2020 + i}`,
      }))
    );
    console.log(`📋 Created ${clients.length} clients for ${user.name}`);

    // Create 15 invoices per user
    // Status distribution: draft: 3, sent: 4, paid: 5, overdue: 2, cancelled: 1
    const statusDistribution: Array<{ status: string; count: number }> = [
      { status: 'draft', count: 3 },
      { status: 'sent', count: 4 },
      { status: 'paid', count: 5 },
      { status: 'overdue', count: 2 },
      { status: 'cancelled', count: 1 },
    ];

    let invoiceNum = 1001;
    const allInvoices: any[] = [];

    for (const { status, count } of statusDistribution) {
      for (let i = 0; i < count; i++) {
        const client = clients[randomBetween(0, clients.length - 1)];
        const items = generateItems(randomBetween(1, 5));
        const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
        const taxTotal = items.reduce((sum, item) => sum + item.amount * (item.taxRate / 100), 0);
        const discountType = Math.random() > 0.7 ? 'percentage' : 'fixed';
        const discountValue = discountType === 'percentage' ? randomBetween(0, 15) : randomBetween(0, 100);
        let discountAmount = 0;
        if (discountType === 'percentage') {
          discountAmount = (subtotal + taxTotal) * (discountValue / 100);
        } else {
          discountAmount = discountValue;
        }
        const total = Math.max(0, subtotal + taxTotal - discountAmount);

        const issueDate = randomDate(90);
        const dueDate = new Date(issueDate);
        dueDate.setDate(dueDate.getDate() + 30);

        const invoiceData: any = {
          userId: user._id,
          clientId: client._id,
          invoiceNumber: `${user.invoicePrefix}-${invoiceNum}`,
          status,
          issueDate,
          dueDate,
          items,
          subtotal,
          taxTotal,
          discount: { type: discountType, value: discountValue },
          total,
          notes: `Thank you for your business with ${client.name}.`,
          terms: 'Payment is due within 30 days of invoice date. Late payments may incur a 1.5% monthly fee.',
          paidAmount: 0,
          currency: user.currency,
        };

        if (status === 'paid') {
          invoiceData.paidAt = new Date(issueDate.getTime() + randomBetween(1, 25) * 86400000);
          invoiceData.paidAmount = total;
          invoiceData.paymentMethod = paymentMethods[randomBetween(0, paymentMethods.length - 1)];
        }

        allInvoices.push(invoiceData);
        invoiceNum++;
      }
    }

    const invoices = await Invoice.insertMany(allInvoices);
    console.log(`📄 Created ${invoices.length} invoices for ${user.name}`);

    // Update user's nextInvoiceNumber
    user.nextInvoiceNumber = invoiceNum;
    await user.save();

    // Create payments for paid invoices
    const paidInvoices = invoices.filter((inv: any) => inv.status === 'paid');
    const payments = [];
    for (const inv of paidInvoices) {
      payments.push({
        invoiceId: inv._id,
        userId: user._id,
        amount: inv.total,
        paymentMethod: (inv as any).paymentMethod || 'bank_transfer',
        paymentDate: (inv as any).paidAt || new Date(),
        reference: `PAY-${randomBetween(100000, 999999)}`,
        notes: 'Payment received in full',
      });
    }
    if (payments.length > 0) {
      await Payment.insertMany(payments);
      console.log(`💰 Created ${payments.length} payments for ${user.name}`);
    }
  }

  console.log('✅ Seed completed successfully!');
  await mongoose.disconnect();
}

// Run if executed directly
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  seed().catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
  });
}
