import AR_CONFIG from './ar-config'

const formatPrice = (price) => `${Number(price).toLocaleString('en-US')} ကျပ်`

const stopInteraction = (event) => {
  event.stopPropagation()
}

const createIcon = (path) => `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="${path}"></path>
  </svg>
`

const messengerIcon = createIcon('M12 2C6.477 2 2 6.122 2 11.2c0 2.895 1.43 5.487 3.69 7.19V22l3.355-1.844c.93.258 1.91.396 2.955.396 5.523 0 10-4.122 10-9.2S17.523 2 12 2Zm.995 12.354-2.56-2.73-5.002 2.73 5.506-5.844 2.62 2.73 4.942-2.73-5.506 5.844Z')
const telegramIcon = createIcon('M21.8 4.15 18.7 19.4c-.234 1.078-.853 1.346-1.73.84l-4.78-3.523-2.306 2.22c-.255.255-.468.468-.96.468l.344-4.872 8.87-8.015c.386-.344-.084-.535-.598-.19L6.56 12.34l-4.7-1.47c-1.023-.32-1.042-1.023.213-1.514L20.45 2.57c.853-.32 1.6.19 1.35 1.58Z')

const addRow = (container, label, value) => {
  if (value === undefined || value === null || value === '') {
    return
  }
  const row = document.createElement('div')
  row.className = 'ar-product-info__row'
  row.innerHTML = `<dt>${label}</dt><dd>${value}</dd>`
  container.appendChild(row)
}

export const createProductInfoPanel = () => {
  const panel = document.createElement('section')
  panel.id = 'product-info-panel'
  panel.className = 'ar-product-info'
  panel.hidden = true
  panel.setAttribute('aria-hidden', 'true')
  panel.innerHTML = `
    <div class="ar-product-info__scanline" aria-hidden="true"></div>
    <div class="ar-product-info__header">
      <span class="ar-product-info__eyebrow">ပရိဘောဂ အချက်အလက်</span>
      <button type="button" class="ar-product-info__close" aria-label="ပိတ်မည်">×</button>
    </div>
    <div class="ar-product-info__body">
      <h2 class="ar-product-info__name"></h2>
      <p class="ar-product-info__description"></p>
      <dl class="ar-product-info__details"></dl>
      <div class="ar-product-info__colours" hidden>
        <span class="ar-product-info__label">အရောင်</span>
        <div class="ar-product-info__chips"></div>
      </div>
    </div>
    <div class="ar-product-info__actions">
      <button type="button" class="ar-product-info__cta ar-product-info__cta--messenger">
        ${messengerIcon}<span>Messenger နဲ့ မှာမယ်</span>
      </button>
      <button type="button" class="ar-product-info__cta ar-product-info__cta--telegram">
        ${telegramIcon}<span>Telegram နဲ့ မှာမယ်</span>
      </button>
    </div>
  `

  const closeButton = panel.querySelector('.ar-product-info__close')
  const name = panel.querySelector('.ar-product-info__name')
  const description = panel.querySelector('.ar-product-info__description')
  const details = panel.querySelector('.ar-product-info__details')
  const colours = panel.querySelector('.ar-product-info__colours')
  const chips = panel.querySelector('.ar-product-info__chips')
  const messengerButton = panel.querySelector('.ar-product-info__cta--messenger')
  const telegramButton = panel.querySelector('.ar-product-info__cta--telegram')
  let current = null
  let closeTimer = null

  const close = () => {
    panel.classList.remove('is-open')
    panel.setAttribute('aria-hidden', 'true')
    closeTimer = window.setTimeout(() => {
      panel.hidden = true
    }, 220)
  }

  const open = ({ productId, metadata, screenPosition, anchor }) => {
    if (!metadata || !productId) {
      return
    }
    window.clearTimeout(closeTimer)
    current = { productId, metadata, anchor }
    name.textContent = metadata.nameMM || metadata.nameEN || ''
    description.textContent = metadata.descriptionMM || ''
    description.hidden = !metadata.descriptionMM
    details.innerHTML = ''
    addRow(details, 'ဈေးနှုန်း', metadata.priceMMK === undefined ? null : formatPrice(metadata.priceMMK))
    if (metadata.dimensionsCm) {
      const { width, depth, height } = metadata.dimensionsCm
      const dimensions = [width, depth, height].every((value) => value !== undefined && value !== null)
        ? `${width} × ${depth} × ${height} cm`
        : null
      addRow(details, 'အရွယ်အစား', dimensions)
    }
    addRow(details, 'ပစ္စည်း', metadata.material)
    chips.innerHTML = ''
    const colourValues = Array.isArray(metadata.colours) ? metadata.colours.filter(Boolean) : []
    colours.hidden = colourValues.length === 0
    colourValues.forEach((colour) => {
      const chip = document.createElement('span')
      chip.className = 'ar-product-info__chip'
      chip.textContent = colour
      chips.appendChild(chip)
    })

    const orderName = metadata.nameMM || metadata.nameEN || productId
    const orderMessage = `မင်္ဂလာပါ၊ ${orderName} (ID: ${productId}) ကို မှာယူချင်ပါတယ်။`
    messengerButton.onclick = (event) => {
      event.stopPropagation()
      const url = `https://m.me/${AR_CONFIG.pageUsername}?ref=product_${productId}`
      window.dispatchEvent(new CustomEvent('ar:cta-click', {
        detail: { channel: 'messenger', productId, metadata, orderMessage, url },
      }))
      window.open(url, '_blank', 'noopener')
    }
    telegramButton.onclick = (event) => {
      event.stopPropagation()
      const url = `https://t.me/${AR_CONFIG.telegramUsername}?text=${encodeURIComponent(orderMessage)}`
      window.dispatchEvent(new CustomEvent('ar:cta-click', {
        detail: { channel: 'telegram', productId, metadata, orderMessage, url },
      }))
      window.open(url, '_blank', 'noopener')
    }

    panel.hidden = false
    panel.setAttribute('aria-hidden', 'false')
    panel.classList.add('is-open')
    updatePosition(screenPosition, true)
  }

  const updatePosition = (screenPosition, visible) => {
    if (!screenPosition || !visible || panel.hidden) {
      panel.classList.toggle('is-anchor-hidden', !visible)
      return
    }
    panel.classList.remove('is-anchor-hidden')
    const margin = 12
    const panelWidth = panel.offsetWidth || 320
    const panelHeight = panel.offsetHeight || 300
    const x = Math.min(
      Math.max(screenPosition.x - panelWidth / 2, margin),
      window.innerWidth - panelWidth - margin,
    )
    const y = Math.min(
      Math.max(screenPosition.y - panelHeight - 18, margin),
      window.innerHeight - panelHeight - margin,
    )
    panel.style.left = `${x}px`
    panel.style.top = `${y}px`
  }

  closeButton.addEventListener('click', close)
  ;['click', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup'].forEach((eventName) => {
    panel.addEventListener(eventName, stopInteraction, { passive: eventName !== 'touchmove' })
  })
  document.body.appendChild(panel)

  return {
    open,
    close,
    updatePosition,
    getAnchor: () => current?.anchor,
    isOpen: () => !panel.hidden && panel.classList.contains('is-open'),
  }
}

export default createProductInfoPanel
