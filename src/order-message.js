export const buildOrderMessage = ({
  productId,
  metadata,
  includePhoto = false,
  photoUrl = '',
  captureLabel = 'ဓာတ်ပုံ',
} = {}) => {
  const name = metadata?.nameMM || metadata?.nameEN
  const base = productId && name
    ? `မင်္ဂလာပါ၊ ${name} (ID: ${productId}) ကို မှာယူချင်ပါတယ်။`
    : 'မင်္ဂလာပါ၊ AR နဲ့ ကြည့်ထားတဲ့ ပရိဘောဂကို မှာယူချင်ပါတယ်။'

  if (!includePhoto) {
    return base
  }

  const photoPart = photoUrl
    ? ` ဒီ AR ${captureLabel}အတိုင်း ဆက်လက်ကူညီပေးပါရှင်။ ${photoUrl}`
    : ` ဒီ AR ${captureLabel}အတိုင်း ဆက်လက်ကူညီပေးပါရှင်။`
  return `${base}${photoPart}`
}
