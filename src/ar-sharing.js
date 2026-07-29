import AR_CONFIG from './ar-config'
import { buildOrderMessage } from './order-message'

const fallbackMessage = 'ဓာတ်ပုံကို ကိုယ်တိုင်ပူးတွဲပေးပို့ပါရှင်။'
let sessionId = null

const getSessionId = () => {
  if (!sessionId) {
    sessionId = globalThis.crypto?.randomUUID?.().replaceAll('-', '').slice(0, 12)
      || Math.random().toString(36).slice(2, 14)
  }
  return sessionId
}

const productDetails = ({ productId, metadata } = {}) => ({
  productId: productId || undefined,
  metadata,
})

const copyToClipboard = async (text, navigatorObject = navigator) => {
  try {
    await navigatorObject?.clipboard?.writeText(text)
    return true
  } catch {
    return false
  }
}

export const canShareFile = (file, navigatorObject = navigator) => {
  if (!file || typeof navigatorObject?.share !== 'function') {
    return false
  }
  if (typeof navigatorObject.canShare !== 'function') {
    return false
  }
  try {
    return navigatorObject.canShare({ files: [file] })
  } catch {
    return false
  }
}

const toShareFile = (blob) => {
  if (!blob || typeof File === 'undefined' || blob instanceof File) {
    return blob
  }
  const extension = blob.type?.startsWith('video/') ? 'webm' : 'jpg'
  return new File([blob], `wal-one-ar-capture.${extension}`, { type: blob.type })
}

export const sendArLead = (event, details = {}) => {
  if (!AR_CONFIG.leadWebhookUrl || AR_CONFIG.leadWebhookUrl.includes('YOUR_')) {
    return
  }
  const product = productDetails(details)
  const payload = {
    event,
    sessionId: getSessionId(),
    device: 'mobile',
    timestamp: new Date().toISOString(),
  }
  if (product.productId) {
    payload.productId = product.productId
  }
  try {
    fetch(AR_CONFIG.leadWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Lead logging must never affect capture or sharing.
  }
}

const uploadPhoto = async (file, onProgress) => {
  if (!AR_CONFIG.cloudName || AR_CONFIG.cloudName.includes('YOUR_')
    || !AR_CONFIG.uploadPreset || AR_CONFIG.uploadPreset.includes('YOUR_')) {
    return null
  }
  onProgress?.('ဓာတ်ပုံကို လုံခြုံစွာ တင်နေပါသည်…')
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', AR_CONFIG.uploadPreset)
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(AR_CONFIG.cloudName)}/image/upload`,
    { method: 'POST', body },
  )
  if (!response.ok) {
    throw new Error(`Cloudinary upload failed: ${response.status}`)
  }
  const result = await response.json()
  return result.secure_url || null
}

const buildDestinationUrl = ({ channel, productId, text }) => {
  if (channel === 'messenger') {
    // Messenger referral carries the Product_ID; its ref URL cannot also prefill free text.
    const ref = productId ? `product_${productId}` : 'support'
    return `https://m.me/${AR_CONFIG.pageUsername}?ref=${ref}`
  }
  return `https://t.me/${AR_CONFIG.telegramUsername}?text=${encodeURIComponent(text)}`
}

const openDestination = (url) => {
  // Navigation preserves the original tap flow; async upload can make popups
  // opened with window.open unreliable on mobile Safari.
  window.location.assign(url)
  return url
}

export const shareCapture = async ({
  file,
  channel,
  productId,
  metadata,
  onProgress,
  navigatorObject = navigator,
  open = openDestination,
} = {}) => {
  const captureLabel = file?.type?.startsWith('video/') ? 'ဗီဒီယို' : 'ဓာတ်ပုံ'
  const baseText = buildOrderMessage({ productId, metadata, includePhoto: true, captureLabel })
  sendArLead('ar_share', { productId, metadata })
  if (channel === 'messenger') {
    sendArLead('cta_messenger', { productId, metadata })
  }

  const shareFile = toShareFile(file)
  if (canShareFile(shareFile, navigatorObject)) {
    try {
      await navigatorObject.share({ files: [shareFile], text: baseText })
      return { method: 'native', status: 'shared' }
    } catch (error) {
      if (error?.name === 'AbortError') {
        return { method: 'native', status: 'cancelled' }
      }
    }
  }

  let photoUrl = ''
  if (file?.type?.startsWith('image/')) {
    try {
      photoUrl = await uploadPhoto(file, onProgress) || ''
    } catch {
      onProgress?.(`ဓာတ်ပုံတင်၍ မရပါ။ ${fallbackMessage}`)
    }
  }

  const text = buildOrderMessage({
    productId,
    metadata,
    includePhoto: true,
    photoUrl,
    captureLabel,
  })
  const destinationText = photoUrl ? text : `${text} ${fallbackMessage}`
  // The m.me referral link carries the Product_ID but cannot prefill text, so the
  // order message (and any uploaded photo link) goes to the clipboard to paste.
  const copied = channel === 'messenger'
    ? await copyToClipboard(destinationText, navigatorObject)
    : false
  const url = buildDestinationUrl({ channel, productId, text: destinationText })
  open(url)
  return {
    method: 'link',
    status: photoUrl ? 'uploaded' : 'manual-attachment',
    url,
    photoUrl,
    copied,
  }
}

export const downloadCapture = (file, filename = 'wal-one-ar-capture') => {
  if (!file) {
    return
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

if (typeof window !== 'undefined') {
  window.addEventListener('ar:capture-ready', ({ detail }) => {
    if (detail?.type === 'photo') {
      sendArLead('ar_photo', detail.product)
    }
  })

  window.addEventListener('ar:cta-click', ({ detail }) => {
    if (detail?.channel === 'messenger') {
      sendArLead('cta_messenger', detail)
    }
  })
}
