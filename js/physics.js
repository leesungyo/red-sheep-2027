// A chip is a rigid capsule: a line segment swept by a circular end cap.
// Positions are CSS pixels, angles radians, and time seconds.
const clamp=(v,low,high)=>Math.max(low,Math.min(high,v));
const range=(min,max)=>min+Math.random()*(max-min);
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEP=1/120;
const PASSES=7;
const GRAVITY=1770;

function orient(b) {
  b.cos=Math.cos(b.angle);
  b.sin=Math.sin(b.angle);
  b.dx=b.cos*b.half;
  b.dy=b.sin*b.half;
  b.ex=Math.abs(b.dx)+b.r;
  b.ey=Math.abs(b.dy)+b.r;
}
function keepInside(b,width,height,roof=0) {
  b.x=clamp(b.x,b.ex,width-b.ex);
  b.y=clamp(b.y,roof+b.ey,height-b.ey);
}

// Find a closest pair of points on the two center segments. For parallel
// segments each end can independently support another chip in the pile.
function hit(a,b) {
  const x=b.x-a.x,y=b.y-a.y;
  if (Math.abs(x)>=a.ex+b.ex || Math.abs(y)>=a.ey+b.ey) return;
  const reach=a.r+b.r;
  let best=reach*reach,ax,ay,bx,by;
  for (let sign=-1;sign<=1;sign+=2) {
    const u=a.dx*sign,v=a.dy*sign;
    const t=clamp((u-x)*b.cos+(v-y)*b.sin,-b.half,b.half);
    const p=x+b.cos*t,q=y+b.sin*t;
    const d=(p-u)**2+(q-v)**2;
    if (d<best) {best=d;ax=u;ay=v;bx=p;by=q}
    const i=x+b.dx*sign,j=y+b.dy*sign;
    const s=clamp(i*a.cos+j*a.sin,-a.half,a.half);
    const k=s*a.cos,l=s*a.sin;
    const e=(k-i)**2+(l-j)**2;
    if (e<best) {best=e;ax=k;ay=l;bx=i;by=j}
  }
  if (ax===undefined) return;
  let d=Math.sqrt(best),nx,ny;
  if (d>.001) {nx=(bx-ax)/d;ny=(by-ay)/d}
  else {
    const len=Math.hypot(x,y);
    nx=len?x/len:0;ny=len?y/len:1;
  }
  return {nx,ny,x:a.x+ax+a.r*nx,y:a.y+ay+a.r*ny,depth:reach-d};
}

// Apply an impulse at the contact point. Off-center impacts spin the chip;
// friction at the same point lets angled chips lean against each other.
function solve(a,b,nx,ny,x,y,depth) {
  const ma=a.held?0:a.invMass, mb=b&&!b.held?b.invMass:0;
  if (!(ma+mb)) return;
  const ia=ma?a.invInertia:0, ib=mb?b.invInertia:0;
  const ax=x-a.x,ay=y-a.y,bx=b?x-b.x:0,by=b?y-b.y:0;
  const an=ax*ny-ay*nx,bn=bx*ny-by*nx;
  const k=ma+mb+ia*an*an+ib*bn*bn;
  const fix=.72*Math.max(depth-.045,0)/k;
  if (ma) {
    a.x-=nx*fix*ma;a.y-=ny*fix*ma;a.angle-=an*fix*ia;orient(a);
  }
  if (mb) {
    b.x+=nx*fix*mb;b.y+=ny*fix*mb;b.angle+=bn*fix*ib;orient(b);
  }
  const vx=a.vx-a.spin*ay-(b?b.vx-b.spin*by:0);
  const vy=a.vy+a.spin*ax-(b?b.vy+b.spin*bx:0);
  const closing=vx*nx+vy*ny;
  if (closing<=0) return;
  const normal=(closing>115?1.26:1)*closing/k;
  const at=ax*nx+ay*ny,bt=bx*nx+by*ny;
  const along=vy*nx-vx*ny-normal*(an*at*ia+bn*bt*ib);
  const friction=clamp(along/(ma+mb+ia*at*at+ib*bt*bt),-.3*normal,.3*normal);
  const jx=nx*normal-ny*friction,jy=ny*normal+nx*friction;
  if (ma) {
    a.vx-=ma*jx;a.vy-=ma*jy;a.spin-=ia*(an*normal+at*friction);
  }
  if (mb) {
    b.vx+=mb*jx;b.vy+=mb*jy;b.spin+=ib*(bn*normal+bt*friction);
  }
}
function walls(a,width,height,roof) {
  if (a.held) return;
  for(let end=-1;end<=1;end+=2) {
    const x=a.x+a.dx*end,y=a.y+a.dy*end;
    if(x<a.r) solve(a,null,-1,0,0,y,a.r-x);
    if(x>width-a.r) solve(a,null,1,0,width,y,x+a.r-width);
    if(y<roof+a.r) solve(a,null,0,-1,x,roof,roof+a.r-y);
    if(y>height-a.r) solve(a,null,0,1,x,height,y+a.r-height);
  }
}

// Pack a shuffled batch above the viewport at different angles and depths.
// All chips start falling together, with no columns, rows or fixed landing slots.
function pour(bodies,width) {
  const pile=[];
  const order=[...bodies];
  while(order.length) {
    const [b]=order.splice(Math.floor(Math.random()*order.length),1);
    b.angle=range(-1.55,1.55);
    b.spin=range(-5.2,5.2);
    orient(b);
    let bestY=-Infinity,bestX;
    for(let attempt=0;attempt<7;attempt++) {
      b.x=range(b.ex+2,width-b.ex-2);
      b.y=-b.ey-range(0,b.h*.86);
      for(let level=0;level<90 && pile.some(p=>hit(b,p));level++) b.y-=.37*b.h;
      if(b.y>bestY){bestX=b.x;bestY=b.y}
    }
    b.x=bestX;b.y=bestY;
    b.vx=range(-235,235)+(width/2-b.x)*.8;
    b.vy=range(235,525);
    b.held=false;b.dragged=false;
    pile.push(b);
  }
}
export class WishField {
  constructor(stage,items,lang,onSelect) {
    this.stage=stage;
    this.bodies=items.map(item=>{
      const el=document.createElement('button');
      el.className='chip';
      el.textContent=item[lang];
      el.type='button';
      el.setAttribute('aria-pressed','false');
      const b={el,id:item.id,held:false,dragged:false};
      el.addEventListener('click',event=>{
        if (!b.dragged || event.detail===0) onSelect(item.id);
        b.dragged=false;
      });
      this.drag(b);
      return b;
    });
    stage.replaceChildren(...this.bodies.map(b=>b.el));
    this.gx=0;this.gy=GRAVITY;
    this.resize();
    this.observer=new ResizeObserver(()=>{
      if (stage.clientWidth!==this.width || stage.clientHeight!==this.height) this.resize();
    });
    this.observer.observe(stage);
    this.tick=now=>{
      if (!this.active) return;
      this.lag+=Math.max(0,Math.min(.06,(now-this.previous)/1000));
      this.previous=now;
      while(this.lag>=STEP){
        this.step(STEP);
        this.lag-=STEP;
      }
      this.paint();
      const moving=this.bodies.some(b=>b.held||b.y<0||Math.abs(b.spin)>.65||Math.hypot(b.vx,b.vy)>28);
      if (this.elapsed<1.65 || now<this.wakeUntil || this.bodies.some(b=>b.held) || (moving && now<this.wakeUntil+1650)) {
        this.frame=requestAnimationFrame(this.tick);
      } else {
        for(const b of this.bodies) b.vx=b.vy=b.spin=0;
        this.frame=0;
      }
    };
    this.active=true;
    if(!this.quiet) this.wake();
  }
  wake() {
    this.wakeUntil=performance.now()+1750;
    if(!this.active || this.frame) return;
    this.lag=0;
    this.previous=performance.now();
    this.frame=requestAnimationFrame(this.tick);
  }
  resize() {
    const width=this.width=this.stage.clientWidth,height=this.height=this.stage.clientHeight;
    if(!width||!height) return;
    const measure=document.createElement('canvas').getContext('2d');
    const family=getComputedStyle(this.stage).fontFamily;
    const english=this.bodies.some(b=>b.el.textContent.length>4);
    // Reserve space for tumbling and the gaps that form between tilted labels.
    const area=width*height/this.bodies.length;
    const size=Math.min(76,Math.sqrt(area*(english ? .237 : .275)));
    this.elapsed=0;
    this.quiet=reduce();
    for (const b of this.bodies) {
      const h=Math.round(size*range(.94,1.06));
      const px=Math.max(14,Math.min(28,h*(english ? .37 : .427)));
      measure.font='800 '+px+'px '+family;
      const text=measure.measureText(b.el.textContent).width;
      const w=Math.round(clamp(text+h*.92,h*1.73,Math.min(width*.44,h*2.56)));
      b.w=w;b.h=h;b.r=h*.5;b.half=(w-h)*.5;
      b.invMass=size*size*1.8/(w*h);
      b.invInertia=12*b.invMass/(w*w+h*h);
      const fontSize=Math.min(px,px*(w-15)/Math.max(text,1));
      b.el.style.cssText='width:'+(w-1)+'px;height:'+(h-1)+'px;font-size:'+fontSize+'px';
    }
    pour(this.bodies,width);
    // Reduced motion shows a finished heap on the first paint.
    if(this.quiet) {
      for(let i=0;i<240;i++) this.step(STEP);
      for(const b of this.bodies) b.vx=b.vy=b.spin=0;
    }
    this.stage.style.clipPath='inset(-2px -5px -6px)';
    this.paint();
    if(!this.quiet) this.wake();
  }
  step(dt) {
    this.elapsed+=dt;
    const landed=this.elapsed>1.3,roof=landed?0:-10000;
    // Chips always pour down first, even on a phone lying flat.
    const gx=landed?this.gx:0,gy=landed?this.gy:GRAVITY;
    for(const b of this.bodies) {
      if (b.held) continue;
      b.vx=clamp((b.vx+gx*dt)*.998,-1500,1500);
      b.vy=clamp((b.vy+gy*dt)*.998,-1700,1700);
      b.spin=clamp(b.spin*.988,-11,11);
      b.angle+=b.spin*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      orient(b);
    }
    for(let pass=0;pass<PASSES;pass++) {
      for(let i=0;i<this.bodies.length;i++){
        const a=this.bodies[i];
        for(let j=i+1;j<this.bodies.length;j++){
          const b=this.bodies[j],c=hit(a,b);
          if(c) solve(a,b,c.nx,c.ny,c.x,c.y,c.depth);
        }
        walls(a,this.width,this.height,roof);
      }
    }
    for(const b of this.bodies) {
      keepInside(b,this.width,this.height,roof);
      // Pointer impulses last one step. A held chip at rest is a fixed support.
      if (b.held) b.vx=b.vy=b.spin=0;
    }
  }
  paint() {
    for(const b of this.bodies) {
      // The label is printed on the chip, so it turns with it and may land upside down.
      b.el.style.transform='translate3d('+(b.x-b.w/2).toFixed(2)+'px,'+(b.y-b.h/2).toFixed(2)+'px,0) rotate('+b.angle.toFixed(4)+'rad)';
    }
  }
  drag(b) {
    const el=b.el;
    let hold=null;
    el.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return;
      b.dragged=false;
      hold={angle:b.angle,pointer:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,bx:b.x,by:b.y};
      el.setPointerCapture(e.pointerId);el.style.zIndex=3;
    };
    el.onpointermove=e=>{
      if (!hold||e.pointerId!==hold.pointer) return;
      const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
      if (!b.dragged && Math.hypot(dx,dy)<7) return;
      b.dragged=true;b.held=true;
      const lastX=b.x,lastY=b.y;
      b.x=hold.bx+dx;b.y=hold.by+dy;
      b.angle=hold.angle+clamp(dx*.003,-.52,.52);
      orient(b);keepInside(b,this.width,this.height);
      const dt=Math.max(.01,(e.timeStamp-hold.t)/1000);
      b.vx=clamp((b.x-lastX)/dt,-1150,1150);
      b.vy=clamp((b.y-lastY)/dt,-1150,1150);
      b.spin=clamp(b.vx*.006,-7,7);
      Object.assign(hold,{t:e.timeStamp,vx:b.vx,vy:b.vy,spin:b.spin});this.wake();
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if (!hold||e.pointerId!==hold.pointer) return;
      if(b.held){
        if(e.timeStamp-hold.t>90 || this.quiet) b.vx=b.vy=b.spin=0;
        else {b.vx=hold.vx;b.vy=hold.vy;b.spin=hold.spin}
      }
      const thrown=b.held;
      b.held=false;hold=null;el.style.zIndex='';
      if(thrown) this.wake();
    };
  }
  select(ids) {
    this.bodies.forEach(b=>b.el.setAttribute('aria-pressed',String(ids.includes(b.id))));
  }
  gravity(x,y) {
    this.gx=x;this.gy=y;this.wake();
  }
  destroy() {
    this.active=false;cancelAnimationFrame(this.frame);this.observer.disconnect();
    this.stage.replaceChildren();
  }
}

// iOS only grants motion access from inside a tap, so call this in a click handler.
export async function allowMotion() {
  const api=window.DeviceOrientationEvent;
  try {await api?.requestPermission?.()} catch {/* Chips still respond to touch. */}
}

// Tilt is always on. Without a sensor or permission, gravity simply points down.
export class Tilt {
  constructor(field) {this.field=field}
  start() {
    if (this.listener || !this.field.active || this.field.quiet) return;
    this.listener=e=>{
      if (e.gamma==null || e.beta==null) return;
      const angle=(screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
      // The part of real gravity that lies in the screen. Near upright, gamma jumps
      // but cos(beta) is close to zero, so the pull stays steady.
      const beta=e.beta*Math.PI/180,gamma=e.gamma*Math.PI/180;
      const right=Math.cos(beta)*Math.sin(gamma),down=Math.sin(beta);
      const x=right*Math.cos(angle)+down*Math.sin(angle);
      const y=down*Math.cos(angle)-right*Math.sin(angle);
      const p=this.pull??={x,y};
      p.x+=(x-p.x)*.25;p.y+=(y-p.y)*.25;
      // Ignore hand tremor so a phone held still lets the chips rest.
      if (this.sent && Math.hypot(p.x-this.sent.x,p.y-this.sent.y)<.03) return;
      this.sent={...p};
      // Chips fill the stage width and interlock, so sideways pull gets a boost.
      this.field.gravity(p.x*GRAVITY*1.8,p.y*GRAVITY);
    };
    window.addEventListener('deviceorientation',this.listener);
  }
  stop() {
    if (this.listener) window.removeEventListener('deviceorientation',this.listener);
    this.listener=this.pull=this.sent=null;
  }
}
