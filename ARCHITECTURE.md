# LumiShot Architecture

LumiShot is a local-first React application. The Studio Canvas owns 2D arrangement interaction, while a canvas preview pipeline applies approximate 2D lighting effects to the selected photograph.

## Layers

- `src/features/studio`: primary workspace and controls
- `src/canvas`: Konva diagram components
- `src/image`: preview and export pipeline
- `src/store`: Zustand application state
- `src/models`: shared TypeScript models
- `src/storage`: IndexedDB persistence
- `src/presets`: reusable lighting presets

The MVP has no backend. Projects and uploaded images are kept in the browser. Advanced relighting can replace the image pipeline without changing the canvas or state contracts.

## Rendering

The 2D diagram is rendered with Konva. The photographic preview is rendered with HTML Canvas and is reprocessed at preview resolution during interaction. Export renders the current setup to a downloadable PNG.
