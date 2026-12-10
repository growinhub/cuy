import assert from 'node:assert/strict';
import {dampFactor,dampAngle,interpolationAlpha,AI_PROFILES,aiProfile,opponentTargetSpeed} from './race-tuning.js';
const step=1/60;
assert.equal(interpolationAlpha(0,step),0);
assert.equal(interpolationAlpha(step/2,step),.5);
assert.equal(interpolationAlpha(step*2,step),1);
assert.equal(interpolationAlpha(-step,step),0);
// Same smoothing response over equal elapsed time at different refresh rates.
for(const hz of [30,60,120,144]){let value=0;for(let i=0;i<hz;i++)value+=(1-value)*dampFactor(8,1/hz);assert.ok(Math.abs(value-(1-Math.exp(-8)))<1e-12);}
// Heading wrap: near +/-180 degrees, never turn the long way around.
const d=Math.PI/180;const a=dampAngle(179*d,-179*d,12,step);assert.ok(a>179*d&&a<181*d);assert.equal(dampAngle(2,-2,12,0),2);
// Alternating high-frequency suspension displacement is attenuated.
let y=0,peak=0;for(let i=0;i<240;i++){y+=((i%2?.1:-.1)-y)*dampFactor(8,step);if(i>120)peak=Math.max(peak,Math.abs(y));}assert.ok(peak<.01);
const old={rookie:.76,pro:.96,legend:1.12};
for(const curvature of [.003,.005,.01,.025,.06,.12]){let previous=0;for(const [level,profile] of Object.entries(AI_PROFILES)){const target=opponentTargetSpeed(curvature,profile,1,1,280/3.6);const baseline=Math.max(11,Math.min(40,Math.sqrt(6.6/Math.max(.003,curvature))))*old[level];assert.ok(target>baseline);assert.ok(target>previous);assert.ok(opponentTargetSpeed(curvature,profile,.66,1,280/3.6)<target);assert.ok(opponentTargetSpeed(curvature,profile,1,1,205/3.6)<=205/3.6*.98);previous=target;}}
assert.ok(aiProfile('legend').power>aiProfile('pro').power&&aiProfile('pro').power>aiProfile('rookie').power);assert.equal(aiProfile('unknown'),AI_PROFILES.pro);
console.log('PASS: frame-rate-independent damping, heading wrap, suspension attenuation, interpolation, faster AI targets and traffic/top-speed limits');
