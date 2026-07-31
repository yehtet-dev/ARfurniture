import AR_CONFIG from './ar-config'

export const normalizeTelegramUsername = (username = AR_CONFIG.telegramUsername) => String(username || '')
  .trim()
  .replace(/^@+/, '')

export const buildMessengerUrl = ({ productId } = {}) => {
  const ref = productId ? `product_${productId}` : 'support'
  return `https://m.me/${AR_CONFIG.pageUsername}?ref=${encodeURIComponent(ref)}`
}

export const buildTelegramUrl = ({ text } = {}) => {
  const username = normalizeTelegramUsername()
  const query = text ? `?text=${encodeURIComponent(text)}` : ''
  return `https://t.me/${username}${query}`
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
