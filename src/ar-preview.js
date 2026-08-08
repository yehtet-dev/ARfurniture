import { downloadCapture, shareCapture } from './ar-sharing'
import { messengerIcon, telegramIcon } from './brand-icons'

export const createCapturePreview = () => {
  const modal = document.getElementById('ar-preview-modal')
  const media = document.getElementById('ar-preview-media')
  const status = document.getElementById('ar-preview-status')
  const closeButton = document.getElementById('ar-preview-close')
  const retakeButton = document.getElementById('ar-preview-retake')
  const messengerButton = document.getElementById('ar-preview-messenger')
  const telegramButton = document.getElementById('ar-preview-telegram')
  const saveButton = document.getElementById('ar-preview-save')
  let current = null
  let objectUrl = null

  messengerButton.classList.add('is-messenger')
  telegramButton.classList.add('is-telegram')
  messengerButton.innerHTML = `${messengerIcon}<span>${messengerButton.textContent.trim()}</span>`
  telegramButton.innerHTML = `${telegramIcon}<span>${telegramButton.textContent.trim()}</span>`

  const setStatus = (message, tone = 'info') => {
    status.textContent = message
    status.dataset.tone = tone
    status.hidden = !message
  }

  const close = () => {
    modal.classList.remove('is-open')
    modal.setAttribute('aria-hidden', 'true')
    window.setTimeout(() => {
      modal.hidden = true
      media.replaceChildren()
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
        objectUrl = null
      }
    }, 220)
  }

  const show = ({ type, blob, product }) => {
    if (!blob) {
      return
    }
    current = { type, blob, product: product || {} }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
    }
    objectUrl = URL.createObjectURL(blob)
    media.replaceChildren()
    if (type === 'video') {
      const video = document.createElement('video')
      video.controls = true
      video.playsInline = true
      video.src = objectUrl
      video.setAttribute('aria-label', 'AR ဗီဒီယို အကြိုကြည့်ရှုမှု')
      media.appendChild(video)
      saveButton.hidden = false
    } else {
      const image = document.createElement('img')
      image.src = objectUrl
      image.alt = 'AR ဖြင့် ရိုက်ကူးထားသော ဓာတ်ပုံ'
      media.appendChild(image)
      saveButton.hidden = false
    }
    setStatus('')
    modal.hidden = false
    modal.setAttribute('aria-hidden', 'false')
    requestAnimationFrame(() => modal.classList.add('is-open'))
  }

  const share = async (channel) => {
    if (!current) {
      return
    }
    const { productId, metadata } = current.product
    setStatus('မျှဝေရန် ပြင်ဆင်နေပါသည်…')
    const result = await shareCapture({
      file: current.blob,
      channel,
      productId,
      metadata,
      onProgress: setStatus,
    })
    if (result.status === 'cancelled') {
      setStatus('မျှဝေမှုကို ပယ်ဖျက်လိုက်ပါသည်။')
      return
    }
    if (result.method === 'native') {
      setStatus('မျှဝေပြီးပါပြီ။')
      return
    }
    if (result.copied) {
      const channelName = channel === 'telegram' ? 'Telegram' : 'Messenger'
      setStatus(`အော်ဒါစာကို ကူးယူထားပါသည် — ${channelName} ထဲ paste လုပ်ပေးပါရှင်။`)
      return
    }
    setStatus(
      result.photoUrl
        ? 'ဓာတ်ပုံလင့်ခ်နှင့်အတူ မှာယူရန် စာမျက်နှာကို ဖွင့်ပေးထားပါသည်။'
        : 'ဓာတ်ပုံကို ကိုယ်တိုင်ပူးတွဲပေးပို့ပါရှင်။',
    )
  }

  const save = () => {
    if (!current) {
      return
    }
    downloadCapture(current.blob, current.type === 'video' ? 'wal-one-ar-capture.webm' : 'wal-one-ar-capture.jpg')
    setStatus('ဖိုင်ကို သိမ်းဆည်းရန် စတင်ပါပြီ။')
  }

  closeButton.addEventListener('click', close)
  retakeButton.addEventListener('click', close)
  messengerButton.addEventListener('click', () => share('messenger'))
  telegramButton.addEventListener('click', () => share('telegram'))
  saveButton.addEventListener('click', save)
  ;['click', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup'].forEach((eventName) => {
    modal.addEventListener(eventName, (event) => event.stopPropagation(), { passive: eventName !== 'touchmove' })
  })
  window.addEventListener('ar:capture-ready', ({ detail }) => show(detail))

  return { close, show }
}
