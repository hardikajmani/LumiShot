import { create } from 'zustand'
import type { CameraConfiguration, LightConfiguration, LightType, StudioStore } from '../models'

interface StudioActions {
  updateLight: (id: string, patch: Partial<LightConfiguration>) => void
  addLight: (type: LightType) => void
  duplicateLight: (id: string) => void
  deleteLight: (id: string) => void
  selectLight: (id: string | null) => void
  selectSubject: () => void
  selectCamera: () => void
  deleteSelected: () => void
  setBackdrop: (color: string, texture?: StudioStore['backdropTexture']) => void
  setSubjectImage: (url: string, kind?: 'portrait' | 'product') => void
  setSubjectPosition: (x: number, y: number) => void
  setCameraPosition: (x: number, y: number) => void
  setCameraRotation: (rotation: number) => void
  setCamera: (patch: Partial<CameraConfiguration>) => void
  setBeforeSnapshot: (url: string | null) => void
  applyPreset: (name: string, presetLights: LightConfiguration[]) => void
  loadProject: (state: StudioStore) => void
  resetWorkspace: () => void
}

const initialLights: LightConfiguration[] = [
  { id: 'light-1', name: 'Key Softbox', type: 'Softbox', x: 190, y: 170, rotation: 35, intensity: 78, kelvin: 5600, size: 68, beamAngle: 55, distance: 2.4, enabled: true, locked: false },
  { id: 'light-2', name: 'Fill Stripbox', type: 'Stripbox', x: 620, y: 190, rotation: 145, intensity: 42, kelvin: 4000, size: 38, beamAngle: 48, distance: 3.2, enabled: true, locked: false },
  { id: 'light-3', name: 'Hair Light', type: 'Octabox', x: 410, y: 70, rotation: 90, intensity: 55, kelvin: 6500, size: 44, beamAngle: 38, distance: 2.8, enabled: true, locked: false },
]

export const useStudioStore = create<StudioStore & StudioActions>((set) => ({
  subjectKind: 'portrait',
  subjectVisible: true,
  cameraVisible: true,
  selectedObject: 'light',
  backdropColor: '#8f9698',
  backdropTexture: 'none',
  subjectImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=88',
  subjectX: 405,
  subjectY: 300,
  subjectLocked: false,
  cameraX: 405,
  cameraY: 470,
  cameraRotation: 0,
  lights: initialLights,
  camera: { aperture: 2.8, shutterSpeed: 125, iso: 200, whiteBalance: 'Auto', whiteKelvin: 5600, focalLength: 85 },
  selectedLightId: 'light-1',
  activePreset: 'Clamshell Portrait',
  beforeSnapshot: null,
  updateLight: (id, patch) => set((state) => ({ lights: state.lights.map((light) => light.id === id ? { ...light, ...patch } : light) })),
  addLight: (type) => set((state) => {
    const id = `light-${Date.now()}`
    return { selectedLightId: id, lights: [...state.lights, { id, name: `New ${type}`, type, x: 405, y: 155, rotation: 90, intensity: 60, kelvin: 5600, size: 48, beamAngle: 50, distance: 2.5, enabled: true, locked: false }] }
  }),
  duplicateLight: (id) => set((state) => {
    const source = state.lights.find((light) => light.id === id)
    if (!source) return state
    const copy = { ...source, id: `light-${Date.now()}`, name: `${source.name} Copy`, x: source.x + 34, y: source.y + 28 }
    return { lights: [...state.lights, copy], selectedLightId: copy.id }
  }),
  deleteLight: (id) => set((state) => ({ lights: state.lights.filter((light) => light.id !== id), selectedLightId: null })),
  selectLight: (id) => set({ selectedLightId: id, selectedObject: id ? 'light' : null }),
  selectSubject: () => set({ selectedObject: 'subject', selectedLightId: null }),
  selectCamera: () => set({ selectedObject: 'camera', selectedLightId: null }),
  deleteSelected: () => set((state) => {
    if (state.selectedObject === 'light' && state.selectedLightId) {
      return { lights: state.lights.filter((light) => light.id !== state.selectedLightId), selectedLightId: null, selectedObject: null }
    }
    if (state.selectedObject === 'subject') return { subjectVisible: false, selectedObject: null }
    if (state.selectedObject === 'camera') return { cameraVisible: false, selectedObject: null }
    return state
  }),
  setBackdrop: (color, texture) => set((state) => ({ backdropColor: color, backdropTexture: texture ?? state.backdropTexture })),
  setSubjectImage: (url, kind = 'portrait') => set({ subjectImage: url, subjectKind: kind }),
  setSubjectPosition: (x, y) => set({ subjectX: x, subjectY: y }),
  setCameraPosition: (x, y) => set({ cameraX: x, cameraY: y }),
  setCameraRotation: (rotation) => set({ cameraRotation: rotation }),
  setCamera: (patch) => set((state) => ({ camera: { ...state.camera, ...patch } })),
  setBeforeSnapshot: (url) => set({ beforeSnapshot: url }),
  applyPreset: (name, presetLights) => set({ activePreset: name, lights: presetLights, selectedLightId: presetLights[0]?.id ?? null }),
  loadProject: (state) => set(state),
  resetWorkspace: () => set({
    subjectKind: 'portrait', subjectVisible: true, cameraVisible: true, selectedObject: null,
    subjectImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=88', subjectX: 405, subjectY: 300, subjectLocked: false,
    cameraX: 405, cameraY: 470, cameraRotation: 0,
    lights: [], camera: { aperture: 2.8, shutterSpeed: 125, iso: 200, whiteBalance: 'Auto', whiteKelvin: 5600, focalLength: 85 },
    selectedLightId: null, activePreset: 'Blank studio', beforeSnapshot: null,
    backdropColor: '#8f9698', backdropTexture: 'none',
  }),
}))
