'use strict';
const $ = s => document.querySelector(s);
const projects = [...document.querySelectorAll('article')];
const filters = $('#filters');
filters.hidden = false;
function selectGroup(name) {
  for (const b of filters.children) b.setAttribute('aria-pressed', b.textContent === name);
  for (const p of projects) p.hidden = !(name === 'All' || p.dataset.group === name || (name === 'Ruby' && p.querySelector('small').textContent.includes('Ruby')));
}
for (const b of filters.children) b.onclick = () => selectGroup(b.textContent);
function revealProject() {
  const target = projects.find(p => '#' + p.id === location.hash);
  if (target && target.hidden) { selectGroup('All'); target.scrollIntoView(); }
}
window.addEventListener('hashchange', revealProject);
$('aside a').addEventListener('click', () => selectGroup('All'));

// This command palette accepts only local navigation and curated links.
const shell = $('dialog'), input = $('#command'), log = $('#log');
const historyItems = [];
let pointer = 0;
const names = projects.map(p => p.dataset.name);
const commands = ['help','ls','whoami','clear','exit','about','contributions','inspect','open','demo'];
function print(text, href) {
  const line = document.createElement(href ? 'a' : 'span');
  line.textContent = text;
  if (href) line.href = href;
  log.append('\n', line);
  log.scrollTop = log.scrollHeight;
}
function go(id) {
  shell.close();
  selectGroup('All');
  location.hash = id;
  document.getElementById(id).scrollIntoView();
}
$('#launch').hidden = false;
$('#launch').onclick = () => { shell.showModal(); input.focus(); };
$('#close').onclick = () => shell.close();
document.addEventListener('keydown', e => {
  if (e.key === '/' && !shell.open && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); $('#launch').click();
  }
});
input.onkeydown = e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    pointer = Math.max(0, Math.min(historyItems.length,pointer + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = historyItems[pointer] || '';
  }
  if (e.key === 'Tab' && !e.shiftKey && input.value) {
    const parts = input.value.toLowerCase().split(/\s+/);
    const matches = (parts.length === 1 ? commands : names).filter(n => n.startsWith(parts.at(-1)));
    if (matches.length === 1 && parts.at(-1) !== matches[0]) {
      e.preventDefault(); parts[parts.length-1] = matches[0]; input.value = parts.join(' ');
    }
  }
};
$('form').onsubmit = e => {
  e.preventDefault();
  const raw = input.value.trim().toLowerCase();
  if (!raw) return;
  input.value = ''; historyItems.push(raw); pointer = historyItems.length;
  print('~ $ ' + raw);
  const [cmd,arg] = raw.split(/\s+/);
  const project = projects.find(p => p.dataset.name === arg);
  if (cmd === 'help') print('ls                  List projects\ninspect NAME        Read a summary\nopen NAME           Jump to the project\ndemo NAME           Show the main link\nabout / contributions / whoami / clear / exit\nTab completes names. ↑ ↓ recall commands.');
  else if (cmd === 'ls') print(names.join('  '));
  else if (cmd === 'whoami') print('@ichelema','https://github.com/ichelema');
  else if (cmd === 'clear') log.textContent = '';
  else if (cmd === 'exit') shell.close();
  else if (['about','contributions'].includes(cmd)) go(cmd);
  else if (!['inspect','open','demo'].includes(cmd)) print('Unknown command. Try help.');
  else if (!project) print('Choose a project: ' + names.join(', '));
  else if (cmd === 'open') go(project.id);
  else {
    if (cmd === 'inspect') print(project.querySelector('p').textContent);
    const a = project.querySelector('.links a');
    print(a.textContent, a.href);
  }
};
print('Projects: ' + names.join('  '));
print('Try: inspect ratacharm');

// Render a seeded contour landscape once, without an animation loop.
const ctx = $('canvas').getContext('2d');
function landscape(seed, scene = 0) {
  const rnd = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const {sin,cos,exp,PI} = Math;
  // Keep the original cover on first load. Alternate sky positions so
  // consecutive clicks are visibly different even with similar random seeds.
  const cx = scene ? [274, 168, 382][scene % 3] + rnd()*42 - 21 : 338;
  const radius = scene ? 64 + 36*rnd() : 101;
  const cy = scene ? radius + 38 + rnd()*42 : 146;
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,550,440);
  const sky = ctx.createRadialGradient(cx,cy+34,4,cx,cy+34,255);
  sky.addColorStop(0,'#384b76'); sky.addColorStop(1,'#19233000');
  ctx.fillStyle = sky;ctx.fillRect(0,0,550,440);
  for(let i=0;i<420;i++){
    const x=rnd()*550,y=rnd()*260,s=rnd()**5*1.6+.45;
    ctx.fillStyle='rgba(201,222,255,'+(.18+rnd()*.65)+')';ctx.fillRect(x,y,s,s);
    if(i%36===0){ctx.fillRect(x-3,y,7,1);ctx.fillRect(x,y-3,1,7);}
  }
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,radius,0,2*PI);ctx.clip();
  const sun=ctx.createLinearGradient(0,cy-radius,0,cy+radius);
  sun.addColorStop(0,'#deefff');sun.addColorStop(.55,'#93b8f1');sun.addColorStop(1,'#9d79d6');
  ctx.fillStyle=sun;
  for(let y=cy-radius-1;y<cy+radius+1;y+=5)
    ctx.fillRect(cx-radius,y,2*radius,5-Math.max(0,(y-cy)/radius+.55)*2.3);
  ctx.restore();
  const phase=rnd()*2, bump=n=>exp(-n*n);
  // Each ridge drifts sideways with depth. Give the tallest peak
  // a clear silhouette opposite the sun.
  const count = 2 + Math.floor(rnd()*3);
  const ridges = scene ? Array.from({length:count}, (_,i) => ({
    center:(i+.3+.4*rnd())/count, width:.105+.105*rnd(),
    height:58+50*rnd(), depth:.16+.35*rnd(), drift:rnd()*.44-.22
  })) : [];
  if(scene) ridges[cx < 275 ? count-1 : 0].height = 125 + 32*rnd();
  const offset = scene ? rnd()*2*PI : 0;
  const wire=ctx.createLinearGradient(0,142,0,410);
  wire.addColorStop(0,'#a1d4ff');
  wire.addColorStop(.42,'#63cdcf');
  wire.addColorStop(.8,'#719cd6');
  wire.addColorStop(1,'#39506d');
  for(let i=0;i<84;i++){
    const z=i/83;
    ctx.beginPath();ctx.moveTo(-2,445);
    for(let x=-2;x<=554;x+=2){
      const u=x/550;
      const h=scene
        ? ridges.reduce((sum,r) => sum + r.height *
            bump((u-r.center-r.drift*(z-r.depth))/r.width) *
            bump((z-r.depth)/.29),0)
        : 102*bump((u-.29-.12*z)/.157)*bump((z-.25)/.29)
        +90*bump((u-.86+.2*z)/.19)*bump((z-.41)/.31)
        +43*bump((u-.52)/.36)*bump((z-.7)/.24);
      const n=sin(u*19+z*6+phase)*12+cos(u*33-z*9+offset)*7+sin(62*u+z*15-offset)*4+sin(u*140+z*22)*2+sin(x*.76+z*13)*.75;
      const y=222+z*206-h+n*(1.4-z)*(.45+h/95)+sin(u*9-z*5+offset)*13;
      ctx.lineTo(x,y);
    }
    ctx.lineTo(554,445);ctx.fillStyle='#192330';ctx.fill();
    ctx.strokeStyle=wire;ctx.globalAlpha=.42+.55*bump((z-.4)/.37);
    ctx.lineWidth=.9;ctx.stroke();ctx.globalAlpha=1;
  }
  const fade=ctx.createLinearGradient(0,0,550,0);
  fade.addColorStop(0,'#192330');fade.addColorStop(.12,'#19233000');fade.addColorStop(.9,'#19233000');fade.addColorStop(1,'#192330');
  ctx.fillStyle=fade;ctx.fillRect(0,0,550,445);
  const base=ctx.createLinearGradient(0,370,0,440);
  base.addColorStop(0,'#19233000');base.addColorStop(1,'#192330');
  ctx.fillStyle=base;ctx.fillRect(0,370,550,70);
}

// A new subject on each click. Each renderer works in 550 × 440 units.
function illustration(seed, draw) {
  const rand = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const c=ctx, {PI,sin,cos}=Math, tau=2*PI;
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const colors=['#63cdcf','#91bbff','#ad94ec','#cfeaff'];
  function path(points,color,width=1,fill=false) {
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.fillStyle=color;c.fill();}
    else{c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  }
  function dot(x,y,r,color) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function sky(n) {
    for(let i=0;i<n;i++){
      const x=rand()*550,y=rand()*440;
      dot(x,y,.2+rand()**5,pick(colors)+'99');
      if(i%70===0){
        glow(x,y,9,'#8dcfff66');
        path([[x-3,y],[x+3,y]],'#d5ffffaa',.6);
        path([[x,y-4],[x,y+4]],'#d5ffffaa',.6);
      }
    }
  }
  c.save();
  c.setTransform(2,0,0,2,0,0);
  c.clearRect(0,0,550,440);
  c.fillStyle='#192330';c.fillRect(0,0,550,440);
  c.lineJoin='round';
  draw({c,rand,pick,colors,PI,sin,cos,tau,path,dot,glow,sky});
  c.restore();
}

function city({c,rand,pick,colors,sin,path,dot,glow,sky}) {
  const focus=165+rand()*220;
  glow(focus,225,230,'#7864daaa');glow(290,280,230,'#47c6d9aa');sky(240);
  function tower(x,w,h,layer){
    const y=290-h, color=pick(colors);
    c.fillStyle=['#354571','#233756','#101e33'][layer];
    c.fillRect(x,y,w,h);
    c.fillStyle=color+'77';c.fillRect(x,y,w,1);c.fillRect(x,y,1,h);
    if(rand()<.4){
      const a=x+w*.6,b=y-8-rand()*24;
      path([[a,y],[a,b]],color,.65);dot(a,b,1.3,'#ffb3da');glow(a,b,6,'#f1a4ff99');
    }
    const strip=rand()<.25;
    for(let p=y+4;p<287;p+=4)for(let q=x+3;q<x+w-3;q+=4){
      if(rand()<.46)continue;
      c.fillStyle=color+(rand()<.48?'55':'d0');
      c.fillRect(q,p,strip?w-6:1.9,1.3);
      if(strip)break;
    }
  }
  for(let l=0;l<3;l++)for(let x=0;x<550;){
    const w=9+rand()*18+l*4;
    const h=(.38+.62*sin(x/550*Math.PI))*(50+rand()*[94,153,62][l]);
    tower(x,w,h,l);x+=w+rand()*3;
    if(l===1&&x>focus&&x<focus+w+3){
      tower(focus-8,16,233,2);tower(focus-13,26,202,2);tower(focus-20,40,162,2);
    }
  }
  // Reflect narrow strips from the finished skyline, distorted by ripples.
  c.fillStyle='#101d31';c.fillRect(0,290,550,150);
  for(let j=0;j<148;j++){
    c.globalAlpha=.78*(1-j/155);
    const dx=(rand()-.5)*(7+j*.42);
    c.drawImage(c.canvas,0,574-3*j,1100,2,dx,290+j,550,1);
  }
  c.globalAlpha=1;
  for(let i=0;i<980;i++){
    const y=290+rand()*125;
    c.fillStyle=pick(colors)+(rand()>.92?'99':'33');
    c.fillRect(rand()*550,y,2+rand()*17,.55);
  }
  path([[0,290],[550,290]],'#96f2ff',1);
}

function orbit({c,rand,pick,colors,sin,cos,tau,path,dot,glow,sky}){
  sky(800);c.translate(275,219);c.rotate(-.53+rand()*.32);
  glow(0,0,210,'#638cff66');
  const radius=92+rand()*20, tilt=.19+rand()*.14;
  const rings=Array.from({length:135},()=>[128+rand()*114,pick(colors),rand()*.65+.1]);
  function band(side){
    for(const [r,col,a] of rings){
      if(r>175&&r<191)continue;
      c.globalAlpha=a;c.beginPath();c.ellipse(0,0,r,r*tilt,0,side*Math.PI,(side+1)*Math.PI);
      c.strokeStyle=col;c.lineWidth=.85;c.stroke();
    }
    c.globalAlpha=1;
  }
  band(1);
  const g=c.createRadialGradient(-56,-86,0,-38,-52,161);
  ['#ebfbff','#8ebde8','#706ebd','#2d3660','#10182a'].forEach((col,i)=>g.addColorStop(i/4,col));
  dot(0,0,radius,g);c.save();c.clip();
  for(let i=-radius;i<radius;i+=2){
    let pts=[];
    for(let j=-radius;j<=radius;j+=3)pts.push([j,i+14*cos(j/87)+1.2*sin(j*.07+i*.1)]);
    path(pts,pick(colors)+'44',rand()*1.7);
  }
  c.restore();band(0);
  const mx=-143+rand()*48,my=-131;glow(mx,my,24,'#8dbeff88');dot(mx,my,9,'#b3d5ff');dot(mx+3,my+2,8,'#40527e');
}

function jelly({c,rand,pick,colors,sin,cos,PI,path,dot,glow}){
  c.translate(270,165);c.rotate(rand()*.7-.35);
  const r=94+rand()*28;
  glow(0,-25,195,'#378bd688');glow(0,30,125,'#6457ce77');
  c.globalCompositeOperation='lighter';
  for(let i=0;i<85;i++){
    const x=(rand()-.5)*r*1.6,len=70+rand()*174,phase=rand()*6;
    const pts=[];
    for(let j=0;j<=len;j+=1.3){
      const xx=x*(1-j*.0017)+sin(phase+j*.055)*(4+j*.035)+sin(j*.025)*j*.16;
      pts.push([xx,j+12]);
      if(i%4===0&&rand()<.42)dot(xx,j+12,rand()*1.3,'#77caff66');
    }
    path(pts,pick(colors)+'44',.3+rand()*.75);
  }
  for(let i=0;i<=138;i++){
    const a=PI*2*i/138,pts=[];
    for(let j=0;j<=55;j++){
      const t=j/55,rr=r*sin(t*1.78)*(1+.047*cos(a*14)*t);
      const x=rr*cos(a),y=-r*.92*cos(t*1.78)+.24*rr*sin(a)+6*sin(a*12)*t;
      pts.push([x,y]);
      if(rand()<.045)dot(x,y,rand()*1.4,'#7bdfff77');
    }
    path(pts,i%10===0?'#62cdeccc':'#669fe72a',i%10===0?1.15:.6);
    dot(...pts.at(-1),1.25,'#87dfff99');
  }
  for(let i=0;i<430;i++)dot(rand()*600-300,rand()*460-180,.22+rand()**4*1.5,pick(colors)+'66');
}

function aurora({c,rand,sky,glow,sin,cos,path}){
  glow(280,300,285,'#454e9ddd');sky(560);
  c.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){
    const phase=rand()*6, col=['#8466df','#4da6f3','#38dfcb'][k];
    for(let i=0;i<1000;i++){
      const t=i/1000,x=550*t+38*sin(15*t+phase);
      const y=145+k*37+32*sin(t*7+phase)+11*cos(t*18+phase);
      const h=65+rand()*48+40*cos(t*13);
      const g=c.createLinearGradient(x,y,x+20,y-h);
      g.addColorStop(0,col+'00');g.addColorStop(.12,col+'30');g.addColorStop(1,col+'00');
      path([[x,y],[x+20,y-h]],g,1.15);
    }
  }
  c.globalCompositeOperation='source-over';
  for(let k=0;k<4;k++){
    const phase=rand()*6;
    const ground=x=>278+34*k+25*sin(x*.014+phase)+12*sin(x*.03+phase);
    const color=['#334765','#223554','#17283f','#0f192a'][k];
    const ridge=[[0,440]];
    for(let x=0;x<=550;x+=2)ridge.push([x,ground(x)]);
    path([...ridge,[550,440]],color,1,true);
    for(let x=0;x<550;x+=rand()*7+2){
      const y=ground(x)+6,h=12+rand()**3*(18+k*26);
      path([[x,y-h],[x,y]],color,1.6);
      for(let j=1;j<=9;j++){
        const w=h*.018*j,top=y-h+.08*j*h;
        path([[x,top-5],[x-w,top+h*.2],[x,top+h*.14],[x+w,top+h*.2]],color,1,true);
      }
    }
  }
}

function knot({c,rand,sky,glow,sin,cos,tau,path}){
  sky(280);glow(275,217,220,'#4445aa55');
  const angle=rand()*tau, twist=rand()*.7-.35, freq=rand()<.5?3:5;
  const samples=360;
  function center(t){
    const r=121+46*cos(freq*t),a=2*t+angle;
    const y=r*sin(a),z=69*sin(freq*t);
    return [275+r*cos(a),220+y*cos(twist)-z*sin(twist),z*cos(twist)+y*sin(twist)];
  }
  const rings=[];
  for(let i=0;i<=samples;i++){
    const t=i*tau/samples,[x,y,z]=center(t),[u,v,w]=center(t+.001);
    const heading=Math.atan2(v-y,u-x),pitch=Math.atan2(w-z,Math.hypot(u-x,v-y));
    const ring=[];
    for(let j=0;j<=24;j++){
      const a=j*tau/24,rx=32*cos(a),ry=32*sin(a)*sin(pitch);
      ring.push([x-rx*sin(heading)-ry*cos(heading),y+rx*cos(heading)-ry*sin(heading)]);
    }
    rings.push({ring,z,i});
  }
  const mesh=[];
  for(const {ring,z,i} of rings.slice(1)){
    const prev=rings[i-1].ring;
    for(let j=0;j<24;j++)mesh.push({points:[prev[j],prev[j+1],ring[j+1],ring[j],prev[j]],z:z+32*sin((j+.5)*tau/24),i,j});
  }
  mesh.sort((a,b)=>a.z-b.z);
  for(const {points,z,i,j} of mesh){
    path(points,'#122037',1,true);
    const col=z>32?'#83e2eb':z>-15?'#85ade9':'#927bd8';
    path([points[1],points[2]],col,.78);
    if(i%4===0)path([points[2],points[3]],col,.65);
  }
}

if(ctx) {
  const scenes = [
    ['Neon harbor',city],['Deep blue',jelly],['Ring system',orbit],
    ['Polar lights',aurora],['Torus knot',knot],['Digital terrain',null]
  ];
  let count=0, queue=[], last=null;
  landscape(1979);
  const redraw=$('#redraw');
  redraw.hidden=false;
  redraw.onclick=()=>{
    if(!queue.length){
      queue=count ? scenes.slice() : scenes.slice(0,-1);
      for(let i=queue.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [queue[i],queue[j]]=[queue[j],queue[i]];
      }
      if(queue[0][1]===last) [queue[0],queue[1]]=[queue[1],queue[0]];
    }
    const [name,draw]=queue.shift(), seed=Math.random()*4294967296;
    count++;
    if(draw) illustration(seed,draw);
    else landscape(seed,count);
    last=draw;
    $('figcaption span').textContent='FIG. '+String(count+1).padStart(2,'0')+' / '+name.toUpperCase();
  };
}
