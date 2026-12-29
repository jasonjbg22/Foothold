import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
const files='linden.glb render.webp cottage.glb garand.glb sherman.glb ranger.glb sward.webp track.webp pave.webp bricks.webp trackN.webp slate.webp'.split(' ');
const data={};
for(const f of [...files,'sky.png','block.glb']) data[f]=(await readFile((['sky.png','block.glb'].includes(f)?'crossing/':'assets/')+f)).toString('base64');
const bundle=await build({entryPoints:['crossing/scene.js'],bundle:true,minify:true,write:false});
const credits=await readFile('CREDITS.md','utf8');
const license=await readFile('node_modules/three/LICENSE','utf8');
await writeFile('Crossing.html',`<!doctype html><meta charset=utf-8><title>Foothold • The Crossing</title>
<style>
body{margin:0;background:#1a211e;color:ivory;font:14px system-ui}canvas{display:block}aside,footer{position:fixed;left:24px;background:#111a19dc;padding:14px 18px;border-left:3px solid #e0ba70;border-radius:3px}aside{top:24px}footer{bottom:24px}b{letter-spacing:3px}span{color:#ebcb8e;margin-left:20px;font:13px monospace}button{cursor:pointer;color:inherit;border:1px solid #ffffff50;background:#ffffff10;padding:7px 12px;margin-right:10px}button:hover{background:#ffffff30}dialog{max-width:680px;white-space:pre-wrap;overflow-wrap:anywhere;background:#172420;color:white}
</style>
<aside><b>THE CROSSING</b><span id="stats">Loading…</span></aside>
<footer><button id="mode">C · Command</button><button id="quality">Q · High</button><button id="reset">R · Reset</button><button id="credits">Credits</button>Drag to look &nbsp; / &nbsp; WASD to move &nbsp; / &nbsp; H hides UI</footer>
<dialog><button onclick="this.parentElement.close()">Close</button>\n${('Crossing sky generated with OpenAI ImageGen. Bridge masonry modeled with Sculta and UV packed with Hullyeah.\n'+credits+'\n'+license).replaceAll('&','&amp;').replaceAll('<','&lt;')}</dialog>
<script type="application/json" id="data">${JSON.stringify(data)}</script><script>${bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script>`);


