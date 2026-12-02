var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

// These fixtures model order scenarios. Saved order lines can carry HSN
// without a gstRate override, so the fixtures exercise that path.
function calculate(id, items, coupon) {
  var checkout = pricing.computeTotals(items, coupon);
  var order = { id: id, items: items, coupon: coupon, total: checkout.total };
  var figures = invoice.computeInvoiceFigures(order);
  var { rows: invoiceRows, ...summary } = figures;
  return { checkout: checkout, figures: summary, rows: invoiceRows };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses the 5% and 12% HSN slabs', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 200, qty: 2 },
    { id: 2, name: 'Ghee', hsn: '0405', price: 600, qty: 1 }
  ];
  var result = calculate(1001, items, '');

  assert.deepEqual(result.figures, {
    subtotal: 1000, discount: 0, tax: 92, cgst: 46, sgst: 46, total: 1092
  });
  assert.deepEqual(result.rows.map(function (row) {
    return [row.hsn, row.gstPercent, row.lineTax];
  }), [['1006', 5, 20], ['0405', 12, 72]]);
  assert.deepEqual(result.checkout.lines.map(function (line) {
    return [line.gstPercent, line.tax];
  }), [[5, 20], [12, 72]]);
  assert.equal(result.checkout.tax, 92);
  assert.equal(result.checkout.total, 1092);
});

test('CURRENT BEHAVIOUR: #1002 invoice applies SAVE10 before GST', function () {
  var items = [{ id: 3, name: 'Tea', hsn: '0902', price: 500, qty: 2 }];
  var result = calculate(1002, items, 'SAVE10');

  assert.deepEqual(result.figures, {
    subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062
  });
  assert.equal(result.rows[0].lineTax, 162);
  assert.equal(result.checkout.discount, 100);
  assert.equal(result.checkout.tax, 162);
  assert.equal(result.checkout.total, result.figures.total);
});

test('CURRENT BEHAVIOUR: #1004 invoice honors the SAVE10 cap', function () {
  var items = [{ id: 3, name: 'Tea', hsn: '0902', price: 560, qty: 4 }];
  var result = calculate(1004, items, 'SAVE10');

  assert.deepEqual(result.figures, {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2
  });
  assert.equal(result.rows[0].lineTax, 376.2);
  assert.equal(result.checkout.subtotal, 2240);
  assert.equal(result.checkout.discount, 150);
  assert.equal(result.checkout.tax, 376.2);
  assert.equal(result.checkout.total, 2466.2);
});

test('CURRENT BEHAVIOUR: #1008 invoice agrees with checkout for 18% GST without a coupon', function () {
  var items = [
    { id: 3, name: 'Tea', hsn: '0902', price: 250, qty: 2 },
    { id: 4, name: 'Coffee', hsn: '0901', gstRate: 18, price: 200, qty: 1 }
  ];
  var result = calculate(1008, items, '');

  assert.deepEqual(result.figures, {
    subtotal: 700, discount: 0, tax: 126, cgst: 63, sgst: 63, total: 826
  });
  assert.deepEqual(result.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[18, 90], [18, 36]]);
  var checkout = result.checkout;
  assert.deepEqual(result.figures, {
    subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax,
    cgst: checkout.cgst, sgst: checkout.sgst, total: checkout.total
  });
});


test('invoice matches checkout for mixed HSN slabs with capped SAVE10', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 500, qty: 2 },
    { id: 2, name: 'Ghee', hsn: '0405', price: 620, qty: 2 }
  ];
  var result = calculate(1004, items, 'SAVE10');
  var checkout = result.checkout;

  assert.deepEqual(result.figures, {
    subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax,
    cgst: checkout.cgst, sgst: checkout.sgst, total: checkout.total
  });
  assert.equal(result.figures.discount, 150);
  assert.deepEqual(result.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[5, 46.65], [12, 138.84]]);
});
