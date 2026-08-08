import { buildMessengerUrl, buildTelegramUrl, copyOrderMessage } from './contact-links'
import { buildOrderMessage } from './order-message'
import { messengerIcon, telegramIcon } from './brand-icons'

const formatPrice = (price) => `${Number(price).toLocaleString('en-US')} ကျပ်`

const stopInteraction = (event) => {
  event.stopPropagation()
}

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

    const orderMessage = buildOrderMessage({ productId, metadata })
    messengerButton.onclick = (event) => {
      event.stopPropagation()
      copyOrderMessage(orderMessage)
      const url = buildMessengerUrl({ productId })
      window.dispatchEvent(new CustomEvent('ar:cta-click', {
        detail: { channel: 'messenger', productId, metadata, orderMessage, url },
      }))
      window.open(url, '_blank', 'noopener')
    }
    telegramButton.onclick = (event) => {
      event.stopPropagation()
      copyOrderMessage(orderMessage)
      const url = buildTelegramUrl({ productId })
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
