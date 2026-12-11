/**
 * Owner: Reem
 * Scope: POS New Order & Order History (Phase 1 - Core Screen)
 *
 * Expected files:
 * - pages/        NewOrderPage.tsx, OrderHistoryPage.tsx
 * - components/   ProductGrid.tsx, CartSummary.tsx, PaymentMethodSelector.tsx, VoidOrderModal.tsx
 * - api/          ordersApi.ts
 * - types/        order.types.ts
 *
 * Requirements & Rules:
 * - Mobile-first UI with large tap buttons (employees use their own Android phones).
 * - Show both English and Amharic product names using i18n.
 * - Payment methods: CASH, TELEBIRR, BANK (NO credit sales, NO receipts).
 * - Double-tap / bad-internet protection: generate a client UUID per order attempt so
 *   repeated taps never create duplicate orders.
 * - Order confirmation shows the order number on screen (no printed/digital receipt).
 * - Only OWNER can void an order (must require reason and log in AuditLog).
 * - Start with mock product data until Imran pushes auth + products API.
 */

export {}
