# LumiShot

A local-first 2D photography lighting planner built with React, TypeScript, Vite, Konva, Canvas, Zustand, and IndexedDB.

## Run

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The MVP provides:

- Draggable 2D subject, camera, and lighting positions
- Add, duplicate, enable, disable, rename, and delete lights
- Intensity, distance, rotation, Kelvin, and light-size controls
- Portrait and product subject selection plus image upload
- Approximate Canvas preview lighting and virtual camera settings
- Presets, IndexedDB project save/open, PNG exports, diagram export, and JSON export
- Before/after capture with a comparison slider
- Responsive Setup/Preview mobile tabs

## Documentation

- `ARCHITECTURE.md`
- `TECH_STACK.md`
- `DEVELOPMENT_ROADMAP.md`
- `DATA_MODELS.md`

The current image pipeline is an approximate 2D simulation. It does not perform physically accurate relighting, subject segmentation, or AI reconstruction.
