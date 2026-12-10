import { useRef, useState } from 'react'
import { Aperture, Camera, ChevronDown, Copy, Download, Layers3, MoreHorizontal, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react'
import { StudioCanvas } from './canvas/StudioCanvas'
import { PreviewCanvas, type PreviewHandle } from './image/PreviewCanvas'
import { useStudioStore } from './store/studioStore'
import { deleteProject, listProjects, saveProject, type StoredProject } from './storage/projectStorage'
import type { LightConfiguration, LightType } from './models'

const equipment: LightType[] = ['Softbox', 'Octabox', 'Beauty dish', 'Umbrella', 'Stripbox', 'Reflector', 'Ring light', 'LED panel', 'Bare flash', 'Snoot']

const presetLibraries = {
  'Clamshell Portrait': [
    { id: 'key', name: 'Key Softbox', type: 'Softbox' as const, x: 190, y: 170, rotation: 35, intensity: 82, kelvin: 5600, size: 72, beamAngle: 55, distance: 2.2, enabled: true, locked: false },
    { id: 'fill', name: 'Fill Softbox', type: 'Octabox' as const, x: 620, y: 240, rotation: 145, intensity: 48, kelvin: 4000, size: 58, beamAngle: 50, distance: 3, enabled: true, locked: false },
  ],
  Rembrandt: [{ id: 'rembrandt', name: 'Rembrandt Key', type: 'Octabox' as const, x: 155, y: 200, rotation: 48, intensity: 74, kelvin: 5600, size: 54, beamAngle: 42, distance: 2.6, enabled: true, locked: false }],
  'Split Lighting': [{ id: 'split', name: 'Side Stripbox', type: 'Stripbox' as const, x: 180, y: 310, rotation: 0, intensity: 88, kelvin: 5600, size: 42, beamAngle: 38, distance: 2, enabled: true, locked: false }],
  'Soft Product': [
    { id: 'product-a', name: 'Left Softbox', type: 'Softbox' as const, x: 180, y: 230, rotation: 20, intensity: 70, kelvin: 5600, size: 80, beamAngle: 68, distance: 2.5, enabled: true, locked: false },
    { id: 'product-b', name: 'Right Reflector', type: 'Reflector' as const, x: 650, y: 220, rotation: 160, intensity: 52, kelvin: 5600, size: 70, beamAngle: 65, distance: 2.7, enabled: true, locked: false },
  ],
} satisfies Record<string, LightConfiguration[]>

function downloadUrl(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
}

function App() {
  const previewRef = useRef<PreviewHandle>(null)
  const [activeTab, setActiveTab] = useState<'setup' | 'preview'>('setup')
  const [projectName, setProjectName] = useState('Untitled portrait')
  const [projects, setProjects] = useState<StoredProject[]>([])
  const [showProjects, setShowProjects] = useState(false)
  const [comparison, setComparison] = useState(false)
  const [tabs, setTabs] = useState([{ id: 'tab-1', name: 'Untitled portrait', state: null as ReturnType<typeof useStudioStore.getState> | null }])
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState('tab-1')
  const state = useStudioStore()
  const selected = state.lights.find((light) => light.id === state.selectedLightId)

  const refreshProjects = async () => setProjects(await listProjects())

  const save = async () => {
    const project: StoredProject = { id: crypto.randomUUID(), name: projectName, updatedAt: Date.now(), state: {
      subjectKind: state.subjectKind, subjectImage: state.subjectImage, subjectX: state.subjectX, subjectY: state.subjectY, subjectLocked: state.subjectLocked,
      cameraX: state.cameraX, cameraY: state.cameraY, cameraRotation: state.cameraRotation, lights: state.lights, camera: state.camera,
      subjectVisible: state.subjectVisible, cameraVisible: state.cameraVisible, selectedObject: state.selectedObject, backdropColor: state.backdropColor, backdropTexture: state.backdropTexture,
      selectedLightId: state.selectedLightId, activePreset: state.activePreset, beforeSnapshot: state.beforeSnapshot,
    }}
    await saveProject(project)
    await refreshProjects()
  }

  const openProject = (project: StoredProject) => {
    state.loadProject({
      ...project.state,
      subjectVisible: project.state.subjectVisible ?? true,
      cameraVisible: project.state.cameraVisible ?? true,
      selectedObject: project.state.selectedObject ?? null,
      backdropColor: project.state.backdropColor ?? '#8f9698',
      backdropTexture: project.state.backdropTexture ?? 'none',
    })
    setProjectName(project.name)
    setShowProjects(false)
  }

  const exportImage = () => {
    const canvas = previewRef.current?.canvas
    if (canvas) downloadUrl(canvas.toDataURL('image/png'), 'lumishot-preview.png')
  }

  const exportDiagram = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 820
    canvas.height = 520
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = state.backdropTexture === 'none' ? '#171a1f' : state.backdropColor
    ctx.fillRect(0, 0, 820, 520)
    ctx.strokeStyle = '#39404a'; ctx.setLineDash([8, 6]); ctx.strokeRect(32, 28, 756, 464)
    ctx.setLineDash([])
    if (state.subjectVisible) {
      ctx.fillStyle = '#dfe4e8'; ctx.beginPath(); ctx.arc(state.subjectX, state.subjectY, 34, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#aeb8d1'; ctx.fillRect(state.subjectX - 18, state.subjectY - 4, 36, 28)
    }
    if (state.cameraVisible) {
      ctx.fillStyle = '#dfe4e8'; ctx.fillRect(state.cameraX - 28, state.cameraY - 20, 56, 40)
    }
    state.lights.filter((light) => light.enabled).forEach((light) => {
      ctx.strokeStyle = '#dfe7ef'; ctx.lineWidth = 2; ctx.setLineDash([5, 5])
      ctx.beginPath(); ctx.moveTo(light.x, light.y); ctx.lineTo(state.subjectX, state.subjectY); ctx.stroke()
      ctx.setLineDash([]); ctx.fillStyle = '#c2c9d0'; ctx.fillRect(light.x - 30, light.y - 18, 60, 36)
      ctx.fillStyle = '#11151a'; ctx.fillRect((light.x + state.subjectX) / 2 - 27, (light.y + state.subjectY) / 2 - 12, 54, 24)
      ctx.fillStyle = '#cbd9e2'; ctx.font = '10px Inter, sans-serif'; ctx.fillText(`${light.distance.toFixed(1)} m`, (light.x + state.subjectX) / 2, (light.y + state.subjectY) / 2 + 4)
      ctx.fillStyle = '#d4dae1'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(light.name, light.x, light.y + 48)
    })
    downloadUrl(canvas.toDataURL('image/png'), 'lumishot-diagram.png')
  }

  const exportProject = () => {
    const project = { name: projectName, updatedAt: Date.now(), lights: state.lights, camera: state.camera, subjectImage: state.subjectImage, subject: [state.subjectX, state.subjectY], cameraPosition: [state.cameraX, state.cameraY], subjectVisible: state.subjectVisible, cameraVisible: state.cameraVisible, backdropColor: state.backdropColor, backdropTexture: state.backdropTexture }
    const url = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }))
    downloadUrl(url, 'lumishot-project.json')
    URL.revokeObjectURL(url)
  }

  const uploadSubject = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => state.setSubjectImage(String(reader.result), 'portrait')
    reader.readAsDataURL(file)
  }

  const snapshotState = () => ({
    subjectKind: state.subjectKind, subjectVisible: state.subjectVisible, cameraVisible: state.cameraVisible, selectedObject: state.selectedObject,
    subjectImage: state.subjectImage, subjectX: state.subjectX, subjectY: state.subjectY, subjectLocked: state.subjectLocked,
    cameraX: state.cameraX, cameraY: state.cameraY, cameraRotation: state.cameraRotation,
    lights: state.lights, camera: state.camera, selectedLightId: state.selectedLightId, activePreset: state.activePreset,
    beforeSnapshot: state.beforeSnapshot, backdropColor: state.backdropColor, backdropTexture: state.backdropTexture,
  }) as ReturnType<typeof useStudioStore.getState>

  const switchTab = (tabId: string) => {
    setTabs((current) => current.map((tab) => tab.id === activeWorkspaceTab ? { ...tab, name: projectName, state: snapshotState() } : tab))
    const target = tabs.find((tab) => tab.id === tabId)
    if (!target) return
    setActiveWorkspaceTab(tabId)
    setProjectName(target.name)
    if (target.state) state.loadProject(target.state)
  }

  const createBlankTab = () => {
    const tabId = `tab-${Date.now()}`
    state.resetWorkspace()
    const blankState = snapshotState()
    blankState.subjectImage = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=88'
    blankState.subjectKind = 'portrait'
    blankState.subjectVisible = true
    blankState.cameraVisible = true
    blankState.selectedObject = null
    blankState.selectedLightId = null
    blankState.lights = []
    blankState.activePreset = 'Blank studio'
    blankState.backdropColor = '#8f9698'
    blankState.backdropTexture = 'none'
    setTabs((current) => [...current.map((tab) => tab.id === activeWorkspaceTab ? { ...tab, name: projectName, state: snapshotState() } : tab), { id: tabId, name: 'Untitled setup', state: blankState }])
    setActiveWorkspaceTab(tabId)
    setProjectName('Untitled setup')
  }

  const captureSnapshot = () => {
    const canvas = previewRef.current?.canvas
    if (canvas) state.setBeforeSnapshot(canvas.toDataURL('image/png'))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><Aperture size={20} /><span>LUMISHOT</span></div>
        <nav className="main-nav">
          <button>Home</button><button className="active">Studio</button><button onClick={() => document.querySelector('.preset-section')?.scrollIntoView()}>Presets</button><button onClick={async () => { await refreshProjects(); setShowProjects(true) }}>My Setups</button>
        </nav>
        <div className="top-actions"><button className="icon-button" title="Reset preview" onClick={() => state.applyPreset('Clamshell Portrait', presetLibraries['Clamshell Portrait'])}><RotateCcw size={16} /></button><button className="save-button" onClick={save}><Save size={15} /> Save</button></div>
      </header>

      <div className="project-row">
        <div className="workspace-tabs">{tabs.map((tab) => <button key={tab.id} className={tab.id === activeWorkspaceTab ? 'active' : ''} onClick={() => switchTab(tab.id)}>{tab.name}</button>)}<button className="new-tab" title="New blank setup" onClick={createBlankTab}><Plus size={13} /></button></div>
        <button className="project-name" onClick={() => setProjectName(prompt('Project name', projectName) || projectName)}>{projectName}<ChevronDown size={14} /></button>
        <span className="preset-chip">{state.activePreset}</span>
        <div className="project-actions"><button onClick={() => { captureSnapshot(); setComparison(true) }}>Before / After</button><button onClick={exportProject}>JSON</button><button onClick={exportImage}><Download size={14} /> Export</button></div>
      </div>

      <div className="mobile-tabs"><button className={activeTab === 'setup' ? 'active' : ''} onClick={() => setActiveTab('setup')}>Setup</button><button className={activeTab === 'preview' ? 'active' : ''} onClick={() => setActiveTab('preview')}>Preview</button></div>

      <main className="workspace">
        <aside className={`left-panel ${activeTab === 'setup' ? 'mobile-active' : ''}`}>
          <div className="panel-heading"><span>Lighting</span><button className="icon-button" title="Add light" onClick={() => state.addLight('Softbox')}><Plus size={15} /></button></div>
          <div className="equipment-grid">
            {equipment.slice(0, 6).map((type) => <button key={type} className="equipment-item" onClick={() => state.addLight(type)}><Layers3 size={19} /><span>{type}</span></button>)}
          </div>

          {selected && <div className="light-controls">
            <div className="control-title"><div><span className="status-dot" /> <b>{selected.name}</b></div><button className="icon-button" title="Duplicate" onClick={() => state.duplicateLight(selected.id)}><Copy size={14} /></button></div>
            <label>Name<input value={selected.name} onChange={(event) => state.updateLight(selected.id, { name: event.target.value })} /></label>
            <label>Intensity <output>{selected.intensity}%</output><input type="range" min="0" max="100" value={selected.intensity} onChange={(event) => state.updateLight(selected.id, { intensity: Number(event.target.value) })} /></label>
            <label>Distance <output>{selected.distance.toFixed(1)} m</output><input type="range" min="0.8" max="6" step="0.1" value={selected.distance} onChange={(event) => state.updateLight(selected.id, { distance: Number(event.target.value) })} /></label>
            <label>Rotation <output>{selected.rotation}°</output><input type="range" min="0" max="360" value={selected.rotation} onChange={(event) => state.updateLight(selected.id, { rotation: Number(event.target.value) })} /></label>
            <label>Colour temperature<select value={selected.kelvin} onChange={(event) => state.updateLight(selected.id, { kelvin: Number(event.target.value) })}><option value="2700">2700K Warm</option><option value="3200">3200K Warm</option><option value="4000">4000K Neutral</option><option value="5600">5600K Daylight</option><option value="6500">6500K Cool</option></select></label>
            <label>Light size <output>{selected.size}</output><input type="range" min="20" max="100" value={selected.size} onChange={(event) => state.updateLight(selected.id, { size: Number(event.target.value) })} /></label>
            <div className="control-actions"><button onClick={() => state.updateLight(selected.id, { enabled: !selected.enabled })}>{selected.enabled ? 'Disable' : 'Enable'}</button><button onClick={() => state.deleteLight(selected.id)} title="Delete light"><Trash2 size={14} /></button></div>
          </div>}

          <div className="preset-section"><span>Presets</span>{Object.keys(presetLibraries).map((name) => <button key={name} onClick={() => state.applyPreset(name, presetLibraries[name as keyof typeof presetLibraries])}>{name}</button>)}</div>
        </aside>

        <section className={`center-panel ${activeTab === 'setup' ? 'mobile-active' : ''}`}>
          <div className="canvas-toolbar"><span><b>Studio 01</b><small>4.8 m × 6.2 m</small></span><div><button onClick={() => state.applyPreset('Clamshell Portrait', presetLibraries['Clamshell Portrait'])}><RotateCcw size={13} /> Reset</button><button><MoreHorizontal size={16} /></button></div></div>
          <StudioCanvas />
          <div className="diagram-footer"><span>Drag lights and subject to reposition</span><button onClick={exportDiagram}><Download size={13} /> Diagram</button></div>
        </section>

        <aside className={`right-panel ${activeTab === 'preview' ? 'mobile-active' : ''}`}>
          <div className="preview-heading"><div><span>Preview</span><small>Approximate 2D simulation</small></div><button className="icon-button" title="Export preview" onClick={exportImage}><Download size={15} /></button></div>
          <div className="preview-frame">
            {comparison && state.beforeSnapshot ? <div className="comparison"><img src={state.beforeSnapshot} alt="Before lighting setup" /><div className="after"><PreviewCanvas ref={previewRef} /></div><input type="range" min="0" max="100" defaultValue="50" onChange={(event) => { const after = event.currentTarget.parentElement?.querySelector('.after') as HTMLElement; if (after) after.style.clipPath = `inset(0 ${100 - Number(event.currentTarget.value)}% 0 0)` }} /><span>Compare</span></div> : <PreviewCanvas ref={previewRef} />}
          </div>

          <div className="subject-picker"><label><Upload size={14} /><span>Upload subject</span><input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && uploadSubject(event.target.files[0])} /></label><button onClick={() => state.setSubjectImage('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=88', 'portrait')}>Portrait</button><button onClick={() => state.setSubjectImage('https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1200&q=88', 'product')}>Product</button></div>
          <div className="restore-row"><button onClick={() => state.loadProject({ ...state, subjectVisible: true, cameraVisible: true })}>Restore subject / camera</button><button onClick={state.deleteSelected}>Delete selected</button></div>

          <div className="backdrop-controls"><div className="section-title"><Layers3 size={15} /><span>Backdrop</span></div><label>Wall color<input type="color" value={state.backdropColor} onChange={(event) => state.setBackdrop(event.target.value)} /></label><label>Texture<select value={state.backdropTexture} onChange={(event) => state.setBackdrop(state.backdropColor, event.target.value as typeof state.backdropTexture)}><option value="none">Solid</option><option value="paper">Paper</option><option value="canvas">Canvas</option><option value="brick">Brick</option></select></label></div>

          <div className="camera-controls">
            <div className="section-title"><Camera size={15} /><span>Virtual camera</span></div>
            <div className="camera-grid">
              <label>Aperture<select value={state.camera.aperture} onChange={(event) => state.setCamera({ aperture: Number(event.target.value) })}>{[1.2,1.4,1.8,2,2.8,4,5.6,8,11,16].map((value) => <option key={value} value={value}>f/{value}</option>)}</select></label>
              <label>Shutter<select value={state.camera.shutterSpeed} onChange={(event) => state.setCamera({ shutterSpeed: Number(event.target.value) })}>{[8000,4000,2000,1000,500,250,125,60,30,15,8,4,2,1].map((value) => <option key={value} value={value}>{value === 1 ? '1 s' : `1/${value} s`}</option>)}</select></label>
              <label>ISO<select value={state.camera.iso} onChange={(event) => state.setCamera({ iso: Number(event.target.value) })}>{[50,100,200,400,800,1600,3200].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
              <label>Focal length<select value={state.camera.focalLength} onChange={(event) => state.setCamera({ focalLength: Number(event.target.value) })}>{[24,35,50,85,105,135].map((value) => <option key={value} value={value}>{value} mm</option>)}</select></label>
            </div>
            <label>White balance<select value={state.camera.whiteBalance} onChange={(event) => state.setCamera({ whiteBalance: event.target.value as typeof state.camera.whiteBalance })}><option>Auto</option><option>Daylight</option><option>Shade</option><option>Cloudy</option><option>Tungsten</option><option>Fluorescent</option><option>Custom</option></select></label>
          </div>
        </aside>
      </main>

      {showProjects && <div className="modal-backdrop" onMouseDown={() => setShowProjects(false)}><div className="projects-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-title"><b>My Setups</b><button onClick={() => setShowProjects(false)}>Close</button></div>{projects.length === 0 ? <p>No saved setups yet.</p> : projects.map((project) => <div className="project-item" key={project.id}><button onClick={() => openProject(project)}>{project.name}<small>{new Date(project.updatedAt).toLocaleString()}</small></button><button title="Delete" onClick={async () => { await deleteProject(project.id); await refreshProjects() }}><Trash2 size={14} /></button></div>)}</div></div>}
    </div>
  )
}

export default App
