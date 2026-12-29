// Pill bodies are horizontal capsules. Collision resolution uses the shortest
// distance between their two center segments, so the round ends slide past.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function contact(a,b) {
  const radius=(a.h+b.h)*.5;
  const dy=b.y-a.y;
  if (Math.abs(dy)>=radius || Math.abs(b.x-a.x)>=(a.w+b.w)/2) return;
  const dx=Math.sign(b.x-a.x)*Math.max(0,Math.abs(b.x-a.x)-(a.w+b.w)/2+radius);
  const d=Math.hypot(dx,dy);
  if (d>=radius) return;
  const nx=d?dx/d:0, ny=d?dy/d:1;
  const wa=a.held?0:b.held?1:.5, wb=b.held?0:a.held?1:.5;
  const depth=radius-d;
  const impulse=Math.min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*1.21;
  a.x-=nx*depth*wa; a.y-=ny*depth*wa;
  b.x+=nx*depth*wb; b.y+=ny*depth*wb;
  a.vx+=nx*impulse*wa; a.vy+=ny*impulse*wa;
  b.vx-=nx*impulse*wb; b.vy-=ny*impulse*wb;
}
function bounds(b,width,height,roof) {
  const x=clamp(b.x,b.w/2,width-b.w/2), y=clamp(b.y,roof+b.h/2,height-b.h/2);
  if (b.x!==x) b.vx*=-.35;
  if (b.y!==y) {b.vy=Math.abs(b.vy)>48 ? b.vy*-.25 : 0;b.vx*=.91}
  b.x=x;b.y=y;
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
    this.gx=0;this.gy=1550;
    this.resize();
    this.observer=new ResizeObserver(()=>{
      if (stage.clientWidth!==this.width || stage.clientHeight!==this.height) this.resize();
    });
    this.observer.observe(stage);
    this.tick=now=>{
      if (!this.active) return;
      const dt=Math.max(0,Math.min(.032,(now-this.previous)/1000));
      this.previous=now;
      for(let i=0;i<3;i++) this.step(dt/3,now);
      this.paint();
      if (now<this.wakeUntil || this.bodies.some(b=>b.held || b.y<0 || Math.hypot(b.vx,b.vy)>38)) {
        this.frame=requestAnimationFrame(this.tick);
      } else this.frame=0;
    };
    this.active=true;
    this.wake();
  }
  wake() {
    this.wakeUntil=performance.now()+2300;
    if (!this.active||this.frame) return;
    this.previous=performance.now();
    this.frame=requestAnimationFrame(this.tick);
  }
  resize() {
    const width=this.width=this.stage.clientWidth,height=this.height=this.stage.clientHeight;
    if (!width||!height) return;
    const amount=this.bodies.length;
    const longest=Math.max(...this.bodies.map(b=>b.el.textContent.length));
    const english=longest>4;
    const columns=clamp(Math.floor(width/(english?115:91)),3,6);
    const rows=Math.ceil(amount/columns);
    const slot=width/columns;
    const h=Math.floor(Math.min(70,height/(rows+.38),slot*.61));
    const px=Math.min(28,h*.429,(slot-10)/(english?5.05:2.95));
    const scale=document.createElement('canvas').getContext('2d');
    scale.font='800 '+px+'px '+getComputedStyle(this.stage).fontFamily;
    this.start=performance.now();
    this.quiet=reduce();
    this.bodies.forEach((b,i)=>{
      const col=i%columns,row=Math.floor(i/columns);
      const textWidth=scale.measureText(b.el.textContent).width;
      const w=Math.floor(clamp(textWidth+h*.78,slot*.67,slot-2));
      b.h=h;b.w=w;
      // Keep long translated labels clear of the rounded border.
      const fontSize=Math.min(px,px*(w-14)/Math.max(textWidth,1));
      b.el.style.cssText='width:'+(w-1)+'px;height:'+(h-1)+'px;font-size:'+fontSize+'px';
      b.x=slot*(col+.5);
      b.y=this.quiet?height-h*(row+.5):-h*(row*1.23+1.1)-Math.random()*.15*h;
      b.vx=this.quiet?0:(Math.random()-.5)*380;
      b.vy=this.quiet?0:60+Math.random()*100;
      b.held=false;
      b.rotation=(Math.random()-.5)*6;
    });
    this.stage.style.clipPath='inset(-1px -5px -6px)';
    this.paint();this.wake();
  }
  step(dt,now) {
    for (const b of this.bodies) {
      if (b.held) continue;
      b.vx=(b.vx+this.gx*dt)*.992;
      b.vy=(b.vy+this.gy*dt)*.997;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
    }
    const roof=now-this.start>1300?0:-10000;
    for (let pass=0;pass<6;pass++) {
      this.bodies.forEach((a,i)=>{
        for (let j=i+1;j<this.bodies.length;j++) contact(a,this.bodies[j]);
        bounds(a,this.width,this.height,roof);
      });
    }
  }
  paint() {
    for (const b of this.bodies) {
      const angle=this.quiet?0:b.held?clamp(b.vx*.015,-14,14):b.rotation;
      b.el.style.transform='translate3d('+(b.x-b.w/2).toFixed(1)+'px,'+(b.y-b.h/2).toFixed(1)+'px,0) rotate('+angle+'deg)';
    }
  }
  drag(b) {
    const el=b.el;
    let hold=null;
    el.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return;
      b.held=true;b.dragged=false;b.vx=0;b.vy=0;
      hold={pointer:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,bx:b.x,by:b.y};
      el.setPointerCapture(e.pointerId);el.style.zIndex=3;this.wake();
    };
    el.onpointermove=e=>{
      if (!hold||e.pointerId!==hold.pointer) return;
      const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
      if (!b.dragged && Math.hypot(dx,dy)<7) return;
      b.dragged=true;
      const lastX=b.x,lastY=b.y;
      b.x=hold.bx+dx;b.y=hold.by+dy;
      bounds(b,this.width,this.height,0);
      const dt=Math.max(.01,(e.timeStamp-hold.t)/1000);
      b.vx=clamp((b.x-lastX)/dt,-1150,1150);
      b.vy=clamp((b.y-lastY)/dt,-1150,1150);
      hold.t=e.timeStamp; this.wake();
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if (!hold||e.pointerId!==hold.pointer) return;
      if (e.timeStamp-hold.t>90 || this.quiet) b.vx=b.vy=0;
      b.held=false;hold=null;el.style.zIndex='';this.wake();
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

// On iOS the permission request must happen inside the button click.
export class Tilt {
  constructor(field,notify,mark) {Object.assign(this,{field,notify,mark})}
  async toggle() {
    if (this.listener) return this.stop();
    const api=window.DeviceOrientationEvent;
    if (!api || !window.isSecureContext) return this.notify('unavailable');
    try {
      if (typeof api.requestPermission==='function' && await api.requestPermission()!=='granted') {
        this.notify('denied');return;
      }
      if (!this.field.active) return;
      this.listener=e=>{
        if (e.gamma==null || e.beta==null) return;
        clearTimeout(this.guard);
        const angle=(screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
        const x=e.gamma*Math.cos(angle)+e.beta*Math.sin(angle);
        const y=e.beta*Math.cos(angle)-e.gamma*Math.sin(angle);
        this.field.gravity(clamp(x*52,-1650,1650),clamp(660+y*43,-1650,1750));
      };
      this.guard=setTimeout(()=>{this.stop();this.notify('unavailable')},2300);
      window.addEventListener('deviceorientation',this.listener);this.mark(true);
    } catch {this.notify('denied')}
  }
  stop() {
    clearTimeout(this.guard);
    if (this.listener) window.removeEventListener('deviceorientation',this.listener);
    this.listener=null;this.field.gravity(0,1550);this.mark(false);
  }
}

