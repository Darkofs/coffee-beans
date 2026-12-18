/*
  Generates a print-ready A4 Kraft-Paper Coffee Invoice PDF matching
  Millennium Store's signature invoice aesthetic with company logo,
  roasted coffee bean border, customer details, itemized products,
  and Razorpay payment confirmation.
*/

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function formatDateDots(iso) {
  try {
    const d = new Date(iso || Date.now());
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  } catch {
    return '';
  }
}

function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function computeTotalWeightLabel(items = []) {
  let totalGrams = 0;
  for (const item of items) {
    const label = String(item.weight || '').toLowerCase();
    const qty = Number(item.qty || 1);
    if (label.includes('kg')) {
      const val = parseFloat(label) || 1;
      totalGrams += val * 1000 * qty;
    } else {
      const val = parseFloat(label) || 250;
      totalGrams += val * qty;
    }
  }
  if (totalGrams >= 1000) {
    const kg = totalGrams / 1000;
    return `${Number.isInteger(kg) ? kg : kg.toFixed(2)}kg`;
  }
  return `${Math.round(totalGrams)}g`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoffeeBeanSketch(ctx, cx, cy, rx, ry, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = 'rgba(72, 42, 22, 0.36)';
  ctx.fillStyle = 'rgba(138, 92, 54, 0.14)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -ry + 6);
  ctx.bezierCurveTo(-rx * 0.25, -ry * 0.25, rx * 0.25, ry * 0.25, 0, ry - 6);
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawSpacedCenteredText(ctx, text, centerX, y, spacing) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, chars.length - 1);
  let x = centerX - totalWidth / 2;
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + spacing;
  }
}

export async function downloadOrderInvoicePdf(order) {
  if (!order) return;

  const [{ jsPDF }, logoImg, beansImg] = await Promise.all([
    import('jspdf'),
    loadImage('/images/logo.webp'),
    loadImage('/images/hero-beans.webp'),
  ]);

  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Warm Kraft Paper Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#D2B79B');
  bgGrad.addColorStop(0.5, '#C7A786');
  bgGrad.addColorStop(1, '#BD9B79');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle kraft paper fiber & speckle texture
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    const sz = 0.8 + rand() * 1.8;
    ctx.fillStyle =
      rand() > 0.5 ? `rgba(74, 44, 22, ${0.02 + rand() * 0.055})` : `rgba(255, 244, 228, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(x, y, sz, sz);
  }

  // 2. Roasted Coffee Beans Right-Edge Border Strip (matching reference PDF)
  const beanStripX = 995;
  const beanStripW = W - beanStripX;
  if (beansImg) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(beanStripX + 20, 0);
    for (let y = 0; y <= H; y += 64) {
      const wave = Math.sin(y * 0.015) * 14;
      ctx.lineTo(beanStripX + 14 + wave, y);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(W, 0);
    ctx.closePath();
    ctx.clip();

    // Tile / stretch hero roasted beans cleanly down the strip
    const tileH = 590;
    for (let y = 0; y < H; y += tileH) {
      ctx.drawImage(beansImg, beansImg.width * 0.15, 0, beansImg.width * 0.55, beansImg.height, beanStripX - 18, y, beanStripW + 40, tileH + 10);
    }
    // Warm roast tint & edge depth shadow
    const edgeShade = ctx.createLinearGradient(beanStripX, 0, beanStripX + 55, 0);
    edgeShade.addColorStop(0, 'rgba(32, 16, 8, 0.55)');
    edgeShade.addColorStop(1, 'rgba(32, 16, 8, 0)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(beanStripX, 0, 55, H);
    ctx.restore();
  }

  // 3. Subtle Coffee Bean Sketches at Top Corners
  drawCoffeeBeanSketch(ctx, 94, 130, 34, 52, -0.05);
  drawCoffeeBeanSketch(ctx, 146, 178, 30, 46, 0.95);
  drawCoffeeBeanSketch(ctx, 938, 126, 34, 52, 0.06);
  drawCoffeeBeanSketch(ctx, 882, 176, 30, 46, -0.95);

  const contentLeft = 82;
  const contentRight = 968;
  const contentW = contentRight - contentLeft;
  const contentCenter = (contentLeft + contentRight) / 2;

  // 4. Top "I N V O I C E" Header + Date & Order ID
  ctx.fillStyle = '#24120A';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = '700 44px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  drawSpacedCenteredText(ctx, 'INVOICE', contentCenter, 122, 14);

  ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#2A160D';
  ctx.textAlign = 'left';
  ctx.fillText(`INV DATE: ${formatDateDots(order.createdAt)}`, contentLeft, 206);
  ctx.textAlign = 'right';
  ctx.fillText(`ORDER ID: ${order.orderId || 'CBM-ORDER'}`, contentRight, 206);

  // 5. Rounded Logo Card with Coffee Beans Millennium Logo
  const logoCardW = 196;
  const logoCardH = 114;
  const logoCardX = contentCenter - logoCardW / 2;
  const logoCardY = 236;
  ctx.save();
  ctx.shadowColor = 'rgba(36, 18, 10, 0.22)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  drawRoundedRect(ctx, logoCardX, logoCardY, logoCardW, logoCardH, 20);
  ctx.fillStyle = '#FCF9F2';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#3B2214';
  ctx.stroke();
  ctx.restore();

  if (logoImg) {
    const pad = 12;
    const maxW = logoCardW - pad * 2;
    const maxH = logoCardH - pad * 2;
    const ratio = Math.min(maxW / logoImg.width, maxH / logoImg.height);
    const dw = logoImg.width * ratio;
    const dh = logoImg.height * ratio;
    ctx.drawImage(
      logoImg,
      logoCardX + (logoCardW - dw) / 2,
      logoCardY + (logoCardH - dh) / 2,
      dw,
      dh
    );
  }

  // 6. Company Name, Tagline & Address
  ctx.fillStyle = '#1E0F08';
  ctx.textAlign = 'left';
  ctx.font = '700 48px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  drawSpacedCenteredText(ctx, 'MILLENNIUM STORE', contentCenter, 412, 10);

  ctx.font = '700 18px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#3A2114';
  drawSpacedCenteredText(ctx, 'COFFEE BEANS BY MILLENNIUM  •  BOLD. EARTHY. UNAPOLOGETICALLY STRONG.', contentCenter, 446, 2);

  ctx.textAlign = 'center';
  ctx.font = '500 18px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#2B180E';
  ctx.fillText(
    'Millennium Store, Meencut PO, Munnar 685565, Kerala  •  +91 8089406346',
    contentCenter,
    480
  );
  ctx.fillText(
    'millenniumstore2025@gmail.com  •  www.millenniumcoffee.site',
    contentCenter,
    508
  );

  // 7. Two-Column Rounded Info Box (BILL & SHIP TO | DISPATCH & PAYMENT)
  const boxY = 536;
  const boxH = 176;
  drawRoundedRect(ctx, contentLeft, boxY, contentW, boxH, 16);
  ctx.fillStyle = 'rgba(255, 248, 238, 0.16)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(62, 36, 20, 0.55)';
  ctx.stroke();

  const col1X = contentLeft + 24;
  const col2X = contentLeft + contentW * 0.53;
  const col1MaxW = contentW * 0.48;

  ctx.textAlign = 'left';
  ctx.font = '700 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#4A2C1B';
  ctx.fillText('BILL & SHIP TO', col1X, boxY + 34);
  ctx.fillText('DISPATCH & PAYMENT', col2X, boxY + 34);

  ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#1D0E07';
  ctx.fillText(order.customerName || 'Customer', col1X, boxY + 66);

  ctx.font = '500 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#2A170D';
  const addrStr = [order.address, order.city, order.pincode].filter(Boolean).join(', ');
  const addrLines = wrapText(ctx, addrStr || 'India', col1MaxW).slice(0, 2);
  let addrY = boxY + 94;
  for (const line of addrLines) {
    ctx.fillText(line, col1X, addrY);
    addrY += 24;
  }
  ctx.font = '700 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillText(`WA / Ph: ${order.phone || '-'}`, col1X, Math.min(boxY + 148, addrY + 4));
  if (order.email) {
    ctx.font = '500 15px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(order.email, col1X, boxY + 166);
  }

  // Right column dispatch & payment details
  ctx.font = '700 21px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#1D0E07';
  ctx.fillText('India Post Speed Post', col2X, boxY + 66);

  ctx.font = '500 17px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#2A170D';
  const totalWeight = computeTotalWeightLabel(order.items);
  ctx.fillText(`Weight: ${totalWeight}  |  Paid (Verified)`, col2X, boxY + 94);
  ctx.fillText(
    `Method: Razorpay${order.paymentChannel ? ` (${order.paymentChannel})` : ''}`,
    col2X,
    boxY + 122
  );
  ctx.font = '700 16px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    order.paymentId ? `Pay ID: ${order.paymentId}` : 'POST: Pending Scan',
    col2X,
    boxY + 152
  );

  // 8. Dark Espresso Items Table Header
  const tableY = 744;
  const headerH = 58;
  drawRoundedRect(ctx, contentLeft, tableY, contentW, headerH, 6);
  ctx.fillStyle = '#331B10';
  ctx.fill();

  ctx.fillStyle = '#FDF6EA';
  ctx.font = '700 20px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ITEM', contentLeft + 24, tableY + 37);
  ctx.textAlign = 'center';
  ctx.fillText('WT / QTY', contentLeft + contentW * 0.54, tableY + 37);
  ctx.textAlign = 'right';
  ctx.fillText('PRICE', contentLeft + contentW * 0.77, tableY + 37);
  ctx.fillText('TOTAL', contentRight - 24, tableY + 37);

  // 9. Item Rows
  let rowY = tableY + headerH + 46;
  const orderItems = order.items && order.items.length > 0 ? order.items : [];

  orderItems.forEach((item, index) => {
    const itemName = String(item.name || 'Millennium Coffee').toUpperCase();
    const itemSub = `${item.grind || 'Pure Coffee'}  •  ID: MS-${String(index + 1).padStart(3, '0')}`;
    const wtQty = `${item.weight || '250g'} × ${item.qty || 1}`;
    const unitPrice = formatMoney(item.price || 0);
    const lineTotal = formatMoney((item.price || 0) * (item.qty || 1));

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1D0E07';
    ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(itemName, contentLeft + 24, rowY);

    ctx.fillStyle = '#533522';
    ctx.font = '500 16px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(itemSub, contentLeft + 24, rowY + 25);

    ctx.fillStyle = '#24130B';
    ctx.font = '600 21px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wtQty, contentLeft + contentW * 0.54, rowY + 8);

    ctx.textAlign = 'right';
    ctx.fillText(unitPrice, contentLeft + contentW * 0.77, rowY + 8);

    ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(lineTotal, contentRight - 24, rowY + 8);

    rowY += 76;
    if (index < orderItems.length - 1) {
      ctx.strokeStyle = 'rgba(51, 27, 16, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(contentLeft + 16, rowY - 36);
      ctx.lineTo(contentRight - 16, rowY - 36);
      ctx.stroke();
    }
  });

  // 10. Thick Dark Espresso Divider Bar
  const dividerY = Math.max(rowY + 10, tableY + 185);
  drawRoundedRect(ctx, contentLeft, dividerY, contentW, 14, 7);
  ctx.fillStyle = '#331B10';
  ctx.fill();

  // 11. Totals Section
  let sumY = dividerY + 56;
  const drawSummaryRow = (label, value, isGrand = false) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = isGrand ? '#180B05' : '#2C180E';
    ctx.font = isGrand
      ? '700 27px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
      : '500 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(label, contentLeft + 24, sumY);

    ctx.textAlign = 'right';
    ctx.font = isGrand
      ? '700 29px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
      : '600 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(value, contentRight - 24, sumY);
    sumY += isGrand ? 46 : 42;
  };

  drawSummaryRow('SUB TOTAL', formatMoney(order.subtotal ?? order.total));
  drawSummaryRow('SHIPPING / COURIER', formatMoney(order.shipping || 0));
  drawSummaryRow('TAX', formatMoney(0));
  sumY += 6;
  drawSummaryRow('GRAND TOTAL', formatMoney(order.total), true);

  // 12. Bottom Signature & Company Details
  const footerBaseY = 1445;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E0F08';
  ctx.font = '700 26px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillText('S I D H A R T H', contentLeft + 14, footerBaseY);

  ctx.fillStyle = '#3A2114';
  ctx.font = '600 21px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillText('M I L L E N N I U M   S T O R E', contentLeft + 14, footerBaseY + 34);

  ctx.fillStyle = '#2B180E';
  ctx.font = '500 18px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.fillText('Millennium Store, Meencut PO, Munnar 685565, Kerala', contentLeft + 14, footerBaseY + 66);
  ctx.fillText('Ph: +91 8089406346  |  millenniumstore2025@gmail.com', contentLeft + 14, footerBaseY + 94);
  ctx.fillText('www.millenniumcoffee.site', contentLeft + 14, footerBaseY + 122);

  // Subtle coffee cup illustration near bottom-right of footer bar
  ctx.save();
  ctx.strokeStyle = 'rgba(64, 36, 18, 0.34)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(890, 1615, 76, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(890, 1545, 52, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(838, 1545);
  ctx.quadraticCurveTo(844, 1612, 890, 1612);
  ctx.quadraticCurveTo(936, 1612, 942, 1545);
  ctx.stroke();
  ctx.restore();

  // 13. Bottom Dark Espresso Thank You Banner
  const bannerY = 1608;
  const bannerH = 64;
  drawRoundedRect(ctx, contentLeft + 14, bannerY, contentW - 56, bannerH, 6);
  ctx.fillStyle = '#331B10';
  ctx.fill();

  ctx.fillStyle = '#FDF6EA';
  ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  drawSpacedCenteredText(
    ctx,
    'THANK YOU FOR YOUR PURCHASE',
    contentLeft + 14 + (contentW - 56) / 2,
    bannerY + 40,
    5
  );

  // Export crisp A4 PDF via jsPDF
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.save(`Millennium_Invoice_${order.orderId || 'Order'}.pdf`);
}
