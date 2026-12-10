import assert from 'node:assert/strict';
import {TRACK_POINTS,TRACK_PROFILE,TRACK_SAMPLES,buildTrackSurface,createTrackQuery,barrierContact} from './track-math.js';
// Independent numerical centripetal Catmull-Rom sampler, matching the runtime
// arc-length resolution. No CDN is needed to run these regression tests.
const pts=TRACK_POINTS.map(([x,z,y])=>[x,y+.13,z]),mod=(a,n)=>((a%n)+n)%n,dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function get(t){const k=t*pts.length,i=Math.floor(k),w=k-i,p0=pts[mod(i-1,pts.length)],p1=pts[mod(i,pts.length)],p2=pts[mod(i+1,pts.length)],p3=pts[mod(i+2,pts.length)];const dt0=Math.sqrt(dist(p0,p1)),dt1=Math.sqrt(dist(p1,p2)),dt2=Math.sqrt(dist(p2,p3));return p1.map((x,j)=>{const a=p0[j],b=x,c=p2[j],d=p3[j],t1=((b-a)/dt0-(c-a)/(dt0+dt1)+(c-b)/dt1)*dt1,t2=((c-b)/dt1-(d-b)/(dt1+dt2)+(d-c)/dt2)*dt1;return b+t1*w+(-3*b+3*c-2*t1-t2)*w*w+(2*b-2*c+t1+t2)*w*w*w;});}
const arc=[0],res=2500;let prev=get(0);for(let i=1;i<=res;i++){const p=get(i/res);arc.push(arc.at(-1)+dist(p,prev));prev=p;}
const length=arc.at(-1);function at(u){u=mod(u,1);const target=u*length;let l=0,h=res;while(l+1<h){let m=(l+h)>>1;if(arc[m]<=target)l=m;else h=m;}return get((l+(target-arc[l])/(arc[h]-arc[l]))/res);}
const n=TRACK_SAMPLES,samples=[],normals=[];for(let i=0;i<n;i++){const [x,y,z]=at(i/n),a=at(i/n-.0001),b=at(i/n+.0001),dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);samples.push({x,y,z});normals.push({x:dz/d,z:-dx/d});}
const full=buildTrackSurface(samples,normals,length,0,n,TRACK_PROFILE),cols=TRACK_PROFILE.length,stride=cols*3;
assert.equal(full.idx.length,n*(cols-1)*6);assert.deepEqual(full.pos.slice(0,stride),full.pos.slice(-stride));
let minArea=Infinity;for(let i=0;i<full.idx.length;i+=3){const [a,b,c]=full.idx.slice(i,i+3).map(v=>full.pos.slice(v*3,v*3+3));const area=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);minArea=Math.min(minArea,area);assert.ok(area>1e-6,'Inverted or degenerate surface triangle '+i/3);}
let last=null;for(let i=0;i<n;i+=20){const chunk=buildTrackSurface(samples,normals,length,i,Math.min(n,i+20),TRACK_PROFILE);if(last)assert.deepEqual(last,chunk.pos.slice(0,stride));last=chunk.pos.slice(-stride);}assert.deepEqual(last,full.pos.slice(0,stride));
// Verify offset paths have no non-adjacent crossings, including the lap seam.
const rail=(side)=>samples.map((p,i)=>({x:p.x+normals[i].x*side*9.15,z:p.z+normals[i].z*side*9.15}));
const left=rail(-1),right=rail(1),orient=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),cross=(a,b,c,d)=>orient(a,b,c)*orient(a,b,d)<-1e-8&&orient(c,d,a)*orient(c,d,b)<-1e-8;
for(const r of [left,right])for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;assert.ok(!cross(r[i],r[(i+1)%n],r[j],r[(j+1)%n]),`rail self-crossing ${i} ${j}`);}
for(let i=0;i<n;i++)for(let j=0;j<n;j++)assert.ok(!cross(left[i],left[(i+1)%n],right[j],right[(j+1)%n]),`opposite rails cross ${i} ${j}`);
const query=createTrackQuery(samples);let seed=123,rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
for(let i=0;i<1000;i++){const x=rand()*500-250,z=rand()*350-175,fast=query.nearest(x,z),slow=query.local(x,z,0,n/2);assert.ok(Math.abs(fast.distance-slow.distance)<1e-8,'grid mismatch');}
for(let i=0;i<n;i++){const p=samples[i],normal=normals[i];for(const sign of [-1,1]){const right={x:normal.x,z:normal.z},forward={x:-normal.z,z:normal.x};const middle=query.local(p.x+normal.x*sign*3,p.z+normal.z*sign*3,i);assert.equal(barrierContact(middle,right,forward,1,2.16),null);const outside=query.local(p.x+normal.x*sign*11,p.z+normal.z*sign*11,i),hit=barrierContact(outside,right,forward,1,2.16);assert.ok(hit&&hit.depth>1);const fixed=query.local(p.x+normal.x*sign*11-hit.nx*(hit.depth+.025),p.z+normal.z*sign*11-hit.nz*(hit.depth+.025),i);assert.ok(Math.abs(fixed.offset)<9.15);}}
console.log(`PASS: ${full.idx.length/3} upward triangles, 28 connected collider chunks, closed rails, 1,000 indexed queries, 1,120 boundary corrections. Length ${length.toFixed(1)} m; min projected double area ${minArea.toFixed(4)}.`);
