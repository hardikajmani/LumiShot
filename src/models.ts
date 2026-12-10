export type LightType = 'Softbox' | 'Octabox' | 'Beauty dish' | 'Umbrella' | 'Stripbox' | 'Reflector' | 'Ring light' | 'LED panel' | 'Bare flash' | 'Snoot'

export interface LightConfiguration {
  id: string
  name: string
  type: LightType
  x: number
  y: number
  rotation: number
  intensity: number
  kelvin: number
  size: number
  beamAngle: number
  distance: number
  enabled: boolean
  locked: boolean
}

export interface CameraConfiguration {
  aperture: number
  shutterSpeed: number
  iso: number
  whiteBalance: 'Auto' | 'Daylight' | 'Shade' | 'Cloudy' | 'Tungsten' | 'Fluorescent' | 'Custom'
  whiteKelvin: number
  focalLength: number
}

export interface StudioStore {
  subjectKind: 'portrait' | 'product'
  subjectVisible: boolean
  cameraVisible: boolean
  selectedObject: 'light' | 'subject' | 'camera' | null
  backdropColor: string
  backdropTexture: 'none' | 'paper' | 'canvas' | 'brick'
  subjectImage: string
  subjectX: number
  subjectY: number
  subjectLocked: boolean
  cameraX: number
  cameraY: number
  cameraRotation: number
  lights: LightConfiguration[]
  camera: CameraConfiguration
  selectedLightId: string | null
  activePreset: string
  beforeSnapshot: string | null
}
