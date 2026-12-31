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
if(ctx) {
  landscape(1979);
  $('#redraw').hidden=false;
  let scene = 0;
  $('#redraw').onclick = () => {
    landscape(Math.random()*4294967296, ++scene);
    $('figcaption span').textContent = 'FIG. ' + String(scene+1).padStart(2,'0') + '  /  DIGITAL TERRAIN';
  };
}