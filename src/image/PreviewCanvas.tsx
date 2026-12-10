import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { useStudioStore } from '../store/studioStore'

export interface PreviewHandle { canvas: HTMLCanvasElement | null }

function kelvinRgb(kelvin: number) {
  const k = kelvin / 100
  const red = k <= 66 ? 255 : 329.698727446 * Math.pow(k - 60, -0.1332047592)
  const green = k <= 66 ? 99.4708025861 * Math.log(k) - 161.1195681661 : 288.1221695283 * Math.pow(k - 60, -0.0755148492)
  const blue = k >= 66 ? 255 : k <= 19 ? 0 : 138.5177312231 * Math.log(k - 10) - 305.0447927307
  return [Math.max(0, Math.min(255, red)), Math.max(0, Math.min(255, green)), Math.max(0, Math.min(255, blue))]
}

export const PreviewCanvas = forwardRef<PreviewHandle>(function PreviewCanvas(_, forwardedRef) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const state = useStudioStore()
  useImperativeHandle(forwardedRef, () => ({ canvas: canvasRef.current }))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const width = 640
    const height = 430
    canvas.width = width
    canvas.height = height

    const image = new Image()
    image.crossOrigin = 'anonymous'

    const renderFallback = () => {
      ctx.fillStyle = state.backdropColor
      ctx.fillRect(0, 0, width, height)

      if (state.backdropTexture === 'canvas') {
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        for (let y = 0; y < height; y += 8) ctx.fillRect(0, y, width, 1)
      } else if (state.backdropTexture === 'brick') {
        ctx.strokeStyle = 'rgba(20,20,20,0.18)'
        ctx.lineWidth = 2
        for (let y = 35; y < height; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke() }
        for (let y = 35; y < height; y += 70) for (let x = y % 70; x < width; x += 70) { ctx.beginPath(); ctx.moveTo(x, y - 35); ctx.lineTo(x, y); ctx.stroke() }
      }

      const bg = ctx.createLinearGradient(0, 0, 0, height)
      bg.addColorStop(0, '#9da4a6')
      bg.addColorStop(0.72, '#d7d1c7')
      bg.addColorStop(1, '#77796f')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      if (state.subjectVisible) {
      ctx.fillStyle = '#b6b1a7'
      ctx.beginPath(); ctx.ellipse(320, 180, 74, 88, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#3b342f'
      ctx.beginPath(); ctx.ellipse(320, 168, 82, 98, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#b6b1a7'
      ctx.beginPath(); ctx.ellipse(320, 178, 66, 82, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#4a4038'
      ctx.beginPath(); ctx.moveTo(255, 145); ctx.bezierCurveTo(275, 70, 372, 72, 386, 145); ctx.bezierCurveTo(350, 115, 295, 116, 255, 145); ctx.fill()
      ctx.fillStyle = '#7f827f'
      ctx.beginPath(); ctx.moveTo(220, 430); ctx.quadraticCurveTo(238, 270, 320, 260); ctx.quadraticCurveTo(402, 270, 420, 430); ctx.fill()
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      if (image.complete && image.naturalWidth > 0) {
        const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
        const dw = image.naturalWidth * scale
        const dh = image.naturalHeight * scale
        ctx.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh)
      } else {
        renderFallback()
      }

      let pixels: ImageData
      try {
        pixels = ctx.getImageData(0, 0, width, height)
      } catch {
        return
      }

      const exposureStops = (state.camera.aperture <= 2 ? 0.18 : state.camera.aperture <= 4 ? 0 : -0.12)
        + (125 / state.camera.shutterSpeed > 1 ? 0.12 : -0.08)
        + Math.log2(state.camera.iso / 200) * 0.18
      const exposure = Math.pow(2, exposureStops)
      const subjectCx = (state.subjectX / 820) * width
      const subjectCy = (state.subjectY / 520) * height
      const subjectRx = state.subjectKind === 'portrait' ? 118 : 150
      const subjectRy = state.subjectKind === 'portrait' ? 155 : 105

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const index = (y * width + x) * 4
          let red = pixels.data[index] * exposure
          let green = pixels.data[index + 1] * exposure
          let blue = pixels.data[index + 2] * exposure

          const normalizedX = (x - subjectCx) / subjectRx
          const normalizedY = (y - subjectCy) / subjectRy
          const subjectMask = Math.max(0, 1 - (normalizedX * normalizedX + normalizedY * normalizedY))

          if (subjectMask > 0) {
            state.lights.forEach((light) => {
              if (!light.enabled) return

              const lx = (light.x / 820) * width
              const ly = (light.y / 520) * height
              const sourceX = lx - subjectCx
              const sourceY = ly - subjectCy
              const sourceLength = Math.max(1, Math.hypot(sourceX, sourceY))
              const directionX = sourceX / sourceLength
              const directionY = sourceY / sourceLength
              const surfaceSide = normalizedX * directionX + normalizedY * directionY
              const distanceFactor = Math.pow(2.5 / Math.max(0.8, light.distance), 2)
              const sizeSoftness = 0.55 + (light.size / 100) * 0.45
              const highlight = Math.max(0, surfaceSide) * (light.intensity / 100) * distanceFactor * sizeSoftness * subjectMask
              const shadow = Math.max(0, -surfaceSide) * (light.intensity / 100) * distanceFactor * 0.08 * subjectMask

              const [kelvinR, kelvinG, kelvinB] = kelvinRgb(light.kelvin)
              red += (kelvinR - 235) * highlight * 0.22
              green += (kelvinG - 235) * highlight * 0.22
              blue += (kelvinB - 235) * highlight * 0.22
              red *= 1 - shadow
              green *= 1 - shadow
              blue *= 1 - shadow
            })
          }

          pixels.data[index] = Math.max(0, Math.min(255, red))
          pixels.data[index + 1] = Math.max(0, Math.min(255, green))
          pixels.data[index + 2] = Math.max(0, Math.min(255, blue))
        }
      }

      ctx.putImageData(pixels, 0, 0)

      ctx.globalCompositeOperation = 'source-over'
      const centerX = width / 2 + ((state.cameraX - 405) / 820) * width * 0.18
      const centerY = height / 2 + ((state.cameraY - 470) / 520) * height * 0.12
      const vignette = ctx.createRadialGradient(centerX, centerY, 120, centerX, centerY, 390)
      vignette.addColorStop(0.55, 'rgba(0,0,0,0)')
      vignette.addColorStop(1, 'rgba(0,0,0,0.34)')
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, width, height)

      const dof = Math.max(0, (4 - state.camera.aperture) * 0.8)
      ctx.globalCompositeOperation = 'multiply'
      ctx.fillStyle = `rgba(196,202,205,${dof * 0.018})`
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
    }

    let frame = 0
    const scheduleRender = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(render)
    }

    image.onload = scheduleRender
    image.onerror = () => scheduleRender()
    if (state.subjectImage) {
      image.src = state.subjectImage
    } else {
      scheduleRender()
    }
    if (image.complete && image.naturalWidth > 0) scheduleRender()

    return () => cancelAnimationFrame(frame)
  }, [state.subjectImage, state.lights, state.camera, state.subjectX, state.subjectY, state.cameraX, state.cameraY, state.backdropColor, state.backdropTexture, state.subjectVisible, state.subjectKind])

  return <canvas ref={canvasRef} className="preview-canvas" aria-label="Photographic lighting preview" />
})
