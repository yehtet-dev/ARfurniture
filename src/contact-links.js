import AR_CONFIG from './ar-config'

export const normalizeTelegramUsername = (username = AR_CONFIG.telegramUsername) => String(username || '')
  .trim()
  .replace(/^@+/, '')

export const buildMessengerUrl = ({ productId } = {}) => {
  const ref = productId ? `product_${productId}` : 'support'
  return `https://m.me/${AR_CONFIG.pageUsername}?ref=${encodeURIComponent(ref)}`
}

export const buildTelegramUrl = ({ productId } = {}) => {
  const username = normalizeTelegramUsername()
  const payload = productId ? `product_${productId}` : 'support'
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(payload)) {
    throw new Error('Invalid Telegram start payload')
  }
  return `https://t.me/${username}?start=${encodeURIComponent(payload)}`
}

export const copyOrderMessage = async (text, navigatorObject = navigator) => {
  if (!text) {
    return false
  }
  try {
    await navigatorObject?.clipboard?.writeText(text)
    return true
  } catch {
    return false
  }
}
