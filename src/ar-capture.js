import AR_CONFIG from './ar-config'

export const captureStore = {
  photo: null,
  video: null,
}

let activeProduct = null

const getFrameContext = (frame) => frame?.ctx || frame

const formatPrice = (price) => `${Number(price).toLocaleString('en-US')} ကျပ်`

export const drawCaptureWatermark = (ctx, metadata, shopName) => {
  if (!ctx?.canvas) {
    return
  }

  const { width, height } = ctx.canvas
  const scale = Math.max(width / 720, 1)
  const padding = Math.round(18 * scale)
  const lineHeight = Math.round(28 * scale)
  const productName = metadata?.nameMM || metadata?.nameEN
  const price = metadata?.priceMMK === undefined ? null : formatPrice(metadata.priceMMK)
  const lines = [shopName, productName, price].filter(Boolean)
  const boxHeight = padding * 2 + lineHeight * lines.length
  const boxWidth = Math.min(width - padding * 2, Math.round(500 * scale))
  const boxTop = height - boxHeight - padding

  ctx.save()
  ctx.font = `600 ${Math.round(21 * scale)}px "Noto Sans Myanmar", "Manrope Variable", sans-serif`
  ctx.textBaseline = 'top'
  ctx.fillStyle = 'rgba(5, 12, 28, 0.76)'
  ctx.strokeStyle = 'rgba(87, 232, 255, 0.74)'
  ctx.lineWidth = Math.max(1, Math.round(scale))
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(padding, boxTop, boxWidth, boxHeight, Math.round(12 * scale))
  } else {
    ctx.rect(padding, boxTop, boxWidth, boxHeight)
  }
  ctx.fill()
  ctx.stroke()

  lines.forEach((line, index) => {
    ctx.fillStyle = index === 0 ? '#57e8ff' : '#ffffff'
    ctx.font = `${index === 0 ? 500 : 600} ${Math.round((index === 0 ? 17 : 21) * scale)}px "Noto Sans Myanmar", "Manrope Variable", sans-serif`
    ctx.fillText(line, padding * 1.7, boxTop + padding + index * lineHeight)
  })
  ctx.restore()
}

export const prepareWatermarkFont = async () => {
  if (!document.fonts) {
    return false
  }
  await document.fonts.ready
  const loadedFaces = await Promise.all([
    document.fonts.load('500 17px "Noto Sans Myanmar"', 'Wal One Furniture'),
    document.fonts.load('600 21px "Noto Sans Myanmar"', 'သစ်သားကုတင် ၈၅၀,၀၀၀ ကျပ်'),
  ])
  return loadedFaces.some((faces) => faces.length > 0)
}

const dataUrlToBlob = (dataUrl) => {
  const [header, data] = dataUrl.split(',')
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  const mime = header.match(/data:(.*?);/)?.[1] || 'image/jpeg'
  return new Blob([bytes], { type: mime })
}

const resultToBlob = async (result, fallbackType) => {
  if (result instanceof Blob) {
    return result
  }
  if (typeof result === 'string') {
    return dataUrlToBlob(result.startsWith('data:')
      ? result
      : `data:image/jpeg;base64,${result}`)
  }
  if (result?.blob instanceof Blob) {
    return result.blob
  }
  if (result?.videoBlob instanceof Blob) {
    return result.videoBlob
  }
  if (result?.dataUrl) {
    return dataUrlToBlob(result.dataUrl)
  }
  if (result instanceof ArrayBuffer) {
    return new Blob([result], { type: fallbackType })
  }
  if (result?.buffer instanceof ArrayBuffer) {
    return new Blob([result.buffer], { type: fallbackType })
  }
  throw new Error('Unsupported capture result')
}

const dispatchCaptureReady = (type, blob) => {
  window.dispatchEvent(new CustomEvent('ar:capture-ready', {
    detail: { type, blob, product: activeProduct },
  }))
}

const setStatus = (element, message, tone = 'info') => {
  if (!element) {
    return
  }
  element.textContent = message
  element.dataset.tone = tone
  element.hidden = !message
}

const getWatermarkMetadata = () => activeProduct?.metadata || null

export const createCaptureControls = () => {
  const photoButton = document.getElementById('capture-photo-btn')
  const videoButton = document.getElementById('capture-video-btn')
  const videoLabel = document.getElementById('capture-video-label')
  const timer = document.getElementById('capture-video-timer')
  const status = document.getElementById('capture-status')
  let isRecording = false
  let recordingStartedAt = 0
  let timerId = null
  let audioEnabled = false

  const updateTimer = () => {
    const elapsed = Math.max(0, Date.now() - recordingStartedAt)
    const seconds = Math.floor(elapsed / 1000)
    timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  }

  const setRecordingState = (recording) => {
    isRecording = recording
    videoButton.classList.toggle('is-recording', recording)
    videoButton.setAttribute('aria-pressed', String(recording))
    videoLabel.textContent = recording ? 'ရပ်မည်' : 'ဗီဒီယို'
    timer.hidden = !recording
    if (recording) {
      recordingStartedAt = Date.now()
      updateTimer()
      timerId = window.setInterval(updateTimer, 1000)
    } else {
      window.clearInterval(timerId)
      timerId = null
    }
  }

  const drawWatermark = (frame) => {
    drawCaptureWatermark(getFrameContext(frame), getWatermarkMetadata(), AR_CONFIG.shopDisplayName)
  }

  const capturePhoto = async () => {
    if (!window.XR8?.CanvasScreenshot?.takeScreenshot) {
      setStatus(status, 'ဓာတ်ပုံရိုက်ကူးမှုကို ဤစက်တွင် မပံ့ပိုးပါ။', 'error')
      return
    }
    photoButton.disabled = true
    setStatus(status, 'ဓာတ်ပုံရိုက်ကူးနေပါသည်…')
    try {
      await prepareWatermarkFont()
      const result = await XR8.CanvasScreenshot.takeScreenshot({
        onProcessFrame: drawWatermark,
      })
      captureStore.photo = await resultToBlob(result, 'image/jpeg')
      dispatchCaptureReady('photo', captureStore.photo)
      setStatus(status, 'ဓာတ်ပုံကို သိမ်းဆည်းပြီးပါပြီ။')
    } catch (error) {
      setStatus(status, 'ဓာတ်ပုံရိုက်ကူး၍ မရသေးပါ။ ထပ်မံကြိုးစားပါ။', 'error')
    } finally {
      photoButton.disabled = false
    }
  }

  const stopVideo = () => {
    if (window.XR8?.MediaRecorder?.stopRecording) {
      XR8.MediaRecorder.stopRecording()
    }
  }

  const recordVideo = async () => {
    if (!window.XR8?.MediaRecorder?.recordVideo || !window.XR8.MediaRecorder.configure) {
      setStatus(status, 'ဗီဒီယိုမှတ်တမ်းတင်မှုကို ဤစက်တွင် မပံ့ပိုးပါ။', 'error')
      return
    }
    await prepareWatermarkFont()
    try {
      // Use the documented per-frame overlay callback; no foreground canvas is
      // supplied, so an empty canvas cannot be composited over the recording.
      XR8.MediaRecorder.configure({
        requestMic: XR8.MediaRecorder.RequestMicOptions?.MANUAL || 'manual',
      })
      try {
        await XR8.MediaRecorder.requestMicrophone()
        audioEnabled = true
      } catch (error) {
        audioEnabled = false
        setStatus(status, 'အသံမပါဘဲ ဗီဒီယိုမှတ်တမ်းတင်နေပါသည်။')
      }
      setRecordingState(true)
      XR8.MediaRecorder.recordVideo({
        onStart: () => {
          setStatus(status, audioEnabled ? 'ဗီဒီယိုမှတ်တမ်းတင်နေပါသည်။' : 'အသံမပါဘဲ ဗီဒီယိုမှတ်တမ်းတင်နေပါသည်။')
        },
        onProcessFrame: drawWatermark,
        onStop: () => {
          setRecordingState(false)
          setStatus(status, 'ဗီဒီယိုကို ပြင်ဆင်နေပါသည်…')
        },
        onError: () => {
          setRecordingState(false)
          setStatus(status, 'ဗီဒီယိုမှတ်တမ်းတင်၍ မရသေးပါ။', 'error')
        },
        onVideoReady: async (result) => {
          try {
            captureStore.video = await resultToBlob(result, 'video/mp4')
            dispatchCaptureReady('video', captureStore.video)
            setStatus(status, 'ဗီဒီယိုကို သိမ်းဆည်းပြီးပါပြီ။')
          } catch (error) {
            setStatus(status, 'ဗီဒီယိုကို သိမ်းဆည်း၍ မရသေးပါ။', 'error')
          }
        },
      })
    } catch (error) {
      setRecordingState(false)
      setStatus(status, 'ဗီဒီယိုမှတ်တမ်းတင်မှုကို ဤစက်တွင် မပံ့ပိုးပါ။', 'error')
    }
  }

  photoButton.addEventListener('click', capturePhoto)
  videoButton.addEventListener('click', () => {
    if (isRecording) {
      stopVideo()
    } else {
      recordVideo()
    }
  })

  window.addEventListener('ar:product-details', ({ detail }) => {
    activeProduct = detail
  })
  // Watermarks use the currently selected model; a detail event refreshes it.
  window.addEventListener('ar:model-selected', ({ detail }) => {
    activeProduct = detail?.metadata ? detail : null
  })

  return { capturePhoto, recordVideo, stopVideo }
}
