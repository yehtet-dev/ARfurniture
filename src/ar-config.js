// Replace these sample placeholders before publishing the AR experience.
// Cloudinary uses an unsigned preset: this is public by design. Restrict the
// preset in Cloudinary (formats, max file size, and a dedicated upload folder).
export const YOUR_PAGE_USERNAME = 'YOUR_PAGE_USERNAME'
export const YOUR_TELEGRAM_USERNAME = 'YOUR_TELEGRAM_USERNAME'
export const SHOP_DISPLAY_NAME = 'Wal One Furniture'
export const CLOUDINARY_CLOUD_NAME = 'YOUR_CLOUDINARY_CLOUD_NAME'
export const CLOUDINARY_UPLOAD_PRESET = 'YOUR_CLOUDINARY_UPLOAD_PRESET'
export const AR_LEAD_WEBHOOK_URL = 'YOUR_AR_LEAD_WEBHOOK_URL'

export const AR_CONFIG = {
  pageUsername: YOUR_PAGE_USERNAME,
  telegramUsername: YOUR_TELEGRAM_USERNAME,
  shopDisplayName: SHOP_DISPLAY_NAME,
  cloudName: CLOUDINARY_CLOUD_NAME,
  uploadPreset: CLOUDINARY_UPLOAD_PRESET,
  leadWebhookUrl: AR_LEAD_WEBHOOK_URL,
}

export default AR_CONFIG
