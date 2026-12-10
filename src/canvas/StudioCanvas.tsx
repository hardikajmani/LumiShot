import { useEffect, useRef, useState } from 'react'
import { Arrow, Circle, Group, Layer, Line, Rect, Stage, Text } from 'react-konva'
import { useStudioStore } from '../store/studioStore'

export function StudioCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 820, height: 520 })
  const { lights, selectedLightId, selectLight, selectSubject, selectCamera, deleteSelected, updateLight, subjectVisible, cameraVisible, selectedObject, subjectX, subjectY, subjectLocked, setSubjectPosition, cameraX, cameraY, setCameraPosition, focalLength, backdropColor, backdropTexture } = useStudioStore((state) => ({
    ...state,
    focalLength: state.camera.focalLength,
  }))

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth
        if (width > 0) setSize({ width: Math.max(width, 320), height: 520 })
      }
    }
    update()
    const observer = new ResizeObserver(update)
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === 'Delete' || event.key === 'Backspace') && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLSelectElement)) {
        event.preventDefault()
        deleteSelected()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [deleteSelected])

  const scaleX = size.width / 820

  return (
    <div ref={containerRef} className="studio-canvas" onMouseDown={(event) => { if (event.target === event.currentTarget) selectLight(null) }}>
      <Stage width={size.width} height={520}>
        <Layer>
          <Rect width={820 * scaleX} height={520} fill="#171a1f" />
          {backdropTexture !== 'none' && <Rect x={32 * scaleX} y={28} width={756 * scaleX} height={464} fill={backdropColor} opacity={backdropTexture === 'canvas' ? 0.68 : 0.48} />}
          {[100, 200, 300, 400, 500, 600, 700].map((x) => <Line key={`v-${x}`} points={[x * scaleX, 0, x * scaleX, 520]} stroke="#24282f" strokeWidth={1} />)}
          {[100, 200, 300, 400, 500].map((y) => <Line key={`h-${y}`} points={[0, y, 820 * scaleX, y]} stroke="#24282f" strokeWidth={1} />)}
          <Rect x={32 * scaleX} y={28} width={756 * scaleX} height={464} cornerRadius={3} stroke="#39404a" strokeWidth={2} dash={[8, 6]} />
          <Text x={48 * scaleX} y={44} text="STUDIO FLOOR" fill="#69717d" fontSize={11} letterSpacing={1.5} />

          {lights.filter((light) => light.enabled).map((light) => {
            const x = light.x * scaleX
            const y = light.y
            const sx = subjectX * scaleX
            const sy = subjectY
            const angle = Math.atan2(sy - y, sx - x)
            const radians = angle * 180 / Math.PI
            const coverage = 70 + light.beamAngle * 1.2
            return (
              <Group key={light.id}>
                <Arrow points={[x, y, sx, sy]} pointerLength={10} pointerWidth={8} fill="#8da8b9" opacity={0.72} stroke="#8da8b9" strokeWidth={1.5} dash={[5, 5]} />
                <Rect x={(x + sx) / 2 - 27} y={(y + sy) / 2 - 12} width={54} height={24} cornerRadius={4} fill="#11151a" opacity={0.92} />
                <Text x={(x + sx) / 2 - 27} y={(y + sy) / 2 - 5} text={`${light.distance.toFixed(1)} m`} fill="#cbd9e2" fontSize={10} align="center" width={54} />
                <Line points={[x - 20 * scaleX, y - coverage / 2, x + 20 * scaleX, y - coverage / 2]} stroke="#b7c0c9" strokeWidth={18} opacity={0.07} />
                <Group
                  x={x}
                  y={y}
                  draggable={!light.locked}
                  onClick={() => selectLight(light.id)}
                  onTap={() => selectLight(light.id)}
                  onDragMove={(event) => updateLight(light.id, { x: event.target.x() / scaleX, y: event.target.y() })}
                  rotation={radians}
                >
                  <Rect x={-30} y={-18} width={60} height={36} cornerRadius={5} fill={selectedLightId === light.id ? '#e8edf2' : '#c2c9d0'} stroke={selectedLightId === light.id ? '#fff' : '#858d96'} strokeWidth={selectedLightId === light.id ? 2 : 1} />
                  <Rect x={-22} y={-12} width={44} height={24} cornerRadius={3} fill="#f5f7fa" />
                  <Line points={[30, 0, 48, 0]} stroke="#dfe7ef" strokeWidth={3} />
                  <Circle x={48} y={0} radius={4} fill="#f6bd76" />
                </Group>
                <Text x={x - 48} y={y + 26} text={light.name} fill="#d4dae1" fontSize={11} align="center" width={96} />
                <Text x={x - 30} y={y + 40} text={`${light.distance.toFixed(1)} m`} fill="#7d8793" fontSize={9} align="center" width={60} />
              </Group>
            )
          })}

          {subjectVisible && <Group
            x={subjectX * scaleX}
            y={subjectY}
            draggable={!subjectLocked}
            onClick={() => selectSubject()}
            onTap={() => selectSubject()}
            onDragMove={(event) => setSubjectPosition(event.target.x() / scaleX, event.target.y())}
          >
            <Circle radius={34} fill="#30364a" stroke={selectedObject === 'subject' ? '#ffffff' : '#8c98b4'} strokeWidth={selectedObject === 'subject' ? 3 : 2} />
            <Circle y={-17} radius={11} fill="#aeb8d1" />
            <Rect x={-19} y={-2} width={38} height={28} cornerRadius={14} fill="#aeb8d1" />
            <Text y={42} text="SUBJECT" fill="#aeb8d1" fontSize={10} align="center" width={80} x={-40} />
          </Group>}

          {cameraVisible && <Group
            x={cameraX * scaleX}
            y={cameraY}
            draggable
            onClick={() => selectCamera()}
            onTap={() => selectCamera()}
            onDragMove={(event) => setCameraPosition(event.target.x() / scaleX, event.target.y())}
          >
            <Rect x={-28} y={-20} width={56} height={40} cornerRadius={6} fill="#dfe4e8" stroke={selectedObject === 'camera' ? '#ffffff' : undefined} strokeWidth={selectedObject === 'camera' ? 3 : 0} />
            <Circle x={8} y={0} radius={14} fill="#4b535d" />
            <Circle x={8} y={0} radius={7} fill="#1a1d21" />
            <Rect x={-18} y={-28} width={22} height={10} cornerRadius={3} fill="#dfe4e8" />
            <Arrow points={[0, -20, 0, -92]} pointerLength={10} pointerWidth={9} fill="#dfe4e8" stroke="#dfe4e8" strokeWidth={2} />
            <Text y={34} text={`${focalLength}mm`} fill="#dfe4e8" fontSize={10} align="center" width={80} x={-40} />
          </Group>}

          <Text x={size.width - 92} y={486} text="CAMERA" fill="#69717d" fontSize={9} align="right" width={70} />
        </Layer>
      </Stage>
    </div>
  )
}
