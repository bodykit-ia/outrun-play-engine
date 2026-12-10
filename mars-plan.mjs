// Mars mission: deterministic timeline, virtual distance and five-zone configuration.
export const DURATION=240, BOSS_START=198;
export const zones=["MARS SURFACE","CRATER RUN","COLONY RUINS","ALIEN BASE","SCORPION ARENA"];
export function zoneAt(t){return t<42?0:t<88?1:t<138?2:t<198?3:4}

export function distanceAt(t){const r=196,v0=13,v1=17;const f=x=>v0*x+(v1-v0)*x*x/(2*r);if(t<0)return t*v0;if(t<=r)return f(t);if(t<198){const u=t-r;return f(r)+v1*(u-u*u/4)}return f(r)+v1+(t-198)*v1}

export function timeAtDistance(s){if(s<0)return s/13;let a=0,b=260;for(let i=0;i<32;i++){const m=(a+b)/2;if(distanceAt(m)<s)a=m;else b=m}return(a+b)/2}

export function speedAt(t){return t<196?13+4*Math.max(0,t)/196:t<198?17*(1-(t-196)/2):0}

export function planEpisode(){
 const events=[],gaps=new Set();let hand=0,group=0;
 const strike=s=>["PUNCH","HOOK","UPPERCUT"].includes(s);
 function add(t,seq,trap,boss=false){group++;seq.forEach((type,i)=>{const prev=seq[i-1];if(i)t+=strike(type)&&strike(prev)?1.35:2.8;const gap=!boss&&type==="JUMP"&&trap==="platform";if(gap){const center=Math.round(distanceAt(t)/8)*8;t=timeAtDistance(center);gaps.add(center/8)}events.push({t,type,gap,trap:gap?"platform":trap, target:!boss&&strike(type)?["crate","drone","robot"][hand%3]:null,drone:!boss&&strike(type)&&hand%3===1,surprise:!boss&&(type==="DUCK"||type.startsWith("DODGE")),boss,group,size:seq.length,step:i+1,hand:strike(type)?(hand++%2?"RIGHT":"LEFT"):null,style:type,obj:null});});return t}
 const blocks=[
 [2.8,["JUMP","JUMP"],"meteor"],[11,["DODGE LEFT","DODGE RIGHT","DUCK"],"rover"],[23,["PUNCH","HOOK","UPPERCUT","PUNCH"],"cargo"],[33,["KNEES UP","JUMP","DODGE LEFT"],"meteor"],
 [44,["JUMP","JUMP"],"platform"],[54,["DODGE RIGHT","JUMP","SQUAT"],"platform"],[65,["PUNCH","UPPERCUT","HOOK","PUNCH","HOOK","UPPERCUT"],"cargo"],[77,["DODGE LEFT","LATERAL JUMP","DUCK"],"meteor"],
 [90,["DUCK","DODGE RIGHT","SQUAT"],"door"],[101,["PUNCH","HOOK","UPPERCUT","PUNCH"],"cargo"],[111,["STAR POSE","REACH UP"],"silhouette"],[120,["KNEES UP","DODGE LEFT","JUMP","DUCK"],"rover"],[133,["PUNCH","PUNCH"],"cargo"],
 [140,["DUCK","SQUAT","DODGE RIGHT"],"door"],[151,["JUMP","LATERAL JUMP","JUMP"],"platform"],[163,["STAR POSE","REACH UP"],"silhouette"],[173,["PUNCH","HOOK","UPPERCUT","PUNCH","HOOK","UPPERCUT"],"cargo"],[186,["DODGE LEFT","DUCK","DODGE RIGHT"],"door"],
 [200.8,["PUNCH","HOOK","UPPERCUT"],"claw",true],[207,["DUCK","DODGE LEFT"],"wave",true],[214,["PUNCH","UPPERCUT","HOOK","PUNCH"],"armor",true],[222,["DODGE RIGHT","DUCK"],"wave",true],[229,["PUNCH","HOOK","UPPERCUT","PUNCH","HOOK","UPPERCUT"],"core",true]];
 for(const [t,seq,trap,boss] of blocks)add(t,seq,trap,boss);
 return {events,gaps}
}
