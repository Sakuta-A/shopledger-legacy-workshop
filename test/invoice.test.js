const assert = require('node:assert/strict');
const test = require('node:test');
const invoice = require('../lib/invoice');

function line(hsn, price, qty = 1) {
  return { name: 'Test product', sku: 'TEST', hsn, price, qty };
}

test('renders an invoice without a reconciliation warning when the ledger matches', () => {
  const order = { id: 1, items: [line('0902', 100)], total: 118 };
  const html = invoice.render(order);

  assert.match(html, /INV-1/);
  assert.match(html, /₹118\.00/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

test('uses the 5% and 12% HSN slabs on an invoice without a coupon', () => {
  const result = invoice.computeInvoiceFigures({
    items: [line('1006', 1000), line('0405', 100)]
  });

  assert.equal(result.tax, 62);
  assert.equal(result.total, 1162);
  assert.deepEqual(result.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 50], [12, 12]]);
});

test('caps SAVE10 at ₹150 and apportions it across different GST slabs', () => {
  const result = invoice.computeInvoiceFigures({
    items: [line('0902', 1120), line('1006', 1120)],
    coupon: 'SAVE10'
  });

  assert.equal(result.discount, 150);
  assert.equal(result.tax, 240.35);
  assert.deepEqual(result.rows.map(row => row.lineTax), [188.1, 52.25]);
  assert.equal(result.total, 2330.35);
});

test('prints the billed total and GST on the discounted amount for a SAVE10 order', () => {
  const order = {
    id: 1002,
    items: [line('1006', 1020)],
    coupon: 'SAVE10',
    total: 963.9
  };
  const result = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    [result.discount, result.tax, result.cgst, result.sgst, result.total],
    [102, 45.9, 22.95, 22.95, 963.9]
  );
  const html = invoice.render(order);
  assert.match(html, /<td class="r">5%<\/td><td class="r">₹45\.90<\/td>/);
  assert.match(html, /₹963\.90/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
