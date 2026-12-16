let ctx,master,rain,limit=0
export function volume(v){
 if(!ctx&&window.AudioContext){
 ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
 let buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let src=ctx.createBufferSource();src.buffer=buf;src.loop=true
 let filter=ctx.createBiquadFilter();filter.frequency.value=1400;rain=ctx.createGain();rain.gain.value=.082
 src.connect(filter).connect(rain).connect(master);src.start()
 let hum=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.027;hum.frequency.value=51;hum.connect(g).connect(master);hum.start()
 }
 if(ctx){ctx.resume();master.gain.setTargetAtTime(v,ctx.currentTime,.04)}
}
export function tone(hz=186,d=.15,v=.14,delay=0,end=hz*.74,pan=0){
 if(!ctx||limit>=12)return
 limit++
 let o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner(),t=ctx.currentTime+delay
 p.pan.value=pan;o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(p).connect(master);o.onended=()=>limit--;o.start(t);o.stop(t+d+.02)
}
export function taps(n,delay=0){for(let i=0;i<n;i++){tone(265,.23,.27,delay+i*.32,84,-.6);tone(530,.052,.07,delay+i*.32,340)}}
export function art(k,n=0){
 const person=(x,y,h,dress='#1a2221',hood=false)=>`<g transform="translate(${x} ${y}) scale(${h})"><path fill="${dress}" d="M-22 55L-18 16Q0 -1 18 16L23 55Z"/><ellipse cy="0" rx="13" ry="16" fill="${hood?'#101415':'#c79a74'}"/><path fill="#111617" d="M-14 6Q-20 -20 0 -18Q18 -17 14 7L8 -6L5 -1L-3 -6L-10 -3Z"/>${hood?'':'<path d="M-8 2h4m8 0h4M-2 9q3 2 5 -1" stroke="#322522" fill="none"/>'}</g>`
 let u='<path d="M120 74Q164 16 209 74Q186 65 165 75Q144 66 120 74" fill="#b52720"/><path d="M165 74v30" stroke="#312416" stroke-width="3"/>'
 let plates=Array.from({length:4},(_,i)=>`<ellipse cx="${39+i*53}" cy="108" rx="19" ry="6" fill="#ddccad" stroke="#625846" stroke-width="2"/>`).join('')
 const car='<rect x="58" y="7" width="124" height="131" fill="#101c22"/><path d="M64 10h112v122H64Z" fill="#536563"/><path d="M120 10v122" stroke="#16232b" stroke-width="3"/>'
 let img=[
 person(46,49,.97)+person(88,57,.83,'#984b37')+person(120,73,.56)+ '<ellipse cx="173" cy="112" rx="28" ry="8" opacity=".62"/><path d="M140 78h63q0 28 -52 22Z" fill="#9c8057"/><circle cx="156" cy="105" r="7"/><circle cx="194" cy="105" r="7"/>',
 person(42,45,1)+person(183,45,1,'#954f39')+person(140,57,.72)+'<path d="M0 87H240V140H0" fill="#754734"/>'+plates+'<path d="M90 69h34v23H90Z" fill="#ebdcb6"/><path d="M96 69v-11m10 11v-11m10 11v-11" stroke="#ffb26c" stroke-width="4"/>',
 person(102,50,1.72,'#263c44')+'<path d="M123 76l6 9m1 -13l6 9m1 -13l6 9" stroke="#d2a071" stroke-width="5"/><path d="M68 111l11 10m0 -10l-11 10" stroke="white" stroke-width="3"/>',
 person(64,59,1.2)+person(172,83,.63,'#d29d46')+u,
 car+u+person(164,84,.77,'#cf9e33')+'<path d="M74 126l-25 -13 9 14 -12 3 32 1 13 -20Z" fill="#d33328"/>',
 person(60,48,1.5,'#253640',true)+'<path d="M4 99h232v38H4Z" fill="#394043"/><path d="M69 102l10 10m-10 0l10 -10" stroke="white" stroke-width="3"/><circle cx="163" cy="108" r="12" fill="#ffb744"/>',
 car+person(145,56,1.4,'#24303a',true)+'<circle cx="207" cy="29" r="8" fill="#ffaa4d"/><circle cx="34" cy="29" r="8" fill="#e6e9d5"/>',
 person(104,46,1.59,'#283940',true)+'<path d="M127 55q26 0 33 33" stroke="#101716" fill="none" stroke-width="13"/><path d="M121 99l11 12m0 -12l-11 12" stroke="white" stroke-width="4"/>',
 person(104,48,1.6)+person(160,12,2.46,'#091116',true),
 '<path d="M35 100L191 58" stroke="#dfc079" stroke-width="11"/><circle cx="48" cy="97" r="24" stroke="#dfc079" stroke-width="9" fill="none"/><path d="M171 61l6 23m11 -28l6 23" stroke="#dfc079" stroke-width="10"/>',
 person(126,46,2.8,'#091014',true)+'<path d="M20 142Q7 95 24 42L29 97L42 28L42 93L63 22L54 96L78 45L66 132" fill="#131c1d"/>',
 u+person(165,86,.82,'#dfa948'),
 person(54,54,1)+person(170,57,1,'#954f39')+person(110,71,.75,'#dfa948')
 ][k]
 return `<svg viewBox="0 0 240 140" aria-hidden="true"><rect width="240" height="140" fill="#62594b"/><path d="M9 9H230V99H9Z" fill="#879b96"/><path d="M12 55H226M72 8V98M164 8V98" stroke="#4b524b" stroke-width="6"/><path d="M0 99h240v41H0" fill="#473b32"/>${img}${n?person(203,90-n*14,.42+n*.48,'#101919',true):''}<rect width="240" height="140" opacity=".15" fill="${k<4?'#dbba79':'#074458'}"/></svg>`
}
export function cupStill(k){
 const scene=[
 '<path d="M8 0v100M57 0v100M110 0v100M169 0v100M225 0v100M0 43h240" stroke="#303f40" stroke-width="6"/><rect y="95" width="240" height="45" fill="#714e37"/>',
 '<path d="M14 0v140M64 0v140M115 0v140M164 0v140M214 0v140M0 36h240M0 80h240" stroke="#79573e" stroke-width="7"/><rect y="97" width="240" height="43" fill="#7e5439"/>',
 '<path d="M0 30H240V122H133L120 108L107 122H0Z" fill="#844e36"/><path d="M80 138Q53 76 96 77L98 138" fill="#caa17e"/>',
 '<rect x="7" y="17" width="150" height="108" rx="12" fill="#933028"/><path d="M0 22Q50 23 91 72L78 98L0 66" fill="#d5a444"/><ellipse cx="166" cy="99" rx="45" ry="12" fill="#ac9975"/>'
 ][k]
 const emblem=['<path d="M105 74q6 -8 14 0t15 0M105 81q6 -8 14 0t15 0" stroke="#28587c" fill="none" stroke-width="3"/>','<path d="M110 58v36M120 58v36M130 58v36" stroke="#943828" stroke-width="4"/>','<path d="M103 67l17 10 18 -16 -8 18 -21 5 4 -6Z" fill="#a83722"/>','<ellipse cx="120" cy="81" rx="10" ry="8"/><ellipse cx="115" cy="71" rx="3" ry="10"/><ellipse cx="124" cy="71" rx="3" ry="10"/>'][k]
 return '<svg viewBox="0 0 240 140"><rect width="240" height="140" fill="'+['#657879','#c1af87','#3d2b22','#6a4736'][k]+'"/>'+scene+'<g transform="rotate('+(k===3?74:0)+' 120 77)"><path d="M97 55L102 95Q120 102 138 95L143 55" fill="#e4d6ad"/><ellipse cx="120" cy="55" rx="23" ry="5" fill="#653921" stroke="#f7ebcc" stroke-width="3"/>'+emblem+'</g><text x="9" y="15" font-size="8" fill="#fff5dc" font-family="monospace">▶ PLAY　 2006 / 08 / 11</text></svg>'
}
