const PUBLIC_FN_URL = 'https://6asmxwpx--public-data.functions.blink.new'

export async function sendTelegramOrder(orderData: {
  productName: string
  quantity: number
  size: string
  color: string
  fullName: string
  phone: string
  state: string
  city: string
  message: string
  discountCode: string
  finalPrice: number
  rating: number
}) {
  try {
    const text =
      `🛒 <b>طلب جديد!</b>\n` +
      `📦 المنتج: ${orderData.productName}\n` +
      `🔢 الكمية: ${orderData.quantity}\n` +
      `📏 المقاس: ${orderData.size || '-'}\n` +
      `🎨 اللون: ${orderData.color || '-'}\n` +
      `👤 الاسم: ${orderData.fullName}\n` +
      `📞 الهاتف: ${orderData.phone}\n` +
      `🏛️ الولاية: ${orderData.state}\n` +
      `🏙️ المدينة: ${orderData.city}\n` +
      `💬 رسالة: ${orderData.message || '-'}\n` +
      `🏷️ كود الخصم: ${orderData.discountCode || '-'}\n` +
      `💰 السعر النهائي: ${orderData.finalPrice} دج\n` +
      `⭐ التقييم: ${orderData.rating}/5\n` +
      `🕐 ${new Date().toLocaleString('ar-DZ')}`

    await fetch(`${PUBLIC_FN_URL}?action=telegram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
  } catch (e) {
    console.warn('Telegram send failed', e)
  }
}
