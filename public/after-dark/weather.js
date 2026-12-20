(() => {
  'use strict';
  const canvas = document.querySelector('#rain');
  const context = canvas.getContext('2d', {alpha:true});
  const light = document.querySelector('#flash');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let snow=false;
  let enabled = !media.matches, lightning = !media.matches;
  let w, h, drops = [], groups = [], frame = 0, lastTime = 0, nextStrike = 0, strikeAt = 0;
  let wind = .28;
  const rand = (a,b) => a + Math.random() * (b - a);

  // Depth changes drop length, fall speed, width and apparent focus together.
  function resize() {
    w = window.innerWidth; h = window.innerHeight;
    const dpr = Math.min(1.6, window.devicePixelRatio || 1);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drops = [];
    const units = Math.max(.75,Math.min(1.55,Math.sqrt(w*h/1050000)));
    const density = Math.min(1.7,w*h/1050000);
    groups = [
      {n:Math.round(density*560), speed:560, len:10, width:.7, alpha:.13},
      {n:Math.round(density*285), speed:790, len:16, width:.85, alpha:.19},
      {n:Math.round(density*170), speed:1010,len:20, width:1, alpha:.24},
      {n:Math.round(density*63),speed:1410,len:27,width:1.22,alpha:.33},
      {n:Math.round(density*14),speed:1710,len:38,width:1.5,alpha:.28}
    ];
    for(const layer of groups) {
      layer.start = drops.length;
      layer.width *= units;
      for(let i=0;i<layer.n;i++) {
        const speed = layer.speed * rand(.7,1.34) * units;
        drops.push({x:rand(-50,w), y:rand(-50,h), speed, len:layer.len*units*rand(.45,1.44), drift:rand(-.04,.04)});
      }
    }
  }

  function animate(now) {
    frame = 0;
    const elapsed = Math.min(.042, (now-lastTime)/1000);
    lastTime=now;
    if(lightning) {
      if(!nextStrike) nextStrike = now + 8200;
      if(now >= nextStrike) {
        strikeAt = now; nextStrike = now + rand(16000,31500);
      }
      if(strikeAt) {
        const t = now - strikeAt;
        // A soft distant pulse, with no abrupt cuts to white.
        light.style.opacity = (.51 * Math.exp(-((t-105)**2)/6700) + .21 * Math.exp(-((t-410)**2)/60000)).toFixed(3);
        if(t>1060) { light.style.opacity=0; strikeAt=0; }
      }
    }
    if(enabled) {
      context.clearRect(0,0,w,h);
      if(snow){
        for(let i=0;i<Math.min(drops.length,Math.max(90,w*h/3000));i++){
          const d=drops[i], r=1+(i%9)*.23;
          d.y+=elapsed*(16+13*r);d.x+=elapsed*(10+18*Math.sin(i+now/1400));
          if(d.y>h+4){d.y=-4;d.x=rand(0,w);}
          if(d.x>w+4)d.x=-4;
          context.fillStyle='rgba(224,246,255,'+(.17+r*.16)+')';
          context.beginPath();context.arc(d.x,d.y,r,0,Math.PI*2);context.fill();
        }
      }else{
      const gust = .245 + .085*Math.sin(now/2100) + .045*Math.cos(now/800);
      wind += (gust-wind) * elapsed;
      for(const layer of groups) {
        context.strokeStyle = 'rgba(197,216,224,'+layer.alpha+')';
        context.lineWidth = layer.width;
        context.beginPath();
        const end = layer.start+layer.n;
        for(let j=layer.start;j<end;j++) {
          const d = drops[j], slant = wind+d.drift;
          d.y += d.speed*elapsed;
          d.x += slant*d.speed*elapsed;
          if(d.y>h+10) {d.x=rand(-h*.4,w);d.y=rand(-64,-36);}
          if(d.x>w+6) { d.x=-20;d.y=rand(-10,h); }
          context.moveTo(d.x,d.y);
          context.lineTo(d.x+slant*d.len,d.y+d.len);
        }
        context.stroke();
      }
      }
    }
    if(!document.hidden && (enabled||lightning)) frame=requestAnimationFrame(animate);
  }
  function sync() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if(!enabled) context.clearRect(0,0,w,h);
    if(!lightning||document.hidden) {light.style.opacity=0;nextStrike=0;strikeAt=0;}
    if(!document.hidden && (enabled||lightning)) {lastTime=performance.now();frame=requestAnimationFrame(animate);}
  }
  window.weather = {
    set(rain,flash,flakes=false) {snow=flakes;enabled=rain||snow;lightning=flash;sync();},
    media
  };
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  resize();
})();
