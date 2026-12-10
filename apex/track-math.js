export const TRACK_SAMPLES=560;
export const TRACK_POINTS=[[-65,-85,0],[65,-85,0],[135,-65,.3],[160,-10,1.3],[125,45,2.1],[75,56,1.3],[52,28,.8],[22,26,.35],[0,60,.55],[-64,82,1.15],[-135,65,1.7],[-160,25,1.25],[-130,-3,.55],[-82,0,.2],[-64,-17,.4],[-67,-34,.48],[-100,-47,.7],[-130,-55,.35],[-148,-66,.2],[-147,-84,.1],[-127,-94,0],[-100,-91,0]];
export const TRACK_PROFILE=[[-9.15,-.045],[-7.74,-.045],[-7.60,.105],[-7.28,.105],[-7.1,0],[7.1,0],[7.28,.105],[7.60,.105],[7.74,-.045],[9.15,-.045]];
// Pure track queries, shared by AI, collision recovery and regression tests.
export const wrapIndex=(i,n)=>((i%n)+n)%n;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function createTrackQuery(samples, cell=24){
 const n=samples.length, grid=new Map(), segments=samples.map((a,i)=>{const b=samples[(i+1)%n],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1;return {a,b,dx,dz,len,nx:dz/len,nz:-dx/len};});
 const key=(x,z)=>`${x},${z}`;
 for(let i=0;i<n;i++){const {a,b}=segments[i];for(let x=Math.floor((Math.min(a.x,b.x)-cell)/cell);x<=Math.floor((Math.max(a.x,b.x)+cell)/cell);x++)for(let z=Math.floor((Math.min(a.z,b.z)-cell)/cell);z<=Math.floor((Math.max(a.z,b.z)+cell)/cell);z++){const k=key(x,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);}}
 function search(x,z,ids){let best=Infinity,index=0,f=0,px=0,pz=0;for(const i of ids){const s=segments[i],t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/(s.len*s.len),0,1),qx=s.a.x+t*s.dx,qz=s.a.z+t*s.dz,d=(x-qx)**2+(z-qz)**2;if(d<best){best=d;index=i;f=t;px=qx;pz=qz;}}const s=segments[index];return {u:(index+f)/n%1,index,distance:Math.sqrt(best),offset:(x-px)*s.nx+(z-pz)*s.nz,x:px,z:pz,y:s.a.y+(s.b.y-s.a.y)*f,nx:s.nx,nz:s.nz};}
 const all=segments.map((_,i)=>i);
 function local(x,z,hint,radius=16){const ids=[];for(let i=-radius;i<=radius;i++)ids.push(wrapIndex(hint+i,n));return search(x,z,ids);}
 function nearest(x,z){const ids=grid.get(key(Math.floor(x/cell),Math.floor(z/cell)));if(ids?.length){const loc=search(x,z,ids);if(loc.distance<=cell)return loc;}return search(x,z,all);}
 return {nearest,local};
}
// Limit the entire oriented chassis, not just its centre. Returned displacement
// is a last-resort correction after the physical contacts, never a steering aid.
export function barrierContact(loc,right,forward,halfWidth,halfLength,rail=9.15){
 const extent=Math.abs(right.x*loc.nx+right.z*loc.nz)*halfWidth+Math.abs(forward.x*loc.nx+forward.z*loc.nz)*halfLength;
 const limit=Math.max(.5,rail-.19-extent),side=Math.sign(loc.offset)||1,penetration=Math.abs(loc.offset)-limit;
 if(penetration<=0)return null;
 return {nx:loc.nx*side,nz:loc.nz*side,depth:penetration,limit};
}

export function buildTrackSurface(samples,normals,length,start,end,columns){const pos=[],uv=[],idx=[],k=columns.length,n=samples.length;for(let i=start;i<=end;i++){const j=i%n,p=samples[j],normal=normals[j];for(const [off,h] of columns){pos.push(p.x+normal.x*off,p.y+h,p.z+normal.z*off);uv.push((off-columns[0][0])/(columns.at(-1)[0]-columns[0][0]),i/n*length/4);}if(i<end)for(let q=0;q<k-1;q++){const a=(i-start)*k+q;idx.push(a,a+k,a+1,a+1,a+k,a+k+1);}}return {pos,uv,idx};}
