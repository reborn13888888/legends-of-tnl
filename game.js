const c=document.getElementById('c'),x=c.getContext('2d');
const start=document.getElementById('start'),game=document.getElementById('game');
const hpEl=document.getElementById('hp'),lvEl=document.getElementById('lv'),expEl=document.getElementById('exp'),msg=document.getElementById('msg');
const joy=document.getElementById('joy'),stick=document.getElementById('stick'),atk=document.getElementById('atk'),restart=document.getElementById('restart');
let DPR=1,W=0,H=0,run=false,last=0,flash=0,msgTime=0;
const world={w:1600,h:1000};
const p={x:800,y:520,r:18,spd:220,hp:100,max:100,lv:1,exp:0,need:100,cd:0,fx:1,fy:0};
let enemies=[],parts=[],keys=new Set(),j={on:false,id:null,dx:0,dy:0};
const buildings=[
{x:110,y:110,w:340,h:175,t:'The NoNameLess Records'},
{x:1150,y:110,w:340,h:175,t:'CIANTANG CAFE'},
{x:120,y:715,w:330,h:160,t:'KIYORA HOUSE'},
{x:1150,y:715,w:340,h:160,t:'GALLERY'},
{x:710,y:420,w:180,h:180,t:'FOUNTAIN'}
];
function size(){DPR=devicePixelRatio||1;W=innerWidth;H=innerHeight;c.width=W*DPR;c.height=H*DPR;x.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',size);size();
document.getElementById('startBtn').onclick=()=>{start.classList.add('hide');game.classList.remove('hide');reset();run=true;last=performance.now();requestAnimationFrame(loop)};
restart.onclick=reset;
function reset(){p.x=800;p.y=520;p.hp=p.max=100;p.lv=1;p.exp=0;p.need=100;p.cd=0;p.fx=1;p.fy=0;enemies=[E(520,360,'Noise'),E(1060,640,'Static'),E(820,760,'Echo')];parts=[];restart.classList.add('hide');say('TNL Plaza 已啟動。Noise 正在靠近。',2200)}
function E(x,y,t){return{x,y,t,r:17,hp:45,max:45,spd:84+Math.random()*26,hit:0,dead:false}}
function say(t,ms=1600){msg.textContent=t;msg.classList.remove('hide');msgTime=ms}
function loop(now){let dt=Math.min((now-last)/1000,.033);last=now;update(dt);draw();if(run)requestAnimationFrame(loop)}
function update(dt){if(msgTime>0){msgTime-=dt*1000;if(msgTime<=0)msg.classList.add('hide')}if(p.hp<=0){ui();return}if(p.cd>0)p.cd-=dt;if(flash>0)flash-=dt;let mx=j.dx,my=j.dy;if(keys.has('ArrowLeft')||keys.has('KeyA'))mx--;if(keys.has('ArrowRight')||keys.has('KeyD'))mx++;if(keys.has('ArrowUp')||keys.has('KeyW'))my--;if(keys.has('ArrowDown')||keys.has('KeyS'))my++;let l=Math.hypot(mx,my);if(l>.12){mx/=Math.max(1,l);my/=Math.max(1,l);p.fx=mx;p.fy=my;move(p,mx*p.spd*dt,my*p.spd*dt)}for(const e of enemies){if(e.dead)continue;if(e.hit>0)e.hit-=dt;let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d<430&&d>0)move(e,dx/d*e.spd*dt,dy/d*e.spd*dt);if(d<p.r+e.r+2){p.hp-=18*dt;if(p.hp<=0){p.hp=0;say('SIGNAL LOST — 請重新開始。',999999);restart.classList.remove('hide')}}}for(const q of parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}parts=parts.filter(q=>q.life>0);ui()}
function ui(){hpEl.textContent=Math.ceil(p.hp);lvEl.textContent=p.lv;expEl.textContent=p.exp}
function move(o,dx,dy){let ox=o.x,oy=o.y;o.x=clamp(o.x+dx,o.r,world.w-o.r);if(hitObs(o))o.x=ox;o.y=clamp(o.y+dy,o.r,world.h-o.r);if(hitObs(o))o.y=oy}
function hitObs(o){return buildings.some(b=>o.x+o.r>b.x&&o.x-o.r<b.x+b.w&&o.y+o.r>b.y&&o.y-o.r<b.y+b.h)}
function attack(){if(p.hp<=0||p.cd>0)return;p.cd=.35;flash=.13;let ax=p.x+p.fx*76,ay=p.y+p.fy*76,hit=false;for(const e of enemies){if(e.dead)continue;if(Math.hypot(e.x-ax,e.y-ay)<58){e.hp-=28;e.hit=.16;hit=true;spark(e.x,e.y,'#f5f1e8',14);if(e.hp<=0){e.dead=true;gain(35);say(e.t+' 已靜音。EXP +35')}}}if(!hit)spark(ax,ay,'#c9b37e',5)}
function gain(n){p.exp+=n;while(p.exp>=p.need){p.exp-=p.need;p.lv++;p.need=Math.floor(p.need*1.28);p.max+=12;p.hp=p.max;say('LEVEL '+p.lv+' — 訊號增幅完成。',1800)}}
function spark(px,py,col,n){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=50+Math.random()*130;parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.25+Math.random()*.25,col,size:2+Math.random()*3})}}
atk.addEventListener('touchstart',e=>{e.preventDefault();attack()},{passive:false});atk.onmousedown=attack;
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space')attack()});addEventListener('keyup',e=>keys.delete(e.code));
function jp(e){let t=e.changedTouches?e.changedTouches[0]:e;return{x:t.clientX,y:t.clientY,id:t.identifier??'m'}}
function js(e){e.preventDefault();let a=jp(e);j.on=true;j.id=a.id;ju(a.x,a.y)}
function jm(e){if(!j.on)return;e.preventDefault();let arr=e.changedTouches?[...e.changedTouches]:[e],t=arr.find(v=>(v.identifier??'m')===j.id);if(t)ju(t.clientX,t.clientY)}
function je(e){if(!j.on)return;e.preventDefault();j.on=false;j.dx=j.dy=0;stick.style.transform='translate(0,0)'}
function ju(px,py){let r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,m=r.width*.32,dx=px-cx,dy=py-cy,l=Math.hypot(dx,dy);if(l>m){dx=dx/l*m;dy=dy/l*m}j.dx=dx/m;j.dy=dy/m;stick.style.transform=`translate(${dx}px,${dy}px)`}
joy.addEventListener('touchstart',js,{passive:false});joy.addEventListener('touchmove',jm,{passive:false});joy.addEventListener('touchend',je,{passive:false});joy.addEventListener('touchcancel',je,{passive:false});joy.onmousedown=js;addEventListener('mousemove',jm);addEventListener('mouseup',je);document.body.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
function draw(){let cx=clamp(p.x-W/2,0,world.w-W),cy=clamp(p.y-H/2,0,world.h-H);x.clearRect(0,0,W,H);x.save();x.translate(-cx,-cy);map();bld();enemy();player();if(flash>0)arc();particle();x.restore();vig()}
function map(){x.fillStyle='#0b0d10';x.fillRect(0,0,world.w,world.h);grid(40,'rgba(245,241,232,.035)');grid(160,'rgba(201,179,126,.055)');x.fillStyle='rgba(201,179,126,.075)';rr(520,290,560,420,30);x.fill();x.strokeStyle='rgba(201,179,126,.24)';x.lineWidth=2;rr(520,290,560,420,30);x.stroke();x.fillStyle='rgba(245,241,232,.06)';x.beginPath();x.arc(800,510,92,0,7);x.fill();x.strokeStyle='rgba(201,179,126,.38)';x.lineWidth=3;x.beginPath();x.arc(800,510,88,0,7);x.stroke();x.fillStyle='#c9b37e';x.font='700 22px Arial';x.textAlign='center';x.fillText('TNL PLAZA',800,340)}
function grid(s,col){x.strokeStyle=col;x.lineWidth=1;for(let i=0;i<=world.w;i+=s){x.beginPath();x.moveTo(i,0);x.lineTo(i,world.h);x.stroke()}for(let i=0;i<=world.h;i+=s){x.beginPath();x.moveTo(0,i);x.lineTo(world.w,i);x.stroke()}}
function bld(){for(const b of buildings){x.fillStyle='#15181d';rr(b.x,b.y,b.w,b.h,18);x.fill();x.strokeStyle='rgba(201,179,126,.28)';x.lineWidth=2;rr(b.x,b.y,b.w,b.h,18);x.stroke();x.fillStyle='#f5f1e8';x.font='700 15px Arial';x.textAlign='center';x.fillText(b.t,b.x+b.w/2,b.y+b.h/2+5);x.fillStyle='rgba(201,179,126,.14)';x.fillRect(b.x+22,b.y+b.h-24,b.w-44,4)}}
function player(){x.save();x.translate(p.x,p.y);x.fillStyle='#050608';x.beginPath();x.arc(0,0,22,0,7);x.fill();x.strokeStyle='#f5f1e8';x.lineWidth=2;x.beginPath();x.arc(0,0,19,0,7);x.stroke();x.fillStyle='#c9b37e';x.beginPath();x.arc(p.fx*10,p.fy*10,4,0,7);x.fill();x.restore()}
function enemy(){for(const e of enemies){if(e.dead)continue;x.save();x.translate(e.x,e.y);x.fillStyle=e.hit>0?'#f5f1e8':'#2b2f37';x.beginPath();x.arc(0,0,e.r+5,0,7);x.fill();x.strokeStyle='#c9b37e';x.lineWidth=1.5;x.beginPath();x.arc(0,0,e.r+8,0,7);x.stroke();x.fillStyle='#f5f1e8';x.font='10px Arial';x.textAlign='center';x.fillText(e.t,0,-28);x.fillStyle='rgba(245,241,232,.18)';x.fillRect(-22,24,44,4);x.fillStyle='#c9b37e';x.fillRect(-22,24,44*(e.hp/e.max),4);x.restore()}}
function arc(){let ax=p.x+p.fx*76,ay=p.y+p.fy*76;x.strokeStyle='rgba(201,179,126,.86)';x.lineWidth=5;x.beginPath();x.arc(ax,ay,46,0,7);x.stroke()}
function particle(){for(const q of parts){x.globalAlpha=Math.max(0,q.life*3);x.fillStyle=q.col;x.beginPath();x.arc(q.x,q.y,q.size,0,7);x.fill();x.globalAlpha=1}}
function vig(){let g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.46)');x.fillStyle=g;x.fillRect(0,0,W,H)}
function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
