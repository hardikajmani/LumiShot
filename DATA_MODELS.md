# LumiShot Data Models

- `LightConfiguration`: id, name, type, position, rotation, intensity, kelvin, size, beamAngle, enabled, and locked
- `CameraConfiguration`: aperture, shutterSpeed, iso, whiteBalance, focalLength
- `StudioConfiguration`: dimensions, subject, camera position, lights, active preset
- `ProjectConfiguration`: project metadata, subject image reference, studio and camera settings

The preview uses relative simulation values. Kelvin controls colour temperature; light intensity is a 0-100 relative output and is not reported as lux or watt-seconds.
