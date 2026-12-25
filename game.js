(() => {
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const $ = (id) => document.getElementById(id);
  const ui = { menu:$('menu'), story:$('story-panel'), card:$('chapter-card'), pause:$('pause-panel'), note:$('note-panel'), end:$('end-panel'), hud:$('hud'), controls:$('touch-controls'), prompt:$('prompt'), toast:$('toast') };
  const chapters = [
    {roman:'I', name:'LA CASA RESPIRA', title:'La casa<br><em>respira.</em>', date:'23:17', copy:'Inés vuelve por la llave de su madre. La puerta de entrada se cierra a sus espaldas. Arriba, alguien arrastra una silla.', width:2200, color:'#28302f', floor:'#252724', sky:'#151b1c', required:2,
      platforms:[[0,470,510,70],[580,470,280,70],[930,470,470,70],[1470,470,320,70],[1860,470,340,70],[230,372,135,18],[690,345,120,18],[1070,365,145,18],[1570,350,120,18],[1950,385,115,18]],
      memories:[{x:285,y:330,title:'La cinta azul',text:'MAMÁ — INÉS, 1982\n\n«Si te despiertas y no estoy, cuenta hasta cien. La casa es grande, pero yo siempre vuelvo.»\n\nInés contó hasta diez mil. Después dejó de contar.'},{x:1120,y:322,title:'El dibujo de Tomás',text:'TOMÁS — HERMANO MAYOR\n\nEn el reverso: «Papá dice que el ruido viene de las tuberías. Pero las tuberías no saben mi nombre.»\n\nTomás tenía nueve años cuando desapareció.'},{x:1640,y:307,title:'La llave de cobre',text:'PAPÁ — ÚLTIMA NOTA\n\n«No era un monstruo. Era el duelo. Y lo encerré donde nadie pudiera oírlo.»\n\nLa letra se vuelve ilegible al final. Hay marcas de uñas en el papel.'}],exit:2100},
    {roman:'II', name:'EL CUARTO DE LAVADO', title:'La ropa<br><em>de los muertos.</em>', date:'23:41', copy:'El sótano huele a jabón y tierra mojada. Entre las sábanas tendidas, las sombras tienen la altura de una familia.', width:2440, color:'#30302d', floor:'#282622', sky:'#191919', required:2,
      platforms:[[0,470,370,70],[440,470,410,70],[920,470,380,70],[1370,470,340,70],[1780,470,320,70],[2160,470,300,70],[135,370,110,18],[550,340,150,18],[1030,355,145,18],[1480,330,130,18],[1900,355,140,18]],
      memories:[{x:185,y:327,title:'La camisa pequeña',text:'ELENA — MADRE\n\nLavada cuarenta y una veces. En el bolsillo, una lista escrita por Tomás: «Leche. Pilas. No olvidar a Inés en la estación.»\n\nEse día, nadie fue a recogerla.'},{x:1090,y:311,title:'El calcetín rojo',text:'TOMÁS — 9 AÑOS\n\n«El sótano hace ruido cuando está triste. Le dije que no pasa nada. Creo que ahora me cree.»\n\nLa tinta está corrida por agua salada.'},{x:1850,y:310,title:'Una voz bajo el agua',text:'INÉS — RECUERDO\n\nSu madre tarareaba para tapar los gritos. Inés aprendió la canción entera. Aún no recuerda cómo termina.'}],exit:2340},
    {roman:'III', name:'LA CISTERNA', title:'Lo que<br><em>no se nombra.</em>', date:'00:06', copy:'Debajo de la casa, el agua guarda lo que la familia no pudo decir. Una última puerta. Una última verdad.', width:2670, color:'#252b30', floor:'#22272a', sky:'#111719', required:2,
      platforms:[[0,470,330,70],[405,470,335,70],[815,470,300,70],[1190,470,360,70],[1615,470,325,70],[2010,470,660,70],[235,360,120,18],[490,330,135,18],[915,350,125,18],[1290,325,120,18],[1730,350,135,18],[2150,360,140,18]],
      memories:[{x:290,y:316,title:'La verdad de Elena',text:'ELENA — ÚLTIMA CARTA\n\n«No pude salvar a Tomás. Después no supe cómo mirar a mi hija. La casa se alimenta de lo que callamos. Yo la alimenté con todo.»\n\nLa carta termina aquí. La mancha podría ser agua.'},{x:985,y:318,title:'La grabación',text:'TOMÁS — CINTA 4\n\n«Inés, si encuentras esto: no fui valiente. Mamá tampoco. Pero tú sigues aquí. Eso tiene que significar algo.»\n\nUn clic. Silencio.'},{x:1800,y:311,title:'El último recuerdo',text:'INÉS — AHORA\n\nLa casa no era un monstruo. Era el eco de una familia que no pudo despedirse. Inés, por fin, recuerda el final de la canción.'}],exit:2570}
  ];
  const keys = {left:false,right:false,down:false,jump:false};
  let state='menu', levelIndex=0, player={x:45,y:420,vx:0,vy:0,w:25,h:46,onGround:false,crouch:false,facing:1}, camera=0, fear=0, ghostX=-180, ghostTimer=0, nearMemory=null, notesFound=0, lastTime=0, gameTime=0, particles=[], toastTimer=0, currentMemory=null, collected = new Set(), checkpoints=0;
  const G=1500, speed=245, jumpV=575;
  const hide=(el)=>el.classList.add('hidden'), show=(el)=>el.classList.remove('hidden');
  function showOnly(name){Object.values(ui).forEach(hide); if(name)show(ui[name]);}
  function init(){ player={x:45,y:420,vx:0,vy:0,w:25,h:46,onGround:false, crouch:false, facing:1}; camera=0; fear=0; ghostX= -180; ghostTimer=0; notesFound=0; collected.clear(); particles=[]; $('chapter-number').textContent=String(levelIndex+1).padStart(2,'0'); $('hud-chapter').textContent=chapters[levelIndex].roman; $('hud-name').textContent=chapters[levelIndex].name; $('memory-progress').textContent=`0 / ${chapters[levelIndex].required}`; $('objective').firstChild.textContent='ENCUENTRA LOS RECUERDOS '; $('card-number').textContent=chapters[levelIndex].roman; $('card-date').textContent=chapters[levelIndex].date; $('card-title').innerHTML=chapters[levelIndex].title; $('card-copy').textContent=chapters[levelIndex].copy; showOnly('card'); state='card'; }
  function startGame(){ levelIndex=0; init(); }
  function beginChapter(){state='play'; hide(ui.card); show(ui.hud); if(matchMedia('(pointer:coarse)').matches)show(ui.controls); else hide(ui.controls); lastTime=performance.now();}
  function pause(){if(state==='play'){state='pause';showOnly('pause');}else if(state==='pause'){state='play';hide(ui.pause);show(ui.hud);lastTime=performance.now();}}
  function closeMemory(){if(state==='note'){state='play';hide(ui.note);show(ui.hud);}}
  function resetAtCheckpoint(){player.x=Math.max(35,chapters[levelIndex].exit-360); player.y=390;player.vy=0;fear=20;ghostX=player.x-210;state='play';hide(ui.pause);show(ui.hud);toast('La casa te devuelve. Por ahora.');}
  function toast(text){ui.toast.textContent=text;show(ui.toast);ui.toast.classList.remove('hidden');toastTimer=2.8;}
  function interact(){if(state==='note'){closeMemory();return}if(state!=='play')return;
    if(nearMemory){const id=`${levelIndex}-${nearMemory.index}`; if(!collected.has(id)){collected.add(id);notesFound++;$('memory-progress').textContent=`${notesFound} / ${chapters[levelIndex].required}`;currentMemory=nearMemory; $('note-count').textContent=`${notesFound} / ${chapters[levelIndex].memories.length}`; $('note-title').textContent=nearMemory.title; $('note-text').textContent=nearMemory.text; showOnly('note');state='note';}return;}
    if(player.x>chapters[levelIndex].exit-74){if(notesFound>=chapters[levelIndex].required){if(levelIndex<chapters.length-1){levelIndex++;init();}else{state='end';showOnly('end');$('end-copy').textContent='Inés abre la puerta. Afuera, amanece por primera vez en años. En su bolsillo, tres nombres escritos con su propia letra. No todos los finales son felices. Algunos, al menos, son libres.';}}else toast('La puerta está cerrada. La casa aún guarda recuerdos.');}}
  function keyDown(e){const key=e.key.toLowerCase();if(['arrowleft','arrowright','arrowdown','arrowup',' '].includes(key))e.preventDefault();if(key==='escape'||key==='p'){pause();return}if(key==='e'||key==='enter'){if(state==='card'){beginChapter();return}interact();return}if(key==='arrowleft'||key==='a')keys.left=true;if(key==='arrowright'||key==='d')keys.right=true;if(key==='arrowdown'||key==='s')keys.down=true;if(key===' '||key==='arrowup'||key==='w')keys.jump=true;}
  function keyUp(e){const key=e.key.toLowerCase();if(key==='arrowleft'||key==='a')keys.left=false;if(key==='arrowright'||key==='d')keys.right=false;if(key==='arrowdown'||key==='s')keys.down=false;if(key===' '||key==='arrowup'||key==='w')keys.jump=false;}
  addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);addEventListener('blur',()=>{keys.left=keys.right=keys.down=keys.jump=false});
  document.querySelectorAll('[data-key]').forEach(btn=>{const key=btn.dataset.key;const on=e=>{e.preventDefault();if(key==='interact'){interact();return}if(key==='jump'&&state==='card'){beginChapter();return}keys[key]=true};const off=e=>{e.preventDefault();if(key!=='interact')keys[key]=false};btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('pointerleave',off)});
  $('start-btn').onclick=startGame;$('story-btn').onclick=()=>showOnly('story');document.querySelector('[data-close]').onclick=()=>{hide(ui.story);show(ui.menu)};$('continue-btn').onclick=beginChapter;$('pause-btn').onclick=pause;$('resume-btn').onclick=pause;$('restart-btn').onclick=resetAtCheckpoint;$('note-close').onclick=closeMemory;$('again-btn').onclick=()=>{showOnly('menu');state='menu'};
  function update(dt){if(state!=='play')return;gameTime+=dt;const lv=chapters[levelIndex];const direction=(keys.right?1:0)-(keys.left?1:0);player.crouch=keys.down;player.vx=direction*speed*(player.crouch?.42:1);if(direction)player.facing=direction;if(keys.jump&&player.onGround){player.vy=-jumpV;player.onGround=false;keys.jump=false;}
    player.vy+=G*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;player.x=Math.max(0,Math.min(lv.width-player.w,player.x));player.onGround=false;
    for(const p of lv.platforms){const [x,y,w,h]=p;if(player.x+player.w>x&&player.x<x+w&&player.y+player.h>=y&&player.y+player.h-player.vy*dt<=y&&player.vy>=0){player.y=y-player.h;player.vy=0;player.onGround=true;}}
    if(player.y>H+170){player.x=Math.max(25,player.x-160);player.y=360;player.vy=0;fear=Math.min(fear+14,70);toast('El suelo cedió bajo tus pies.');}
    camera=Math.max(0,Math.min(lv.width-W,player.x-W*.36));
    nearMemory=null;let min=82;
    lv.memories.forEach((m,i)=>{if(collected.has(`${levelIndex}-${i}`))return;const d=Math.hypot((m.x-player.x),(m.y-(player.y+player.h*.45)));if(d<min){min=d;nearMemory={...m,index:i};}});
    const atExit=player.x>lv.exit-85;if(atExit&&notesFound>=lv.required)nearMemory=null;
    if(nearMemory)show(ui.prompt);else if(atExit) {ui.prompt.textContent=notesFound>=lv.required?'[E] ABRIR LA PUERTA':'RECUERDOS INCOMPLETOS';show(ui.prompt)}else hide(ui.prompt);
    if(nearMemory)ui.prompt.textContent='[E] EXAMINAR';
    const targetX=player.x-220;ghostX+=(targetX-ghostX)*dt*(fear>65?1.15:.29);ghostTimer+=dt;
    let light=0;for(const m of lv.memories)if(!collected.has(`${levelIndex}-${lv.memories.indexOf(m)}`)&&Math.abs(m.x-player.x)<100)light=1;
    const distance=player.x-ghostX;const fearDelta=(distance<300?(300-distance)/300*.17:0)+(direction!==0&&!player.crouch?.045:-.12)+light*.12;fear=Math.max(0,Math.min(100,fear+fearDelta*dt*60));$('fear-fill').style.width=`${fear}%`;
    if(fear>=100){fear=0;player.x=Math.max(0,player.x-260);player.y=350;player.vy=0;ghostX=player.x-330;toast('No mires atrás.');}
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)hide(ui.toast)}
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function drawBackground(lv){const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,lv.sky);grad.addColorStop(.64,'#111313');grad.addColorStop(1,'#0b0c0c');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    // distant broken skyline / walls
    ctx.save();ctx.translate(-camera*.18,0);for(let i=-1;i<7;i++){const x=i*210;ctx.fillStyle=i%2?'#171a19':'#1b1e1c';ctx.fillRect(x,145,175,320);ctx.fillStyle='#242724';ctx.fillRect(x+14,165,2,300);for(let j=0;j<3;j++){ctx.fillStyle='#090c0c';ctx.fillRect(x+30+j*48,205+(j%2)*18,25,55);ctx.fillStyle='#5e382d';ctx.globalAlpha=.16;ctx.fillRect(x+37+j*48,218+(j%2)*18,10,26);ctx.globalAlpha=1;}ctx.fillStyle='#202321';ctx.fillRect(x-16,142,205,8);}
    ctx.restore();ctx.fillStyle='#080a0b';ctx.fillRect(0,468,W,72);
    // ceiling beams / leaking streaks
    ctx.save();ctx.translate(-camera*.55,0);for(let i=0;i<14;i++){const x=i*190;ctx.fillStyle='#232522';ctx.fillRect(x,130,140,7);ctx.fillStyle='#161918';ctx.fillRect(x+12,137,3,155);if(i%3===0){ctx.strokeStyle='#4a4940';ctx.globalAlpha=.32;ctx.beginPath();ctx.moveTo(x+95,137);ctx.lineTo(x+95,218+Math.sin(gameTime+i)*7);ctx.stroke();ctx.globalAlpha=1;}}
    ctx.restore();
  }
  function drawWorld(lv){ctx.save();ctx.translate(-camera,0);
    // platforms
    lv.platforms.forEach(([x,y,w,h],i)=>{rect(x,y,w,h,i===0?'#292a26':'#282925');rect(x,y,w,5,'#4a4940');rect(x,y+5,w,2,'#191a18');for(let j=0;j<w;j+=57){ctx.fillStyle='#ffffff09';ctx.fillRect(x+j+8,y+12,1,Math.min(h-15,17));}if(i===0){ctx.fillStyle='#151716';ctx.fillRect(x,y+26,w,3);}});
    // lit door exit
    ctx.fillStyle='#554b3b';ctx.fillRect(lv.exit,340,52,130);ctx.fillStyle='#101212';ctx.fillRect(lv.exit+6,347,40,123);ctx.fillStyle='#a04637';ctx.globalAlpha=.14+Math.sin(gameTime*2)*.04;ctx.fillRect(lv.exit-13,337,78,137);ctx.globalAlpha=1;ctx.fillStyle='#806b4e';ctx.beginPath();ctx.arc(lv.exit+38,410,3,0,Math.PI*2);ctx.fill();
    // memories
    lv.memories.forEach((m,i)=>{if(collected.has(`${levelIndex}-${i}`))return;const pulse=.7+Math.sin(gameTime*2+i)*.15;ctx.globalAlpha=pulse;ctx.fillStyle='#baab88';ctx.shadowColor='#ddcba0';ctx.shadowBlur=18;ctx.fillRect(m.x,m.y,12,16);ctx.shadowBlur=0;ctx.fillStyle='#20201c';ctx.fillRect(m.x+3,m.y+3,6,9);ctx.globalAlpha=1;});
    // shadow presence: tall, unhuman silhouette
    const gx=ghostX;const flicker=Math.sin(gameTime*8)>0?1:.86;ctx.save();ctx.globalAlpha=(.46+Math.sin(gameTime*2)*.08)*flicker;ctx.fillStyle='#050606';ctx.beginPath();ctx.ellipse(gx+20,402,17,75,0,0,Math.PI*2);ctx.fill();ctx.fillRect(gx+8,394,24,80);ctx.beginPath();ctx.ellipse(gx+21,321,13,22,0,0,Math.PI*2);ctx.fill();ctx.fillRect(gx-4,350,10,74);ctx.fillRect(gx+35,347,9,83);ctx.fillStyle='#a9493e';ctx.globalAlpha=.55;ctx.fillRect(gx+13,319,2,3);ctx.fillRect(gx+25,319,2,3);ctx.restore();
    // player, small coat + lantern
    const px=player.x,py=player.y;ctx.save();if(player.facing<0){ctx.translate(px+player.w,0);ctx.scale(-1,1);ctx.translate(-px,0)}ctx.fillStyle='#090b0c';ctx.beginPath();ctx.ellipse(px+12,py+player.h-2,14,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#171a1a';ctx.fillRect(px+5,py+16,16,player.crouch?21:24);ctx.fillStyle='#202221';ctx.beginPath();ctx.arc(px+13,py+10,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a8916c';ctx.fillRect(px+18,py+24,4,8);ctx.fillStyle='#e2b875';ctx.shadowColor='#eac27d';ctx.shadowBlur=11;ctx.fillRect(px+19,py+26,3,4);ctx.shadowBlur=0;ctx.fillStyle='#101212';ctx.fillRect(px+6,py+37,5,8);ctx.fillRect(px+15,py+37,5,8);ctx.restore();
    ctx.restore();
  }
  function drawAtmosphere(){const px=player?player.x-camera+12:W*.66, py=player?player.y+20:330;const radius=state==='play'?Math.max(145,245-fear*.7):0;const g=ctx.createRadialGradient(px,py,12,px,py,radius);g.addColorStop(0,'#00000000');g.addColorStop(.55,'#05070819');g.addColorStop(1,'#020304d9');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);if(state==='play'){const flick=.94+Math.random()*.06;ctx.fillStyle=`rgba(0,0,0,${1-flick})`;ctx.fillRect(0,0,W,H);}}
  function draw(){const lv=chapters[Math.min(levelIndex,chapters.length-1)];drawBackground(lv);drawWorld(lv);drawAtmosphere();if(state==='menu'||state==='end'){} }
  function frame(now){const dt=Math.min(.033,(now-lastTime)/1000||0);lastTime=now;update(dt);draw();requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
})();
