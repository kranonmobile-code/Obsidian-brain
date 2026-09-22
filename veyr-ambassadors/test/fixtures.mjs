// Belgian order, prices include 21 % VAT. Two lines: one with a known cost, one without.
export const ORDER = {
  id: 5001,
  name: '#1001',
  created_at: '2026-09-20T10:00:00Z',
  email: 'klant@example.com',
  taxes_included: true,
  discount_codes: [{ code: 'sarah10', amount: '7.00', type: 'percentage' }],
  line_items: [
    { id: 1, variant_id: 111, title: 'Curb Chain', quantity: 2, price: '24.99', discount_allocations: [{ amount: '5.00' }], tax_lines: [{ price: '7.81', rate: 0.21 }] },
    { id: 2, variant_id: 222, title: 'Ring', quantity: 1, price: '19.99', discount_allocations: [{ amount: '2.00' }], tax_lines: [{ price: '3.12', rate: 0.21 }] },
    { id: 3, variant_id: 333, title: 'Gift card', quantity: 1, price: '50.00', gift_card: true, tax_lines: [] },
  ],
};

