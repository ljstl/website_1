const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const landscape = document.createElement('canvas');
const g = landscape.getContext('2d');
const button = document.querySelector('button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let stars, width, height, frame, seed;
document.querySelector('#year').textContent = new Date().getFullYear();

// Seeded scenery keeps the same skyline on each visit.
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function pine(x, y, size) {
  g.beginPath();
  g.moveTo(x, y - size);
  for (const side of [1,-1]) {
    for (let j = 1; j <= 14; j++) {
      const i = side === 1 ? j : 15-j;
      const spread = size * i * side * .013;
      const top = y - size * (1 - i/14);
      g.lineTo(x + spread * (.65 + random()*.45), top);
      g.lineTo(x + spread * .48, top - size*.055);
    }
    if (side === 1) g.lineTo(x-size*.12,y);
  }
  g.fill();
}

function drawLandscape() {
  seed = 138;
  width = innerWidth;
  height = innerHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = landscape.width = width * scale;
  canvas.height = landscape.height = height * scale;
  for (const context of [ctx,g]) context.scale(scale,scale);
  const sky = g.createLinearGradient(0,0,0,height);
  for (const [stop,color] of [[0,'#030d20'],[.42,'#10294d'],[.6,'#265586'],[.75,'#92cbea'],[1,'#132944']]) {
    sky.addColorStop(stop,color);
  }
  g.fillStyle = sky;
  g.fillRect(0,0,width,height);
  stars = Array.from({length:Math.floor(width*height/1600)}, () =>
    [random()*width,random()*height*.65, .25+random()**5*1.1, random()*6]);

  // Fine, overlapping ridges recede into the blue haze.
  const colors = ['#406c98','#2b527f','#1b406a','#102e52','#0a203c','#05152c','#020c1d'];
  colors.forEach((color, layer) => {
    g.fillStyle = color;
    const phase = random()*10;
    const trees = layer >= 4;
    let detail = 0;
    for (let i=0; i<=canvas.width; i++) {
      const x = i/scale;
      const u = x/width;
      detail = detail*.94 + (random()-.5)*.003;
      const valley = Math.abs(u-.5 + .19*Math.sin(layer*3.7));
      const ridge = .74 + .038*layer - valley*.29
        + .025*Math.sin(13*u+phase) + .012*Math.sin(37*u-phase)
        + .005*Math.sin(95*u+phase) + detail;
      const y = height*ridge;
      g.fillRect(x,y,1,height-y);
      if (trees && random()<.36) {
        pine(x,y+3, height*(.004 + random()**3*.009)*2**(layer-4)+4);
      }
    }
  });
  paint(performance.now());
}

function paint(time) {
  ctx.drawImage(landscape,0,0,width,height);
  ctx.fillStyle = '#e1f4ff';
  for (const [x,y,r,phase] of stars) {
    ctx.globalAlpha = .46 + .33*Math.sin(phase + time*.001*r);
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function animate(time) {
  paint(time);
  frame = requestAnimationFrame(animate);
}

function setPlaying(playing) {
  cancelAnimationFrame(frame);
  if (playing) animate(performance.now());
  button.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
  button.querySelector('path').setAttribute('d',playing ? 'M7 4v12m6-12v12' : 'M6 4l9 6-9 6Z');
  button.onclick = () => setPlaying(!playing);
}
drawLandscape();
button.hidden = false;
setPlaying(!motion.matches);
motion.addEventListener('change', () => setPlaying(!motion.matches));
window.addEventListener('resize', drawLandscape);
