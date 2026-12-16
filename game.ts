import {createWorld} from './world'
import {cupStill,taps,art,tone,volume} from './media'
import {goals,hints,photos,dates,cups,film,feeds,log,thread,records,valid} from './rules'
const $=(s):any=>document.querySelector(s), main=$('main'),hud=$('#hud'),canvas=$('#world'),use=$('#use'),weather=$('#weather'),ctx=weather.getContext('2d')
const fresh=()=>({v:1,stage:-1,open:[],seen:[],prints:[2,0,3,1],table:[2,3,1,0],up:false,read:0,hand:false,min:17,clips:[1,3,0,2],fuse:false,watch:0,bed:0,route:'',stairs:0,hints:Array(8).fill(0),endings:[],code:'',pending:'',drawer:false,scared:false,plan:false})
let s:any=fresh(),options={vol:.56,quiet:false,low:true,sens:1},available=false,storable=true
const slot='aobane.1'
function load(){
 try{
 options={...options,...JSON.parse(localStorage.getItem(slot+'.prefs')||'{}')}
 for(let key of [slot,slot+'.bak']){
 try{let a=JSON.parse(localStorage.getItem(key));if(a?.v===1&&Number.isInteger(a.stage)&&a.stage>=0&&a.stage<=7&&['open','seen','prints','table','clips','hints','endings'].every(k=>Array.isArray(a[k]))&&['prints','table','clips'].every(k=>a[k].slice().sort().join('')==='0123')){s={...fresh(),...a};available=true;break}}catch{}
 }
 }catch{storable=false}
}
load()
let world,focus,keys={},light=false,px=0,pz=0,mode='home',prev='',selected=-1,flip=false,caption='',noteTimer,filmTimer,shot=0,turn=0,look=0,stick=[0,0],moveTime=0,drag=null,lost=false
let tapsMade=0,path='',armed='',hint='',chosen='',step=0
function save(){
 world?.sync(s)
 try{
 localStorage.setItem(slot+'.prefs',JSON.stringify(options))
 if(s.stage>=0&&mode!=='home'){if(available)localStorage.setItem(slot+'.bak',JSON.stringify(s));localStorage.setItem(slot,JSON.stringify(s));available=true}
 }catch{storable=false}
}
function say(text='',ms=4000){clearTimeout(noteTimer);$('#line').textContent=text;noteTimer=setTimeout(()=>$('#line').textContent='',ms)}
function resetInput(){keys={};stick=[0,0];turn=look=0;drag=null;$('#pad i').style.transform=''}
function render(html,cls=''){
 clearInterval(filmTimer);main.className=cls;main.innerHTML=html;main.scrollTop=0
 hud.hidden=!!html;canvas.hidden=!world||s.stage<0||mode==='home'||mode==='end'||mode==='reset'
 if(html){world?.cancel();document.exitPointerLock?.();resetInput()}
}
const b=(id,label,cls='')=>`<button data-a="${id}" class="${cls}">${label}</button>`
const row=(...items)=>`<div class="row">${items.join('')}</div>`
const paper=t=>`<div class="paper">${t}</div>`
const quote=t=>`<blockquote>${t}</blockquote>`
const screen=k=>`<div class="screen">${art(k)}</div>`
const phone=()=>`<div class="chat">${thread.map(t=>`<p>${t}</p>`).join('')}</div>`
function panel(label,title,content,back='walk',tools=false){
 render(`<article><small>${label}</small>${back?b(back,'← Back','back'):''}<h2>${title}</h2>${content}${tools?`<nav>${b('hint','Hint · '+Math.min(3,s.hints[s.stage]+1)+'/3')}${b('journal','Evidence')}</nav><p id="hint">${hint}</p>`:''}</article>`)
}
function home(){
 mode='home';say()
 render(`<header><small><span class="stamp">四階</span> Aobane Heights</small><h1><i>The</i>Fourth<br>Floor</h1><p>The building only has three floors.</p>${row(available?b('continue','Continue  →','primary'):'',b(available?'reset':'new',available?'New game':'Begin  →',available?'':'primary'),b('settings','Settings'))}</header><footer>Psychological horror   ·   Headphones recommended</footer>`,'home')
}
function start(resume){
 if(!resume){chosen=path=armed='';tapsMade=0;let endings=s.endings;s=fresh();s.endings=endings}
 if(!world)try{world=createWorld(canvas,(p,x,z,stats)=>{
 focus=p;px=x;pz=z;use.hidden=!p
 if(p)use.textContent=(touch()?'Tap':locked()?'Click':'Click / E')+'  ·  '+p.label
 $('#where').textContent=s.stage===0?'01  /  Lobby':`04  /  ${x< -1.4?['Office','401','402','403','404'][Math.round((-z-2)/3)]||'Landing':'Gallery'}    02:17`
 $('#goal').textContent=goals[s.stage]+(storable?'':' · Session only')
 canvas.dataset.render=stats.calls+'/'+stats.triangles;canvas.dataset.position=x.toFixed(2)+','+z.toFixed(2)
 })}catch(e){mode='error';panel('Graphics','WebGL unavailable','Enable hardware acceleration or open the game in a WebGL 2 browser.','home');return}
 if(resume){chosen=s.choice||'';path=armed='';tapsMade=0;world.spawn(!s.stage,s.stage>=6);world.sync(s);show(s.pending||(s.stage===7?'call':'walk'));return}
 show('car')
}
function fade(){if(!options.quiet)$('#fade').animate([{opacity:1},{opacity:0}],{duration:740})}
function scare(n,txt){
 say(txt,3200)
 if(options.quiet)return
 tone(n===9?2100:n===8?157:1440,.94,.34,0,n===8?42:820);tone(97,.63,.28,0,34)
 $('#shock').innerHTML=art(n);setTimeout(()=>$('#shock').innerHTML='',560)
}
function go(stage,m){s.stage=stage;show(m)}
function show(m){
 if(!m)return
 let old=mode;mode=m;say();hint='';selected=-1;flip=false;caption='';armed=''
 if(m==='journal'||m==='settings')prev=old
 if(m==='walk'){render('');if(['ride','stairs','pass'].includes(old))fade();focus=null;use.hidden=true;save();return}
 if(m==='home')return home()
 draw();if(m!=='settings'&&m!=='reset'&&m!=='car'&&m!=='phone'&&m!=='pass')save()
}
function draw(){
 const M=mode,stage=s.stage
 let inspect=(label,title,body)=>panel(label,title,body,'walk',true)
 if(M==='reset')return panel('New game','Start over?','This replaces the current investigation when you enter the lobby. Your discovered endings stay.'+row(b('new','Start again','danger')),'home')
 if(M==='settings')return panel('Preferences','Settings',`<p><label>Sound　<input type="range" min="0" max="1" step=".02" value="${options.vol}" id="vol"></label></p><p><label>Look speed　<input type="range" min=".3" max="2" step=".1" value="${options.sens}" id="sens"></label></p>`+row(b('quiet','Reduced scares · '+(options.quiet?'On':'Off')),b('low',options.low?'Graphics · Low':'Graphics · Standard'))+'<p>All dialogue is subtitled. Reduced scares removes abrupt images and loud stings. Final choices need two separate presses.</p><p class="muted">Themes of grief and a child’s death. No graphic violence. Progress saves in this browser.</p><details><summary>Credits</summary>Original story and artwork for 5 Game plan · The Fourth Floor. Rendered with Three.js, MIT licence included in this file. Edition 1.0.</details>','previous')
 if(M==='pause')return panel('02:17   /   paused','Take a breath',`<p>Walk with WASD or ↑ ↓. Turn with ← → or drag. Click a nearby object to inspect it. Press M for continuous mouse look, aim with the dot and click. M or Escape releases the cursor. E also interacts. On mobile, move with the left stick, swipe the scene to look and tap objects or the action button. G follows the journal, F toggles the lamp, P opens messages and J opens the journal. Escape goes back.</p><p>${storable?'Progress saved on this device.':'Storage unavailable. Keep this tab open.'}</p>`+row(b('walk','Resume','primary'),b('settings','Settings'),b('home','Title screen')),'walk')
 if(M==='journal')return panel('Ren Nakamura   /   302','Evidence',`<strong>${goals[stage]}</strong>`+records.slice(0,stage+1).map(t=>`<p>◇　${t}</p>`).join('')+`<details><summary>Messages from Mum</summary>${phone()}</details>`+row(b('hint','Request hint'),b('previous','Return'))+'<p id="hint"></p>','previous')
 if(M==='car')return panel('12 August 2026   /   02:09','Aobane Heights',`<p>The wiper sticks halfway up the glass. A black ribbon hangs from Dad’s key. Three weeks since the funeral and I still expect him to come downstairs.</p><p>My phone vibrates against the dash.</p>`+row(b('phone','Read message · Mum','primary')),'home')
 if(M==='phone')return panel('Ren Nakamura · 33   /   messages','Mum',phone()+row(b(stage<0?'pass':'walk',stage<0?'Examine the envelope →':'Put away','primary')),stage<0?'car':'walk')
 if(M==='pass')return panel('Passenger seat','A key tied in black',paper('青葉荘　AOBANE HEIGHTS<br>Estate of Masao Nakamura<br>Authorised collection · REN NAKAMURA<br><b>302</b>　/　Hand over by 07:00<br>Strip-out begins this morning.')+quote('Dad’s study. Under the window.')+row(b('enter','Take pass and key · Leave car','primary')),'phone')
 if(M==='lobby')return panel('Directory   /   lift replaced 2014','Which floor?',paper('3F　301　302　303　304<br>2F　201　202　203　204<br>1F　101　102　103　104')+'<p>The stairs are sealed for demolition. The key reads 302.</p>'+row(...[1,2,3].map(i=>b('floor'+i,i))))
 if(M==='ride')return panel('02:16   /   going up','Three',quote('Without thinking, I tap twice on the rail.')+'<p>Two knocks come back. From above.</p><p>The lights die. My fingers catch on a familiar scratch. The new steel rail is brass.</p>'+row(b('arrive','Open the doors · 02:17','primary')),'')
 if(M==='plan')return panel('Evacuation plan   /   青葉荘','The roof is above 3.',paper('SOUTH　Lift · Office<br>401　　Photographs<br>402　　Dining room<br>403　　Study<br>404　　Bedroom<br>NORTH　Emergency stairs')+quote('The rooms of our flat. Spread across an entire floor.'))
 if(M==='stairs')return panel('Emergency stairs   /   4F','The same receipt',`<p>Down one flight. Around the corner. Down another. The torn receipt is still at my feet.</p>`+quote(s.stairs>1?'My key says 302. That door says 402.':'I went down.')+row(b('walk','Step onto the landing','primary')),'')
 if(M==='prints'||M==='clips'){
 const photo=M==='prints',a=s[M],done=stage>(photo?1:4)
 if(!photo&&!s.fuse)return inspect('Caretaker’s office','A dead recorder','<p>Four channels. One empty ceramic socket.</p>'+row(b('fuse','Insert ceramic fuse','primary')))
 const cards=a.map((k,i)=>`<section class="${i===selected?'active':''}">${b('pick'+i,(photo&&flip?`<div style="padding:18px 0">◇<br>${dates[k]}<br>─ ${k+1} ─</div>`:art(photo?k:4+k,photo?0:s.watch===i+1?s.watch:0))+(photo?'Print '+(i+1):['Landing','Desk','Corridor','Home video'][k]+' · '+[6,2,8,5][k]))}${b('eye'+k,photo?(s.seen.includes(k)?'✓ Detail':'Inspect'):'Transcript')}</section>`).join('')
 return inspect(photo?'401   /   family rail':'Office   /   archive',photo?'The extra place':'The witness',`<p>${photo?'“Oldest first. I put her mark on the back of every print.”':'Order events, then read the archive seals from left to right. Input 4 is a copy of the family camcorder.'}</p><small>Select two cards to swap them.</small><div class="cards">${cards}</div>`+(caption?quote(caption):'')+(done?paper(records[stage>4&&!photo?5:2]):row(photo?b('flip',flip?'Show fronts':'Turn prints over'):'',b('check',photo?'Slide catch under last print':'Check sequence','primary'))))
 }
 if(M==='tray')return panel('401   /   the tray','A key strikes metal.',paper('402　　★ → 3 → 1 → …<br>“I’ll wait.”')+quote('There she is. In every single picture. In the last one she’s walked right up to the lens.')+screen(11)+row(b('walk','Pocket the key and torn map','primary')),'')
 if(M==='table'){
 if(stage>2)return inspect('402','Yui’s place',paper(records[3]))
 if(s.drawer)return inspect('402   /   open drawer','A folded napkin',paper('中村 結衣　/　Nakamura Yui<br>Class 1–2')+row(b('napkin','Turn it over','primary')))
 inspect('402   /   home movie','Four places, three faces',`<div class="screen" id="film"></div><p id="still"></p>`+row(b('replay','▶ Replay 16 s'),b('next','Next still'),b('freeze','Freeze'))+`<details><summary>Contact sheet</summary>${film.map(t=>'<p>'+t+'</p>').join('')}</details><p>Swap two cups. The camera notch faces you.</p><div class="cups">${s.table.map((k,i)=>b('pick'+i,['↑ Window','→ Shoji','↓ Notch','← Red'][i]+'<br><b>'+cups[k]+'</b>',i===selected?'active':'')).join('')}</div>`+row(b('upright',s.up?'Rabbit · upright':'Right the fallen rabbit'),b('check','Check rings','primary')))
 still();return
 }
 if(M==='napkin')return panel('402   /   crayon','Yui.',paper('For my big brother Ren<br>••　Are you there?　　•••　I’m here.')+quote('I used to tie her shoes together under the table.')+'<p>Under the napkin, a cassette marked “Reserve phone · original” and a minute hand. A drawing shows a boy trying to turn a clock backwards.</p>'+row(b('take','Take both objects','primary')),'table')
 if(M==='clock')return inspect('403   /   Masao’s study','Six missing minutes',stage>3?paper(records[4]):`<p>“Set this to the first moment on reserve.”</p>`+row(...['Summary','Power log','Cassette'].map((l,i)=>b('read'+i,(s.read&1<<i?'✓ ':'')+l)))+log.map((t,i)=>s.read&1<<i?`<p>${t}</p>`:'').join('')+row(`<div class="dial"><i></i>${s.hand?`<i style="transform:rotate(${6*s.min}deg)"></i>`:''}</div>`,s.hand?b('minus','−')+`<span class="digits">02:${String(s.min).padStart(2,'0')}</span>`+b('plus','+'):b('hand','Fit minute hand'),b('check','Confirm','primary')))
 if(M==='record')return panel('12 August 2006   /   carbon copy','The power came back.',paper('02:11　Reserve began<br>02:17　Supply restored · car failure<br>Fatality　/　Female, age 7<br><br>June　/　Reported defect · repair deferred')+quote('Mum said I was asleep.')+`<p>Masao, recorded — I signed the repair request in June. They told me it could wait. I signed the other paper too. I thought I could keep one of you.</p>`+row(b('walk','Take fuse · Office recorder','primary')),'')
 if(M==='witness')return panel('Office   /   channel two unlocked','The boy turns.',screen(7)+`<p>The white stitches. The crescent scar on his thumb. I rub mine. The man in the screen wears my watch.</p>`+quote('I remember that sound. I told myself I went downstairs.')+paper('404　/　Archive seals　6　2　8　5')+row(b('walk','Leave the desk','primary')),'')
 if(M==='keypad')return inspect('404   /   archive lock','Four seals',`<div style="text-align:center" class="digits">${s.code.padEnd(4,'_')}</div><div class="keypad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'C'].map(k=>b('digit'+k,k)).join('')}</div>`+row(b('unlock','Unlock 404','primary')))

 if(M==='bed'){
 const pieces=['Join the torn bridge','Turn over the receipt','Play camcorder','Play channel two','Inspect tickets']
 const pages=['The game is paused. A red umbrella shelters my dry controller. The receipt beside it ends with 2 → 3 → a roof.',paper('11 AUG 2006<br>★ → 3 → 1 → 2 → 3 → 屋上<br>Start at the star. Don’t skip a stop because we’ve been there before. The roof has no button.'),quote('Wait there. I’ll come and get you.')+'My handwriting. I drew a stop above the roof.',screen(11)+quote('Yui — Promise? Even if it takes ages?')+'<p>My thirteen-year-old voice. “Promise. Ride up alone. Be quiet until I come. You can make a wish up there.” I pull her coat out of the doors.</p><p>Mum and Dad had gone to the hospital. I wanted ten minutes to myself. I pressed HOLD and went back to my game.</p>',quote('Yui — Is it all right to make a sound now?<br>I did the two taps.<br>Have I lost?')+'<p>A receiver lifts. A boy breathes in. Click.</p><p>I heard her. I silenced the phone. I sat right here for six minutes, afraid they’d find out. The power came back and the lift fell.</p>'+quote('She was keeping my controller dry.'),paper('YUI　｜　REN<br>Trade tickets. One goes down. One stays to wait.<br>••　Are you there?　　•••　I’m here.')+'<p>I fold the umbrella. Twenty years, and she’s still playing by my rules.</p>']
 return inspect('404   /   the bedroom','The stop beyond the roof',pages[s.bed]+row(s.bed?b('rewind','← Review'):'',b('bednext',pieces[s.bed]||'Take tickets and umbrella','primary')))
 }
 if(M==='route')return inspect('Lift   /   the star drawer','A wooden railway',paper('★ → 3 → 1 → 2 → 3 → 屋上')+'<p>Press each numbered stop once on the toy, in pencil order.</p>'+`<div class="digits">${s.route.padEnd(4,'_')}</div>`+row(...[1,2,3].map(k=>b('stop'+k,'　'+k+'　')),b('clear','Reset')))
 if(M==='call'){
 const texts={quiet:'The bell goes quiet. Shut the doors and she’ll wait again.',exchange:'Your name is in the holder. She goes down. You stay.',talk:'Ren — Yui, it’s Ren. You can talk. The game’s over.<br>Yui — Are you outside?<br>Ren — I am now.',open:'The doors part. She is exactly as tall as I remember.'}
 let commit={quiet:'Close doors',exchange:'Pull exchange lever',open:'Offer red umbrella'}[path]
 return inspect('02:17   /   the last call','Two knocks.',(path==='open'?screen(11):screen(8))+quote(texts[path]||'My voice in the mirror — You can still say you were asleep.')+`<p>Knock plate　${'●'.repeat(tapsMade)+'○'.repeat(3-tapsMade)}</p>`+row(b('tap','Knock'),b('talk','Talk'),b('mute','Silence'),b('ticket',path==='exchange'?'Remove ticket':'Insert Ren’s ticket'),path==='talk'?b('open','Open doors','primary'):'')+(commit?row(b('commit',armed?'Confirm · '+commit:commit,armed?'danger':'primary'),armed?b('cancel','Cancel'):''):''))
 }
 if(M==='coda')return panel('02:18   /   lobby',chosen==='open'?'Four. Three. Two. One.':'The doors close.',chosen==='open'?screen(11)+quote('Yui — You got really big.<br>Ren — I’m sorry I made you wait.<br>Yui — I know. You’re terrible at this game.')+'<p>She takes my hand. The doors open downstairs. Only the umbrella is left in my palm.</p>'+row(b('study','Return to the real 302','primary')):'<p>The bell stops. My reflection is alone. I take the new lift to three.</p>'+row(b('study','Enter 302','primary')),'')
 if(M==='study')return panel('302   /   before dawn','Under the window',paper('NAKAMURA　/　私物<br>Blue steel · the key turns easily.')+row(b('finish','Lift the lid','primary')),'')
 if(M==='end'){
 const title={open:'A reply',quiet:'Quiet',exchange:'Change places'}[chosen]
 let story={open:'The original reports. The tape. Two train tickets. I tuck both into my wallet.'+quote('Mum — Did you find what Dad left?<br>Ren — Yes. Mum, I need to tell you what happened to Yui.<br>Mum — I’ll put the kettle on.')+'The first train passes.',quiet:'Only the shortened report. I lock the box.'+quote('Mum — Did you get the box?<br>Ren — There was nothing else.')+'In the rear-view mirror a fourth window glows above the roof. Two taps come from inside the box.',exchange:screen(12)+'Yui rides down. In the photograph there is only my sister with our parents. Dad’s box waits upstairs, uncollected.'+paper('R. Nakamura　/　Night duty　/　No relief')+'My own boyhood voice tells me to wait. In the glass an adult Yui raises a hand. The clock still reads 02:17.'}[chosen]
 return panel('四階   /   ending '+({open:'01',quiet:'02',exchange:'03'}[chosen])+'   ·   '+s.endings.length+' of 3 discovered',title,story+row(b('retry','Replay last call','primary'),b('home','Title screen')),'')
 }
}
function still(){if($('#film')){$('#film').innerHTML=cupStill(shot);$('#still').textContent=(shot*4+' s  ·  ')+film[shot]}}
function interact(){
 if(!focus||mode!=='walk')return
 world.cancel();let id=focus.id
 if(id==='stairs'){s.stairs++;s.plan=true;world.spawn();tone(118,1.5);return show('stairs')}
 if(id==='plan')s.plan=true
 if(id==='lift'){if(s.stage<6)return say('The buttons are dark. '+goals[s.stage]);id=s.stage===7?'call':'route'}
 if(id==='prints'&&!s.plan){s.plan=true;show('prints');say('The plan behind the frame shows floors 1, 2 and 3. Nothing above.');return}
 if(id.startsWith('door')){
 let k=id.slice(4),need={office:4,table:2,clock:3,bed:5}[k]
 if(s.stage<need)return say(k==='bed'?'Archive not indexed. '+goals[s.stage]:'Locked. '+goals[s.stage])
 if(k==='bed')return show('keypad')
 s.open.push(k);tone(132,.68);save();return say('Door open. Step inside and approach the '+({office:'recorder',table:'table',clock:'desk'}[k])+'.')
 }
 if(id==='office')id='clips'
 show(id)
}
function check(){
 if(mode==='prints'){
 if(!valid.prints(s.prints,s.seen))return say(s.seen.length<2?'Look for her twice. Inspect two different prints.':'The pencil line breaks. Compare the dates.')
 go(2,'tray');scare(9,'[A key strikes the tray.]')
 }else if(mode==='table'){
 if(!valid.table(s.table,s.up)){shot=Math.max(0,s.table.findIndex((v,i)=>v!==i));still();return say(!s.up?'One cup is still on its side.':'A ring is broken. Check the still.')}
 s.drawer=true;tone(154,.6);draw()
 }else if(mode==='clock'){
 if(!valid.clock(s.min,s.read,s.hand))return say(s.read!==7?'Read both records and play the tape.':!s.hand?'A hand is missing.':s.min===17?'RESTORED. Find the beginning.':'Count back from the last cell.')
 go(4,'record');for(let i=0;i<4;i++)tone(478,1,.19,.52*i,461)
 }else if(mode==='clips'){
 let n=s.clips.findIndex((v,i)=>v!==i);if(n<0)n=4
 if(n>s.watch){s.watch=Math.min(3,n);tone(94,1.35,.29)}
 if(valid.clips(s.clips))go(5,'witness')
 else{caption='Broken cut. Follow the '+['falling crane','crane on the ground','HOLD lamp'][n]+'.';draw()}
 if(s.watch===3&&!s.scared){s.scared=true;scare(10,'[Desk bell. A hand reaches for SILENCE.]')}
 }
}
function action(a){
 if(!a)return
 tone(405,.063,.049)
 if(a==='walk'&&mode==='call'){path=armed='';tapsMade=0}
 if(a==='mouse')return toggleMouse()
 if(a==='use')return interact()
 if(a==='hint'){let i=s.stage;hint=hints[i][Math.min(2,s.hints[i]++)];$('#hint').textContent=hint;$('#hint').scrollIntoView({block:'nearest'});return save()}
 if(a==='previous')return show(prev)
 if(a==='new'||a==='continue')return start(a==='continue')
 if(a==='guide'){say(world.guide(s.stage)?'Following the journal. Move to stop.':'Stopped.',1700);return}
 if(a==='lamp'){light=!light;$('#tools button:nth-child(2)').classList.toggle('active',light);return}
 if(a==='quiet'||a==='low'){options[a]=!options[a];draw();save();return}
 if(a==='enter'){world.spawn(true);go(0,'walk');say(touch()?'Left stick to walk. Swipe to look. Tap an object to inspect.':'WASD to walk. Drag to look or press M. Click objects to inspect.',6600);return}
 if(a.startsWith('floor')){if(a!=='floor3')return say('The key is for 302.');show('ride');taps(2);taps(2,1);return}
 if(a==='arrive'){world.spawn();go(1,'walk');tone(93,3,.28,0,45);say('04  /  The building only has three floors.');return}
 if(a==='check')check()
 else if(a==='flip'){flip=!flip;draw()}
 else if(a.startsWith('pick')){
 let n=+a.slice(4),arr=s[mode]
 if(mode==='prints'&&s.stage>1||mode==='clips'&&s.stage>4)return
 if(selected<0)selected=n
 else{[arr[selected],arr[n]]=[arr[n],arr[selected]];selected=-1}
 draw()
 }
 else if(a.startsWith('eye')){let i=+a.slice(3);if(mode==='prints'&&!s.seen.includes(i))s.seen.push(i)
 caption=mode==='prints'?photos[i]:feeds[i];draw()}
 else if(a==='replay'){clearInterval(filmTimer);shot=0;still();filmTimer=setInterval(()=>{if(shot===3)return clearInterval(filmTimer);shot++;still()},4000)}
 else if(a==='freeze')clearInterval(filmTimer)
 else if(a==='next'){clearInterval(filmTimer);shot=(shot+1)%4;still()}
 else if(a==='upright'){s.up=!s.up;draw()}
 else if(a==='take'){go(3,'walk');scare(8,'[A knock from the TV. A man behind my shoulder. The latch at 403 clicks.]')}
 else if(a.startsWith('read')){s.read|=1<<+a.slice(4);if(a==='read2')taps(2);draw()}
 else if(a==='hand'){s.hand=true;draw()}
 else if(a==='minus'||a==='plus'){s.min=(60+s.min+(a==='minus'?-1:1))%60;draw()}
 else if(a==='fuse'){s.fuse=true;draw()}
 else if(a.startsWith('digit')){let k=a.slice(5);s.code=k==='C'?'':k==='⌫'?s.code.slice(0,-1):(s.code+k).slice(0,4);draw()}
 else if(a==='unlock'){if(s.code!=='6285'){s.code='';draw();say('Check the seals in Evidence.')}else{s.open.push('bed');show('walk');say('404 opens. Approach the desk.')}} 
 else if(a==='bednext'||a==='rewind'){if(a==='bednext'&&s.bed===5){go(6,'walk');say('Return to the lift. A star on the brass rail.')}else{s.bed+=a==='rewind'?-1:1;if(s.bed===4)taps(2);draw()}}
 else if(a.startsWith('stop')||a==='clear'){
 s.route=a==='clear'?'':s.route+a.slice(4)
 if(valid.route(s.route)){go(7,'call');taps(2)}
 else{if(s.route.length===4){s.route='';say('The toy rewinds. Trace the pencil line.')}draw()}}
 else if(mode==='call'&&['tap','talk','ticket','mute','open','cancel','commit'].includes(a)){
 if(a==='commit'){
 if(!['quiet','exchange','open'].includes(path))return
 if(!armed){armed=path;draw();return}
 chosen=path;s.pending=chosen==='exchange'?'end':'coda';s.choice=chosen
 if(chosen==='exchange')finish();else show('coda')
 }else{
 armed=''
 if(a==='tap'){path='';tapsMade=(tapsMade+1)%4;taps(1)}
 if(a==='talk'){path=tapsMade===3?'talk':'';if(!path)say('Two small taps. How did her brother answer?')}
 if(a==='mute'||a==='ticket'){tapsMade=0;path=a==='mute'?'quiet':path==='exchange'?'':'exchange'}
 if(a==='open'&&path==='talk')path='open'
 draw()}
 }
 else if(a==='finish')finish()
 else if(a==='retry'){path=armed=chosen=s.pending='';tapsMade=0;world.spawn(false,true);show('call');taps(2)}
 else return show(a)
 save()
}
function finish(){
 if(!s.endings.includes(chosen))s.endings.push(chosen)
 s.pending='end';show('end')
 if(chosen==='quiet')taps(2,.6);else tone(277,3,.13,0,277)
}
document.addEventListener('click',e=>{
 const target=(e.target as HTMLElement).closest('button')
 if(!target)return
 volume(options.vol)
 let a=target.dataset.a
 if(a==='commit'&&e.detail>1)return
 const keep=main.scrollTop,old=mode
 action(a)
 if(old===mode){main.scrollTop=a==='bednext'||a==='rewind'?0:keep;let el=Array.from(main.querySelectorAll('button')).find((b:any)=>b.dataset.a===a) as HTMLElement;el?.focus({preventScroll:true})}
})
main.oninput=e=>{options[e.target.id]=Number(e.target.value);volume(options.vol);save()}
function back(){
 if(mode==='walk')show('pause')
 else if(mode==='pause')show('walk')
 else if(mode==='call'){armed=path='';tapsMade=0;show('walk')}
 else if(main.querySelector('.back'))action(main.querySelector('.back').dataset.a)
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){back();return}
 if(mode!=='walk'){if(e.key==='r'&&mode==='prints')action('flip');if(e.repeat&&e.key==='Enter')e.preventDefault();return}
 let k=e.key.toLowerCase();keys[k]=true
 if(e.repeat)return
 if(k==='tab'||k==='j'){e.preventDefault();show('journal')}
 if(k==='m')toggleMouse()
 if(k==='g')action('guide')
 if(k==='p')show('phone')
 if(k==='f')action('lamp')
 if(k==='e'||k===' '){e.preventDefault();interact()}
})
window.onkeyup=e=>keys[e.key.toLowerCase()]=false
window.onblur=()=>{resetInput();armed='';if(mode==='walk')show('pause');else if(mode==='call')draw();volume(0)}
window.onfocus=()=>{if(mode!=='home')volume(options.vol)}
const touch=()=>matchMedia('(pointer:coarse)').matches
const locked=()=>document.pointerLockElement===canvas
function lockFailed(){say('Mouse look unavailable. Drag the scene to turn.')}
function toggleMouse(){
 if(mode!=='walk')return
 if(locked())return document.exitPointerLock()
 if(!canvas.requestPointerLock)return lockFailed()
 try{canvas.requestPointerLock()?.catch(lockFailed)}catch{lockFailed()}
}
document.addEventListener('pointerlockerror',lockFailed)
document.addEventListener('pointerlockchange',()=>{
 drag=null
 if(locked()&&mode!=='walk')return document.exitPointerLock()
 $('#mouse').textContent=locked()?'M · Release':'Mouse look'
 if(locked())say('Aim and click. M or Escape releases the cursor.',3200)
})
document.addEventListener('mousemove',e=>{
 if(!locked()||mode!=='walk')return
 turn+=e.movementX*options.sens*.0036
 look+=e.movementY*options.sens*.0036
})
canvas.onpointerdown=e=>{
 if(mode!=='walk'||e.button!==0||drag)return
 drag={x:e.clientX,y:e.clientY,len:0,id:e.pointerId}
 if(!locked())canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(mode!=='walk'||locked())return
 if(!drag){
  if(e.pointerType==='mouse')canvas.style.cursor=world.pick(e.clientX,e.clientY)?'pointer':'grab'
  return
 }
 if(drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.len+=Math.hypot(dx,dy)
 if(drag.len<6)return
 const scale=options.sens*(e.pointerType==='touch'?.006:.0036)
 turn+=dx*scale;look+=dy*scale
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const click=drag.len<6
 drag=null
 if(!click||mode!=='walk')return
 const object=locked()?world.pick(innerWidth/2,innerHeight/2):world.pick(e.clientX,e.clientY)
 if(object){focus=object;interact()}
}
const pad=$('#pad')
pad.onpointerdown=e=>{if(mode!=='walk')return;pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return
 let rect=pad.getBoundingClientRect(),a=e.clientX-rect.x-rect.width/2,b=e.clientY-rect.y-rect.height/2,d=Math.max(36,Math.hypot(a,b));stick=[a/d,b/d];$('#pad i').style.transform=`translate(${36*a/d}px,${36*b/d}px)`}
pad.onlostpointercapture=()=>{stick=[0,0];$('#pad i').style.transform=''}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;show('pause');say('Graphics interrupted. Refresh if the picture does not return.')})
canvas.addEventListener('webglcontextrestored',()=>lost=false)
let last=0,lastRain=0
const rain=Array.from({length:190},()=>[Math.random(),Math.random(),Math.random()])
function loop(t){
 requestAnimationFrame(loop)
 let dt=Math.min(.055,(t-last)/1000);last=t
 if(mode==='walk'&&!lost){
 let f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown))-stick[1],v=Number(!!keys.d)-Number(!!keys.a)+stick[0]
 turn+=(Number(!!keys.arrowright)-Number(!!keys.arrowleft))*dt*1.83
 let x=px,z=pz
 world.frame(dt,f,v,turn,look,light,options.low)
 turn=look=0;moveTime+=Math.hypot(x-px,z-pz)
 if(moveTime>.86){moveTime=0;tone(px< -1.4?138:92,.23,.125,0,48);if(Math.random()<.045&&s.stage>0&&s.stage<6)taps(2,.5)}
 }
 if(t-lastRain>48){
 lastRain=t
 if(weather.width!==innerWidth||weather.height!==innerHeight){weather.width=innerWidth;weather.height=innerHeight}
 ctx.clearRect(0,0,innerWidth,innerHeight)
 if(mode==='home'||s.stage<0||mode==='end'){
 ctx.strokeStyle='rgba(192,220,227,.23)';ctx.beginPath()
 for(let [x,y,k] of rain){let a=((x-t*.000037+1000)%1)*innerWidth,h=((y+t*.00053*(k+.6))%1)*innerHeight;ctx.moveTo(a,h);ctx.lineTo(a-5*k,h+22*k)}
 ctx.stroke()
 }
 }
}
chosen=s.choice||''
home();requestAnimationFrame(loop)

