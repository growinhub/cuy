// Render-only smoothing and opponent tuning. Physics and player stats stay unchanged.
export const dampFactor=(rate,dt)=>1-Math.exp(-rate*Math.max(0,dt));
export const dampAngle=(from,to,rate,dt)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*dampFactor(rate,dt);
export const interpolationAlpha=(accumulator,step)=>Math.max(0,Math.min(1,accumulator/step));
export const AI_PROFILES=Object.freeze({
 rookie:Object.freeze({pace:.90,power:1.10,grip:1.04,brake:1.06,boost:false}),
 pro:Object.freeze({pace:1.12,power:1.20,grip:1.08,brake:1.12,boost:true}),
 legend:Object.freeze({pace:1.27,power:1.30,grip:1.12,brake:1.18,boost:true})
});
export const aiProfile=level=>AI_PROFILES[level]??AI_PROFILES.pro;
export function opponentTargetSpeed(curvature,profile,traffic,variation,maxSpeed){
 // Preserve curvature-aware braking and cap pace at the car's ordinary top speed.
 const base=Math.max(11,Math.min(45,Math.sqrt(6.6/Math.max(.003,curvature))));
 return Math.min(maxSpeed*.98,base*profile.pace*traffic*variation);
}
