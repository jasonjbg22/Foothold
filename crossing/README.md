# The Crossing

Run `node crossing/build.mjs` after installing the parent project's dependencies. Open Crossing.html in desktop Chrome. This standalone graphics study uses Foothold assets credited in ../CREDITS.md. The panorama was generated using OpenAI ImageGen. No simulation or network connection is needed.

Drag to look, WASD to move along the approach or pan in command view, C to switch views, R to reset, Q for balanced resolution and reduced vegetation without shadows, H for a clean screenshot. Units are static. The FPS counter measures browser frame cadence, which can be display limited.

To reproduce the instanced bridge stone from the repository root in PowerShell:

```powershell
'stone = box(1,0.46,0.38) | bevel("vertical",0.035)' | npx.cmd --yes sculta-3d@0.6.0 eval --out crossing/raw.glb
'| uv_pack(angle=45, margin=0.01)' | npx.cmd --yes hullyeah-3d@0.4.0 eval --load crossing/raw.glb --out crossing/block.glb
```
