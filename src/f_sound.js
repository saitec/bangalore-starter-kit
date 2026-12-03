/* ---------------- sound ---------------- */
let ac=null,soundOn=false,windG,rainGn,humG;
function noise(brown){const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5;}else d[i]=w;}return b;}
function loop(buf,type,f,gain){const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;const g=ac.createGain();g.gain.value=gain;s.connect(fl).connect(g).connect(ac.destination);s.start();return[g,fl];}
function audio(){
  ac=new (window.AudioContext||window.webkitAudioContext)();const br=noise(true),wh=noise(false);
  let fl;[windG,fl]=loop(br,'lowpass',420,.3);const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.08;lg.gain.value=240;lfo.connect(lg).connect(fl.frequency);lfo.start();
  [rainGn]=loop(wh,'highpass',1500,0);[humG]=loop(br,'lowpass',140,.12);
}
function env(t,a,d,v){const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(ac.destination);return g;}
function burst(f,a,d,v,type='lowpass'){if(!ac||!soundOn)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise(true);const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;s.connect(fl).connect(env(t,a,d,v));s.start(t);s.stop(t+a+d+.1);}
function honk(){emit('honk');if(!ac||!soundOn)return;const t=ac.currentTime;[0,.22].forEach(o=>{const g=env(t+o,.02,.18,.1);[415,523].forEach(f=>{const s=ac.createOscillator();s.type='square';s.frequency.value=f;s.connect(g);s.start(t+o);s.stop(t+o+.22);});});}
function blip(f){if(!ac||!soundOn)return;const t=ac.currentTime,s=ac.createOscillator();s.type='sine';s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*1.6,t+.12);s.connect(env(t,.01,.2,.08));s.start(t);s.stop(t+.25);}
$('bSound').addEventListener('click',async e=>{try{if(!ac)audio();soundOn=!soundOn;await(soundOn?ac.resume():ac.suspend());e.currentTarget.setAttribute('aria-pressed',soundOn);}catch(err){}});

