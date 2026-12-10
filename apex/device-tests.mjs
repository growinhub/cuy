import assert from 'node:assert/strict';
import {detectTouchDevice,resolveInputMode} from './device.js';
const win=(matches,maxTouchPoints=0)=>({matchMedia:q=>({matches:!!matches[q]}),navigator:{maxTouchPoints}});
// Móvil / tablet: puntero principal grueso
assert.equal(detectTouchDevice(win({'(pointer: coarse)':true},5)),true);
// PC con ratón
assert.equal(detectTouchDevice(win({'(pointer: fine)':true,'(hover: hover)':true})),false);
// Portátil con pantalla táctil y trackpad: sigue siendo PC
assert.equal(detectTouchDevice(win({'(pointer: fine)':true,'(any-pointer: fine)':true},10)),false);
// Tablet con ratón conectado: el puntero principal sigue siendo táctil
assert.equal(detectTouchDevice(win({'(pointer: coarse)':true,'(any-pointer: fine)':true},5)),true);
// Sin soporte de media queries: usa maxTouchPoints
assert.equal(detectTouchDevice({navigator:{maxTouchPoints:3}}),true);
assert.equal(detectTouchDevice({navigator:{maxTouchPoints:0}}),false);
// Ajuste manual prevalece sobre la detección
for(const detected of [true,false]){assert.equal(resolveInputMode('pc',detected),'pc');assert.equal(resolveInputMode('touch',detected),'touch');}
assert.equal(resolveInputMode('auto',true),'touch');assert.equal(resolveInputMode('auto',false),'pc');assert.equal(resolveInputMode('xx',true),'touch');
console.log('PASS: detección táctil/PC y modo manual');
