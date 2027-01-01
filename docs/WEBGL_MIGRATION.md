# WebGL 2 renderer foundation

## Status
The repository now contains `renderer-webgl.js`, a dependency-free WebGL 2 renderer foundation. It compiles its own shaders, creates a perspective camera, draws a 3D ground plane and primitive building volumes, and supports pointer-drag rotation plus zoom controls through its returned API.

## Deliberate integration boundary
The current game uses `app.js` with a 2D canvas context. A canvas cannot provide both a 2D and a WebGL context, so this module is intentionally not loaded by the production page yet. The current Canvas 2.5D renderer remains the default and is not replaced by an unvalidated experimental renderer.

## API
Create a separate canvas and call:

```js
const renderer = window.MCBUWebGL.create(document.querySelector("#world3d"));
renderer.rotate(0.15);
renderer.zoom(2);
renderer.dispose();
```

The module exposes `window.MCBUWebGL.version === 2`. Creation throws a descriptive error when WebGL 2 is unavailable. The returned renderer now accepts live city arrays with `renderer.setScene({ buildings, cars, people })`; it maps the current game entity types to basic 3D block geometry. This is an integration interface, not yet a complete visual conversion: residents and vehicles are currently represented by simple blocks, and sports, traffic rules, crime effects, lighting and materials still need dedicated 3D implementations.

## Next integration work
1. Add a controlled renderer selection/feature flag and a dedicated WebGL canvas.
2. Convert the live city state (buildings, roads, vehicles and residents) into WebGL scene data.
3. Add lighting, materials, shadows and efficient geometry batching.
4. Validate rendering and input on desktop browsers and representative Android devices before making WebGL the default.

## Limitations
This first module is a renderer foundation and currently draws a sample 3D blockout, not the complete live city simulation. It does not yet render the existing cars, residents, sports, crime or economy state. No visual browser or phone test is claimed.
