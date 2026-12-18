export const WHATSAPP_STORE_LINK = 'https://wa.me/message/WXU5NCOSMGVRE1';
export const WHATSAPP_PHONE = '918089406346';

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildOrderWhatsAppMessage(order) {
  if (!order) return 'Hello Millennium Coffee! I would like to inquire about my order.';

  const dateStr = (() => {
    try {
      return new Date(order.createdAt || Date.now()).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  })();

  const itemLines = (order.items || [])
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (${item.weight} • ${item.grind}) × ${item.qty} — ${formatInr(
          (item.price || 0) * (item.qty || 1)
        )}`
    )
    .join('\n');

  const addressParts = [order.address, order.city, order.pincode].filter(Boolean).join(', ');

  return [
    '☕ *COFFEE BEANS — BY MILLENNIUM*',
    '✅ *ORDER CONFIRMED (PAYMENT VERIFIED)*',
    '',
    `*Order ID:* ${order.orderId}`,
    `*Date:* ${dateStr}`,
    '',
    '*👤 Customer Details*',
    `• Name: ${order.customerName || 'Customer'}`,
    `• Phone: ${order.phone || '-'}`,
    `• Email: ${order.email || '-'}`,
    `• Address: ${addressParts || '-'}`,
    '',
    '*📦 Purchased Products*',
    itemLines || '• Coffee Order',
    '',
    '*💳 Payment Summary*',
    `• Subtotal: ${formatInr(order.subtotal)}`,
    `• Shipping / Courier: ${order.shipping ? formatInr(order.shipping) : 'FREE'}`,
    `• *Grand Total Paid: ${formatInr(order.total)}*`,
    `• Payment Method: Razorpay Online${order.paymentChannel ? ` (${order.paymentChannel})` : ''}`,
    `• Payment Status: ${order.paymentStatus || 'Paid via Razorpay'}`,
    ...(order.paymentId ? [`• Razorpay Payment ID: ${order.paymentId}`] : []),
    '',
    `📄 Invoice PDF saved: Millennium_Invoice_${order.orderId}.pdf`,
    'Thank you for ordering from Millennium Store, Munnar!',
  ].join('\n');
}

export function buildOrderWhatsAppUrl(order) {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}
