/* PawCare script.js - turns the stacked screens in Petowner.html / Vet.html into a working click-through.
   It does not change your markup; it only groups it into screens and wires the buttons. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const txt=e=>e.textContent.replace(/\s+/g,' ').trim();
  const isAdmin=!!$('section[data-screen]');
  const isVet=!isAdmin&&!!$$('h3').find(h=>/Welcome Vet/i.test(h.textContent));
  const LINKS={owner:'Petowner.html',vet:'Vet.html',admin:'Admin.html'};
  const scriptEl=document.currentScript;

  /* ---- 1. group body nodes into screens ---- */
  const nodes=isAdmin?[]:[...document.body.childNodes].filter(n=>(n.nodeType===1&&n!==scriptEl&&n.tagName!=='SCRIPT')||n.nodeType===8)
  /* when the page is hosted, head tags (title/meta/link/style) can end up in the body: start at the first real screen */
  const startAt=nodes.findIndex(n=>n.nodeType===8&&/creating an account|Log in Form/.test(n.data));if(startAt>0)nodes.splice(0,startAt);
  const OWNER={signup:[0,1],verify:[2,3],login:[4,5],home:[6,7],detail:[8,10],adopted:[11,17],book1:[18,24],book2:[25,40],book3:[41,49],book4:[50,55],booked:[56,56],care1:[57,59],care2:[60,62],care3:[63,63],care4:[64,65],account:[66,86]};
  const VET={login:[0,1],records:[2,9],detail:[10,10],saved:[11,11]};
  const MAP=isAdmin?{}:isVet?VET:OWNER, S={};
  if(isAdmin)$$('section[data-screen]').forEach(sec=>{sec.classList.add('screen');sec.id='s-'+sec.dataset.screen;S[sec.dataset.screen]=sec});
  const top=document.createElement('div');top.id='topbar';
  top.innerHTML='<img src="'+(($('img[src*="Teal"]')||{}).getAttribute?$('img[src*="Teal"]').getAttribute('src'):'')+'" alt=""> PawCare';
  const me=isAdmin?'admin':isVet?'vet':'owner';top.innerHTML+='<span class="views">'+[['owner','Owner'],['vet','Vet'],['admin','Admin']].map(([k,n])=>'<a href="'+LINKS[k]+'"'+(k===me?' class="here"':'')+'>'+n+'</a>').join('')+'</span>';
  document.body.insertBefore(top,document.body.firstChild);
  Object.entries(MAP).forEach(([id,[a,b]])=>{
    const sec=document.createElement('section');sec.className='screen';sec.id='s-'+id;
    const first=nodes[a];first.parentNode.insertBefore(sec,first);
    nodes.slice(a,b+1).forEach(n=>n.nodeType===1&&sec.appendChild(n));
    S[id]=sec;
  });
  /* ---- 2. navigation ---- */
  let cur=null,hist=[];
const P=(d)=>'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  const ICON={paw:P('<circle cx="6" cy="11" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18.5" cy="11" r="1.8"/><path d="M12 12.5c-3 0-5.5 2.6-5.5 5 0 1.6 1.4 2.2 2.6 1.9 1-.3 1.9-.6 2.9-.6s1.9.3 2.9.6c1.2.3 2.6-.3 2.6-1.9 0-2.4-2.5-5-5.5-5z"/>'),cal:P('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),heart:P('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),user:P('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.6-3.7 3.5-5.6 7.5-5.6s6.9 1.9 7.5 5.6"/>'),clip:P('<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5h6v2.5H9zM8.5 12h7M8.5 16h5"/>'),train:P('<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.4"/>'),card:P('<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h3"/>')};
  const TABS=isAdmin?[[ICON.clip,'Records','records'],[ICON.train,'Training','training'],[ICON.card,'Payments','pay'],[ICON.user,'Account','account']]:isVet?[[ICON.clip,'Records','records'],[ICON.user,'Account','account']]:[[ICON.paw,'Adopt','home'],[ICON.cal,'Visits','book1'],[ICON.heart,'Care','care1'],[ICON.user,'Account','account']];
  const GROUP=isAdmin?{records:'records',create:'records',detail:'records',updated:'records',training:'training',trainsaved:'training',pay:'pay',paid:'pay',login:'login',account:'account'}:isVet?{records:'records',detail:'records',saved:'records',login:'login',account:'account'}:{home:'home',detail:'home',adopted:'home',book1:'book1',book2:'book1',book3:'book1',book4:'book1',booked:'book1',care1:'care1',care2:'care1',care3:'care1',care4:'care1',account:'account'};
  const NOTABS=['signup','verify','login'];
  const tabs=document.createElement('div');tabs.id='tabs';
  TABS.forEach(([ic,name,target])=>{const b=document.createElement('button');b.dataset.t=target;b.innerHTML='<span class="ic">'+ic+'</span>'+name;b.onclick=()=>go(target,true);tabs.appendChild(b)});
  document.body.appendChild(tabs);
  function go(id,reset){
    if(!S[id])return;
    if(cur&&!reset&&cur!==id)hist.push(cur);if(reset)hist=[];
    Object.values(S).forEach(s=>s.classList.remove('on'));S[id].classList.add('on');cur=id;document.documentElement.classList.add('paw');
    tabs.style.display=(isVet||isAdmin?id==='login':NOTABS.includes(id))?'none':'flex';
    $$('#tabs button').forEach(b=>b.classList.toggle('on',GROUP[id]===b.dataset.t||(isVet&&b.dataset.t==='records'&&GROUP[id]==='records')));
    fixBacks();
    const bl=$('#bell');if(bl)bl.style.display=(isVet||isAdmin?id==='login':NOTABS.includes(id))?'none':'';
    if(S[id].onshow)S[id].onshow();
    window.scrollTo(0,0);
  }
  function fixBacks(){$$('.back').forEach(e=>{if(e.dataset.fx)return;e.dataset.fx=1;e.setAttribute('role','button');e.setAttribute('tabindex','0');e.setAttribute('aria-label','Go back');
    const t=[...e.childNodes].find(n=>n.nodeType===3&&/^\s*(←|<|&lt;)/.test(n.nodeValue));
    if(t){const rest=t.nodeValue.replace(/^\s*(←|<|&lt;)\s*/,'');const i=document.createElement('i');i.className='arr';i.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
      t.nodeValue=rest;e.insertBefore(i,t);if(!rest.trim())e.classList.add('only')}
    e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();e.click()}})})}
  const back=()=>{const p=hist.pop();if(p)go(p,false),hist.pop?0:0};
  function goBack(){const p=hist.pop();if(p){const h=hist.slice();go(p,true);hist=h}}
  const btns=(sec,re)=>$$('button,a,input[type=button]',S[sec]).filter(b=>re.test(txt(b)||b.value||''));
  const wire=(sec,re,fn)=>btns(sec,re).forEach(b=>b.addEventListener('click',e=>{e.preventDefault();typeof fn==='string'?go(fn):fn(e,b)}));
  /* every heading that starts with an arrow is a back button */
  $$('h3,h4,div,header h3',document).forEach(e=>{if(e.children.length<=1&&/^(←|<)/.test(txt(e))&&txt(e).length<45&&e.closest('.screen')){e.classList.add('back');e.addEventListener('click',goBack)}});
  $$('a[href=""]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));
  function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#17233d;color:#fff;padding:10px 18px;border-radius:10px;z-index:50';document.body.appendChild(t)}t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2200)}



  /* ---- shared: pop-up sheets, notifications, account page ---- */
  function sheet(title,html,onMount){
    let bk=$('#sheet');if(bk)bk.remove();bk=document.createElement('div');bk.id='sheet';bk.className='sheet-back';
    bk.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><div class="sheet-head"><h3>'+title+'</h3><button type="button" class="ghost x" aria-label="Close">&times;</button></div><div class="sheet-body">'+html+'</div></div>';
    document.body.appendChild(bk);const close=()=>bk.remove();
    bk.addEventListener('click',e=>{if(e.target===bk||e.target.closest('.x')||e.target.closest('[data-close]'))close()});
    document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}});
    if(onMount)onMount(bk,close);return bk}
  const NOTES={owner:[['Appointment confirmed','Biscuit with Dr. Arthur Morgan, 9:00 AM','Today'],['Vaccination reminder','Luna is due for a booster next week','Yesterday'],['New pets available','Tiger and Pumpkin are looking for a home','2 days ago']],
    vet:[['New appointment','Luna, 10:00 AM with Dr. Arthur Morgan','Today'],['Record updated','Biscuit: annual check-up saved','Yesterday'],['Follow-up needed','Luna: re-check arthritis in 2 weeks','2 days ago']],
    admin:[['Payment received','Receipt R-2026-00418, ₱5,800.00','Today'],['Training session saved','Biscuit: Basic obedience, Saturdays 9:00 AM','Yesterday'],['Record updated','Pumpkin status changed to Available','2 days ago']]};
  const ROLE=isAdmin?'admin':isVet?'vet':'owner';
  function notes(){sheet('Notifications','<ul class="notes">'+NOTES[ROLE].map(n=>'<li><b>'+n[0]+'</b><span>'+n[1]+'</span><em>'+n[2]+'</em></li>').join('')+'</ul><button type="button" data-close>Mark all as read</button>',(bk,close)=>{const b=$('[data-close]',bk);b.addEventListener('click',()=>{$('#bell').classList.remove('dot');toast('All caught up')})})}
  const bellBtn=document.createElement('button');bellBtn.id='bell';bellBtn.type='button';bellBtn.className='dot';bellBtn.setAttribute('aria-label','Notifications');bellBtn.innerHTML=P('<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>');bellBtn.onclick=notes;top.appendChild(bellBtn);
  $$('.icon').forEach(i=>{if(/🔔/.test(i.textContent)){i.style.cursor='pointer';i.addEventListener('click',notes)}});
  const USER={owner:{name:'Gehlee Nathan',email:'Nathlee@gmail.com',phone:'+63 901 2345 6789',role:'Pet Owner'},vet:{name:'Dr. Arthur Morgan',email:'Vet@gmail.com',phone:'+63 912 345 6789',role:'Veterinarian'},admin:{name:'Admin',email:'admin@gmail.com',phone:'+63 923 456 7890',role:'Administrator'}}[ROLE];
  function menuAction(label,paint){
    if(/Profile/.test(label))sheet('My Profile','<label>Full name</label><input type="text" id="u-name" value="'+USER.name+'"><label>Email address</label><input type="text" id="u-email" value="'+USER.email+'"><label>Contact number</label><input type="text" id="u-phone" value="'+USER.phone+'"><button type="button" data-save>Save changes</button>',(bk,close)=>{$('[data-save]',bk).onclick=()=>{USER.name=$('#u-name').value||USER.name;USER.email=$('#u-email').value||USER.email;USER.phone=$('#u-phone').value||USER.phone;paint();close();toast('Profile updated')}});
    else if(/Settings/.test(label))sheet('Settings','<label class="sw"><span>Push notifications</span><input type="checkbox" checked></label><label class="sw"><span>Email reminders</span><input type="checkbox" checked></label><label class="sw"><span>Appointment alerts</span><input type="checkbox" checked></label><label>Language</label><select><option>English</option><option>Filipino</option></select><button type="button" data-save>Save settings</button>',(bk,close)=>{$('[data-save]',bk).onclick=()=>{close();toast('Settings saved')}});
    else if(/Notifications/.test(label))notes();
    else if(/About/.test(label))sheet('About PawCare','<p>PawCare is a pet care system for adopting pets, booking vet appointments, getting AI care tips and managing pet records, training sessions and payments.</p><p class="muted">Version 1.0 &middot; School project prototype</p><button type="button" data-close>Close</button>');
  }
  function buildAccount(avatarSrc){
    const sec=document.createElement('section');sec.className='screen';sec.id='s-account';S.account=sec;document.body.insertBefore(sec,tabs);
    sec.innerHTML='<h3 class="back">&larr; Profile Information</h3><div class="profile"><img src="'+avatarSrc+'" alt="Profile picture" width="90" height="90"><p><b data-u="name"></b><br><span data-u="email"></span></p><div data-u="phone"></div><p data-u="role"></p><button type="button">👤 My Profile</button><button type="button">⚙️ Settings</button><button type="button">🔔 Notifications</button><button type="button">♙ About App</button><button type="button" class="logout">🚪 Log out</button></div>';
    const paint=()=>{$('[data-u=name]',sec).textContent=USER.name;$('[data-u=email]',sec).textContent=USER.email;$('[data-u=phone]',sec).textContent=USER.phone;$('[data-u=role]',sec).textContent=USER.role};paint();
    $('.back',sec).addEventListener('click',goBack);
    $$('.profile>button',sec).forEach(b=>b.addEventListener('click',()=>{if(/Log out/.test(txt(b))){toast('Logged out');go('login',true)}else menuAction(txt(b),paint)}));
    return paint}
  if(isAdmin){
    const fmt=n=>n;
    wire('login',/^Log in$/,'records');
    /* ---- records ---- */
    const rs=S.records,list=$('[data-list]',rs);list.classList.add('vetlist','admlist');$('[data-head]',rs).classList.add('pagehead');
    const tabBtns=$$('[data-tabs] button',rs);tabBtns.forEach((b,i)=>{b.classList.add('ghost','chip');if(!i)b.classList.add('on')});
    let showArch=false;const hist={};
    const chipCls=st=>st==='Available'?'ok':st==='Pending'?'pend':'adopted';
    const paint=c=>{const ch=$('[data-chip]',c);ch.textContent=c.dataset.status;ch.className='statuschip '+chipCls(c.dataset.status)};
    const addHist=(id,t)=>{(hist[id]=hist[id]||[]).unshift([t,new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+' · Admin'])};
    function prep(c){c.classList.add('rec');paint(c);const bs=$$('button',c);bs[0].onclick=e=>{e.stopPropagation();openDetail(c)};bs[1].onclick=e=>{e.stopPropagation();c.dataset.arch=c.dataset.arch==='1'?'':'1';bs[1].textContent=c.dataset.arch==='1'?'Restore':'Archive';addHist(c.dataset.id,c.dataset.arch==='1'?'Record archived':'Record restored');toast($('b',c).textContent+(c.dataset.arch==='1'?' moved to Archived':' restored'));filter()};bs[0].classList.add('ghost');bs[1].classList.add('ghost')}
    const stats=document.createElement('div');stats.className='stats';$('[data-head]',rs).after(stats);
    function renderStats(){const all=$$('[data-pet]',list).filter(c=>c.dataset.arch!=='1');const n=st=>all.filter(c=>c.dataset.status===st).length;
      stats.innerHTML=[['Active',all.length,''],['Available',n('Available'),'ok'],['Pending',n('Pending'),'pend'],['Adopted',n('Adopted'),'adopted']].map(([l,v,c])=>'<div class="stat '+c+'"><b>'+v+'</b><span>'+l+'</span></div>').join('')}
    function filter(){renderStats();$$('[data-pet]',list).forEach(c=>c.style.display=((c.dataset.arch==='1')===showArch)?'':'none');const any=$$('[data-pet]',list).some(c=>c.style.display!=='none');let e=$('.empty',rs);if(!e){e=document.createElement('p');e.className='empty';list.after(e)}e.textContent=any?'':(showArch?'No archived pets.':'No active pets.')}
    $$('[data-pet]',list).forEach(c=>{prep(c);addHist(c.dataset.id,'Status set to '+c.dataset.status);addHist(c.dataset.id,'Record created')});
    tabBtns.forEach((b,i)=>b.onclick=()=>{showArch=i===1;tabBtns.forEach(x=>x.classList.toggle('on',x===b));filter()});filter();
    wire('records',/^\+ Add Pet$/,'create');
    /* ---- create ---- */
    const cr=S.create;const seg={type:'Dog',gender:'Male'};
    $$('[data-seg]',cr).forEach(g=>{const bs=$$('button',g);bs.forEach((b,i)=>{b.classList.add('ghost','chip');if(!i)b.classList.add('on');b.onclick=()=>{seg[g.dataset.seg]=txt(b);bs.forEach(x=>x.classList.toggle('on',x===b))}})});
    let newPhoto='';const pp=$('#n-photo'),pv=$('[data-photo] img',cr);
    pp.addEventListener('change',()=>{const f=pp.files[0];if(!f)return;if(f.size>4e6){toast('Please pick a photo under 4 MB');pp.value='';return}const r=new FileReader();r.onload=()=>{newPhoto=r.result;pv.src=newPhoto};r.readAsDataURL(f)});
    let nextId=106;
    wire('create',/^Add$/,()=>{const n=$('#n-name').value.trim();if(!n){toast('Please enter a name');$('#n-name').focus();return}
      const c=document.createElement('div');c.dataset.pet='';const id='P-0'+(nextId++);const st=$('#n-status').value;
      Object.assign(c.dataset,{id,breed:$('#n-breed').value||'Mixed',type:seg.type,age:$('#n-age').value||'1',gender:seg.gender,weight:$('#n-weight').value||'5',health:$('#n-health').value||'Healthy',status:st,owner:''});
      c.innerHTML='<p><img src="'+(newPhoto||'paw.jpg')+'" width="150"></p><div>'+id+'</div><b></b><div></div><span data-chip></span><div><button type="button">View</button> <button type="button">Archive</button></div>';
      $('b',c).textContent=n;$$(':scope > div',c)[1].textContent=c.dataset.breed;list.appendChild(c);prep(c);addHist(id,'Record created');
      $$('input[type=text]',cr).forEach(i=>i.value='');newPhoto='';pv.src='paw.jpg';pp.value='';showArch=false;tabBtns.forEach((b,i)=>b.classList.toggle('on',i===0));filter();toast(n+' added to the records');go('records',true)});
    /* ---- detail ---- */
    const dt=S.detail;let curCard=null;
    function openDetail(c){curCard=c;const d=c.dataset;
      $('img',dt).setAttribute('src',$('img',c).getAttribute('src'));$('[data-f=name]',dt).textContent=$('b',c).textContent;
      $('[data-f=sub]',dt).textContent=d.id+' · '+d.breed;
      $('[data-f=chips]',dt).innerHTML='<span>'+d.gender+'</span> <span>'+d.age+' years old</span> <span>'+d.weight+'kg</span>';
      $('#d-health').value=d.health;$('#d-status').value=d.status;showOwner();renderHist();go('detail')}
    function showOwner(){const o=$('[data-owner]',dt);const adopted=$('#d-status').value==='Adopted';o.style.display=adopted?'':'none'}
    $('#d-status').addEventListener('change',showOwner);
    function renderHist(){$('[data-history]',dt).innerHTML=(hist[curCard.dataset.id]||[]).map(h=>'<li><b>'+h[0]+'</b><br><span>'+h[1]+'</span></li>').join('')}
    wire('detail',/^Update$/,()=>{const d=curCard.dataset,st=$('#d-status').value,hc=$('#d-health').value;
      if(st!==d.status)addHist(d.id,'Status changed to '+st);if(hc!==d.health)addHist(d.id,'Health condition updated to '+hc);
      d.status=st;d.health=hc;paint(curCard);$('[data-sum]',S.updated).innerHTML='<b>'+(d.name||$('b',curCard).textContent)+'</b><span>Status: '+st+'</span><em>Health: '+hc+'</em>';go('updated')});
    S.updated.innerHTML='<div class="donebox savedbox"><div class="tick"><img src="'+($('img',S.updated)||{getAttribute:()=>'health saved.png'}).getAttribute('src')+'" alt="" width="64"><span class="chk">&#10003;</span></div><h3>Pet Records Updated</h3><p class="sub">The changes were saved to the pet record.</p><div class="sumline" data-sum></div><div class="actions"><button type="button" data-a="1">View records</button><button type="button" class="ghost" data-a="2">Back to home</button></div></div>';
    $$('[data-a]',S.updated).forEach(x=>x.addEventListener('click',()=>go('records',true)));
    /* ---- training ---- */
    const tr=S.training;$$('label',tr).forEach(l=>l.classList.add('opt'));$$('[data-pets],[data-sched]',tr).forEach(d=>d.classList.add('opts'));
    wire('training',/^Save Session$/,()=>{const p=$('input[name=tpet]:checked',tr).value,sc=$('input[name=tsched]:checked',tr).value;
      const sl=$('input[name=tsched]:checked',tr).closest('label'),when=sl?txt($('p',sl)):'';
      $('[data-sum]',S.trainsaved).innerHTML='<b>'+p+'</b><span>'+sc+(when?' · '+when:'')+'</span><em>Trainer: '+($('#t-trainer').value||'TBA')+' · '+($('#t-loc').value||'TBA')+'</em>';go('trainsaved')});
    const doneHTML=(src,title,sub,primary,secondary)=>'<div class="donebox savedbox"><div class="tick"><img src="'+src+'" alt="" width="64"><span class="chk">&#10003;</span></div><h3>'+title+'</h3><p class="sub">'+sub+'</p><div class="sumline" data-sum></div><div class="actions"><button type="button" data-a="1">'+primary+'</button><button type="button" class="ghost" data-a="2">'+secondary+'</button></div></div>';
    const srcOf=(sec,fb)=>($('img',sec)||{getAttribute:()=>fb}).getAttribute('src');
    S.trainsaved.innerHTML=doneHTML(srcOf(S.trainsaved,'sched.png'),'Pet Training Session Saved','The session was added to the training schedule.','Back to training','View records');
    $$('[data-a]',S.trainsaved).forEach(x=>x.addEventListener('click',()=>go(x.dataset.a==='1'?'training':'records',true)));
    /* ---- payment ---- */
    $$('[data-methods] label',S.pay).forEach(l=>l.classList.add('opt'));$('[data-methods]',S.pay).classList.add('opts');
    $$('[data-bill]').forEach(b=>b.classList.add('bill'));
    wire('pay',/^PAY/,()=>{const m=$('input[name=pm]:checked',S.pay).value;$('[data-rdate]',S.paid).textContent=new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+' · Paid via '+m;go('paid')});
    wire('paid',/Download/,()=>{toast('Receipt downloaded');try{window.print()}catch(e){}});wire('paid',/^Close$/,()=>go('pay',true));
    buildAccount('jennieprofile.webp');
    window.pawGo=go;go('login');return;
  }
  if(isVet){
    wire('login',/^Log in$/,'records');
    /* records */
    const rs=S.records;const cards=$$(':scope > div',rs).filter(d=>$('img',d)&&$('b',d)&&!$('input',d));
    const list=document.createElement('div');list.className='vetlist';cards[0].before(list);cards.forEach(c=>{c.classList.add('rec');list.appendChild(c)});
    const head=$(':scope > div',rs);const sr=$('input[type=text]',head);
    if(sr){sr.parentNode.classList.add('searchrow');sr.addEventListener('input',()=>cards.forEach(c=>c.style.display=txt(c).toLowerCase().includes(sr.value.toLowerCase())?'':'none'))}
    const ASSIGNED=['Biscuit','Luna','Tiger'];
    const filt=()=>{const on=$('button.on',head);const all=on&&/All/i.test(txt(on));const q=sr?sr.value.toLowerCase():'';cards.forEach(c=>{const n=txt($('b',c));c.style.display=((all||ASSIGNED.includes(n))&&txt(c).toLowerCase().includes(q))?'':'none'})};
    $$('button',head).forEach((b,i)=>{b.classList.add('ghost','chip');if(i===0)b.classList.add('on');b.onclick=()=>{$$('button',head).forEach(x=>x.classList.toggle('on',x===b));filt()}});
    if(sr)sr.addEventListener('input',filt);filt();
    const PETS={Biscuit:{breed:'Labrador',age:'4 Years Old',sex:'Male',kg:'18kg',health:'Healthy',img:0,hist:[['Annual check-up','Dr. Arthur Morgan · Oct 12, 2026'],['Rabies vaccine','Dr. Arthur Morgan · Mar 3, 2026']]},
      Luna:{breed:'Siamese',age:'2 Years Old',sex:'Female',kg:'4kg',health:'Mild Arthritis',img:0,hist:[['Joint supplement prescribed','Dr. Arthur Morgan · Sep 20, 2026']]},
      Tiger:{breed:'Aspin',age:'5 Years Old',sex:'Male',kg:'14kg',health:'Healthy',img:0,hist:[['Deworming','Dr. Johana Maisston · Aug 8, 2026']]},
      Pumpkin:{breed:'Rabbit',age:'1 Year Old',sex:'Female',kg:'2kg',health:'Healthy',img:0,hist:[['Wellness check','Dr. Rrip Vann Winkle · Jul 14, 2026']]}};
    const dv=S.detail;const old=dv.firstElementChild;const oldForm=$$('input,textarea',old);
    dv.innerHTML='<h4 class="back">&larr; Pet Health Records</h4><div class="vetdetail"><p><img alt=""></p><span><p data-v=status></p><div><div data-v=sex></div><div data-v=age></div><div data-v=kg></div></div><b data-v=name></b><div data-v=breed></div><div data-v=health></div></span>'+
      '<h5>Add health record</h5><label>Diagnosis</label><input type="text" id="v-dx" placeholder="e.g. Skin allergy"><label>Treatment</label><input type="text" id="v-tx" placeholder="e.g. Medicated bath"><label>Prescription</label><input type="text" id="v-rx" placeholder="e.g. Antihistamine 5mg"><label>Date</label><input type="datetime-local" id="v-dt">'+
      '<p><button type="button" data-save>Save</button></p><h5>History</h5><ul data-history class="hist"></ul></div>';
    let curPet='Biscuit';
    const paintHist=()=>{$('[data-history]',dv).innerHTML=PETS[curPet].hist.map(h=>'<li><b>'+h[0]+'</b><br><span>'+h[1]+'</span></li>').join('')};
    cards.forEach(c=>c.addEventListener('click',()=>{const nm=txt($('b',c));const p=PETS[nm]||PETS.Biscuit;curPet=nm;
      $('img',dv).setAttribute('src',$('img',c).getAttribute('src'));
      $('[data-v=name]',dv).textContent=nm;$('[data-v=breed]',dv).textContent=p.breed;$('[data-v=health]',dv).textContent='Health: '+p.health;
      $('[data-v=sex]',dv).textContent=p.sex;$('[data-v=age]',dv).textContent=p.age;$('[data-v=kg]',dv).textContent=p.kg;
      const st=$('[data-v=status]',dv);st.textContent=p.health==='Healthy'?'Healthy':'Under care';st.className=p.health==='Healthy'?'':'warn';
      ['v-dx','v-tx','v-rx','v-dt'].forEach(id=>$('#'+id).value='');paintHist();go('detail')}));
    $('.back',dv).addEventListener('click',goBack);
    $('[data-save]',dv).addEventListener('click',()=>{const dx=$('#v-dx').value.trim()||'Check-up',dt=$('#v-dt').value;
      const d=dt?new Date(dt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
      PETS[curPet].hist.unshift([dx,USER.name+' · '+d]);$('[data-sum]',S.saved).innerHTML='<b>'+curPet+'</b><span>'+dx+'</span><em>'+d+'</em>';go('saved')});
    const hsrc=($('img',S.saved)||{getAttribute:()=>'health saved.png'}).getAttribute('src');
    S.saved.innerHTML='<div class="donebox savedbox"><div class="tick"><img src="'+hsrc+'" alt="" width="64"><span class="chk">&#10003;</span></div><h3>Pet Health Records Saved</h3><p data-sub class="sub">The health record was added to the pet\'s history.</p><div class="sumline" data-sum></div><div class="actions"><button type="button" data-a="rec">View records</button><button type="button" class="ghost" data-a="home">Back to home</button></div></div>';
    $$('[data-a]',S.saved).forEach(x=>x.addEventListener('click',()=>go('records',true)));
    buildAccount('jennieprofile.webp');
    window.pawGo=go;go('login');return;
  }

  /* ================= PET OWNER ================= */
  $$('input[type=text]',S.signup).forEach(i=>{if(/8 char/i.test(i.placeholder))i.type='password'});
  $$('input[type=text]',S.login).forEach(i=>{if(/Password/i.test(i.placeholder))i.type='password'});
  wire('signup',/^Create Account$/i,()=>{toast('Account created. Welcome!');go('home',true)});
wire('signup',/^Login$/i,'login');
  S.verify.querySelector('div').classList.add('verify');
  wire('verify',/^Verify$/,'home');wire('verify',/Resend/,()=>toast('Code sent again'));
  $$('input[type=button]',S.verify).forEach((b,i,a)=>{b.type='text';b.maxLength=1;b.style.textAlign='center';b.oninput=()=>a[i+1]&&a[i+1].focus()});
  wire('login',/^Log in$/,()=>{toast('Welcome back!');go('home',true)});wire('login',/Create Account/i,'signup');
  /* home / adopt */
  const home=S.home;home.classList.add('home');
  /* the home markup has unclosed <div>s, so read the pets out of it and rebuild clean cards */
  const srow=$$('div',home).filter(d=>$(':scope > input[type=text]',d)).pop();
  const pets=[];let curp=null;
  $$('img,b,div,button',home).forEach(e=>{
    if(srow.contains(e))return;
    if(e.tagName==='IMG'){curp={img:e.getAttribute('src'),lines:[],btns:[]};pets.push(curp)}
    else if(!curp)return;
    else if(e.tagName==='B'&&!curp.name)curp.name=txt(e);
    else if(e.tagName==='DIV'&&!e.children.length&&txt(e))curp.lines.push(txt(e));
    else if(e.tagName==='BUTTON'&&!e.closest('nav'))curp.btns.push(txt(e));
  });
  const heading=document.createElement('div');heading.innerHTML='<h3>Adopt a pet</h3>';
  [...home.children].forEach(c=>c.remove());
  home.append(heading,srow);
  pets.filter(p=>p.name).forEach(p=>{const c=document.createElement('div');c.className='petcard';
    c.innerHTML='<p><img src="'+p.img+'" alt="'+p.name+'"></p><b>'+p.name+'</b><div>'+(p.lines[0]||'')+'</div><div>'+(p.lines[1]||'')+'</div><div>'+p.btns.map(t=>'<button>'+t+'</button>').join(' ')+'</div>';home.appendChild(c)});
  const cards=$$(':scope > .petcard',home);
  cards.forEach(c=>{const bs=$$('button',c);if(bs[0])$('p',c).appendChild(bs[0]).classList.add('badge')});
  const hero=document.createElement('div');hero.className='hero';hero.innerHTML='<div><span class="eyebrow">PawCare Adoption</span><h2>Find your new best friend</h2><p>Meet pets waiting for a loving home. Pick one, see their details and adopt in a few taps.</p></div><svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><ellipse cx="14" cy="30" rx="6" ry="8"/><ellipse cx="26" cy="16" rx="6" ry="8"/><ellipse cx="42" cy="16" rx="6" ry="8"/><ellipse cx="53" cy="30" rx="6" ry="8"/><path d="M32 33c-9 0-16 7-16 14 0 5 4 7 8 6 3-1 5-2 8-2s5 1 8 2c4 1 8-1 8-6 0-7-7-14-16-14z"/></g></svg>';
  home.insertBefore(hero,heading);heading.style.display='none';
  srow.classList.add('searchrow');
  const fb=$$('button',srow);fb.forEach((b,i)=>{b.classList.add('ghost','chip');if(!i)b.classList.add('on')});
  cards.forEach(c=>{$$('button',c).forEach(b=>{const t=txt(b);if(t==='Available')b.classList.add('ok');else if(t==='Pending')b.classList.add('pend');else if(/Unavailable/.test(t)){b.classList.add('ghost');b.disabled=true}})});
  function filt(){const q=($('input[type=text]',srow).value||'').toLowerCase(),f=($$('button.on',srow)[0]||{textContent:'All'}).textContent;
    cards.forEach(c=>{const t=txt(c);let ok=t.toLowerCase().includes(q);
      if(f==='Dogs')ok=ok&&/Labrador|Aspin/.test(t);if(f==='Cats')ok=ok&&/Siamese/.test(t);if(f==='Available')ok=ok&&$$('button',c)[0].textContent.trim()==='Available';c.style.display=ok?'':'none'})}
  fb.forEach(b=>b.addEventListener('click',()=>{fb.forEach(x=>x.classList.toggle('on',x===b));filt()}));$('input[type=text]',srow).addEventListener('input',filt);
  const detail=S.detail;
  cards.forEach(c=>$$('button',c).filter(b=>/Select/.test(txt(b))).forEach(b=>b.addEventListener('click',()=>{
    const nm=$('b',c).textContent,im=$('img',c).getAttribute('src'),line=txt($$(':scope > div',c)[0]).split('·'),hl=txt($$(':scope > div',c)[1]);
    $('img',detail).setAttribute('src',im);const bb=$('b',detail);bb.textContent=nm;
    const sp=$('span',detail);const ds=$$(':scope > div',sp);
    const chips=$$(':scope > div:first-of-type > div',sp);if(chips[0]&&line[2])chips[0].textContent=line[2].trim();if(chips[1]&&line[1])chips[1].textContent=line[1].trim();
    const kids=[...sp.children];const bi=kids.indexOf(bb);if(kids[bi+1])kids[bi+1].textContent=line[0].trim();if(kids[bi+2])kids[bi+2].textContent=hl;
    $$('h5',detail).forEach(h=>h.textContent='About '+nm);const ab=$('h5',detail).nextElementSibling;if(ab)ab.textContent=nm+' is a lovely '+line[0].trim().toLowerCase()+' who is looking for a caring home.';
    go('detail');window._pet={name:nm,img:im,meta:line.join('·')}})));
  detail.classList.add('detail');
  wire('detail',/^Adopt Pet$/,()=>{const nm=txt($('b',detail));const c=cards.find(x=>$('b',x).textContent===nm);
    if(c){const bs=$$('button',c);bs[0].textContent='Pending';bs[0].className='badge pend';if(bs[1]){bs[1].textContent='Unavailable';bs[1].className='ghost';bs[1].disabled=true}}
    const pm=window._pet||{};$('[data-sum]',S.adopted).innerHTML='<b>'+nm+'</b><span>'+((pm.meta&&pm.name===nm?pm.meta:'')||(($('b',detail).nextElementSibling||{}).textContent||'')).replace(/\s*·\s*/g,' · ')+'</span><em>Status: Pending approval</em>';go('adopted');toast(nm+' is now yours. Congratulations!')});
  const asrc=($('img',S.adopted)||{getAttribute:()=>'360_F_744786977_WNxwCAMr20f7LIHt4qnq7GjCjEvso761.webp'}).getAttribute('src');
  S.adopted.innerHTML='<div class="donebox savedbox adoptbox"><div class="tick"><img src="'+asrc+'" alt="" width="84"></div><h3>Pet Adopted</h3><p class="sub">Congratulations! Your adoption request was received.</p><div class="sumline" data-sum></div><div class="actions"><button type="button" data-a="1">Book a vet appointment</button><button type="button" class="ghost" data-a="2">Back to home</button></div></div>';
  $$('[data-a]',S.adopted).forEach(x=>x.addEventListener('click',()=>go(x.dataset.a==='1'?'book1':'home',true)));
  /* booking */
  const sel={pet:'Biscuit',vet:'Dr. Arthur Morgan',day:'',time:'9:00 AM'};
  ['book1','book2','book3','book4'].forEach((id,i)=>{const st=$$(':scope > div',S[id]).find(d=>/^1\s*Pet\s*2\s*Vet/.test(txt(d)));if(st){st.classList.add('stepper');[...st.children].forEach((c,j)=>c.classList.add(j<i?'done':j===i?'cur':'x'))}});
  const m1=$('main',S.book1);const labs1=$$('label',m1);labs1.forEach(l=>l.classList.add('opt'));labs1[0].parentNode.parentNode.classList.add('opts');
  $$('div',m1).filter(d=>$(':scope > label',d)).forEach(d=>d.classList.add('opts'));
  if(labs1[0])$('input',labs1[0]).checked=true;
  wire('book1',/Next/,'book2');
  /* vet cards */
  const b2=S.book2;
  /* the vet list markup has an unclosed <div>, so read the data out of it and rebuild clean cards */
  const vets=$$('input[name=Vet]',b2).map(inp=>{const name=inp.value;const sp=$$('span',b2).find(x=>txt(x)===name);
    const img=inp.closest('div').querySelector('img');return {name,spec:sp&&sp.nextElementSibling?txt(sp.nextElementSibling):'',img:img?img.getAttribute('src'):''}});
  const stepEl=$('.stepper',b2),foot=$('footer',b2);
  [...b2.children].forEach(c=>{if(c!==stepEl&&c!==foot&&!c.contains(stepEl)&&c.tagName!=='H4'&&!c.classList.contains('back'))c.remove()});
  const dayLabels=['Mon','Tue','Wed','Thu','Fri'];
  vets.forEach((v,i)=>{const w=document.createElement('div');w.className='vetcard';
    w.innerHTML='<div><img src="'+v.img+'" alt=""><input type="radio" name="Vet" value="'+v.name+'"></div><span>'+v.name+'</span><div>'+v.spec+'</div><div>'+dayLabels.map(d=>'<label><input type="radio" name="appointment_day_'+i+'" value="'+d+'"><span>'+d+'</span></label>').join('')+'</div>';
    foot.before(w);
    w.addEventListener('click',e=>{if(e.target.closest('label'))return;$$('.vetcard',b2).forEach(x=>x.classList.remove('sel'));w.classList.add('sel');$('input[name=Vet]',w).checked=true;sel.vet=v.name});
  });$('.vetcard',b2).click();
  
  wire('book2',/Back/,'book1');wire('book2',/Continue/,'book3');
  /* schedule */
  const b3=S.book3;$$('label',b3).forEach(l=>l.classList.add('chipl'));$$('div',b3).filter(d=>$(':scope > label',d)).forEach(d=>d.classList.add('chips'));
  const di=$('input[type=date]',b3);di.value='';di.parentNode.style.display='none';
  const calBox=document.createElement('div');calBox.className='cal';di.parentNode.after(calBox);
  const today=new Date();today.setHours(0,0,0,0);let vm=new Date(today.getFullYear(),today.getMonth(),1);
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  function drawCal(){const first=new Date(vm.getFullYear(),vm.getMonth(),1),days=new Date(vm.getFullYear(),vm.getMonth()+1,0).getDate();
    let h='<div class="cal-head"><button type="button" class="ghost" data-m="-1" aria-label="Previous month">&lsaquo;</button><b>'+vm.toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</b><button type="button" class="ghost" data-m="1" aria-label="Next month">&rsaquo;</button></div><div class="cal-grid">'+['S','M','T','W','T','F','S'].map(x=>'<span>'+x+'</span>').join('');
    for(let i=0;i<first.getDay();i++)h+='<span></span>';
    for(let d=1;d<=days;d++){const dt=new Date(vm.getFullYear(),vm.getMonth(),d);const off=dt<today||dt.getDay()===0;
      const cl=[iso(dt)===iso(today)?'today':'',di.value===iso(dt)?'sel':''].filter(Boolean).join(' ');
      h+='<button type="button" data-d="'+iso(dt)+'"'+(off?' disabled':'')+(cl?' class="'+cl+'"':'')+'>'+d+'</button>'}
    calBox.innerHTML=h+'</div><div class="cal-note">Clinic is closed on Sundays.</div>';
    const prev=$('[data-m="-1"]',calBox);if(vm<=new Date(today.getFullYear(),today.getMonth(),1))prev.disabled=true}
  calBox.addEventListener('click',e=>{const m=e.target.closest('[data-m]'),d=e.target.closest('[data-d]');
    if(m&&!m.disabled){vm=new Date(vm.getFullYear(),vm.getMonth()+ +m.dataset.m,1);drawCal()}
    if(d&&!d.disabled){di.value=d.dataset.d;drawCal()}});
  {const n=new Date(today);do{n.setDate(n.getDate()+1)}while(n.getDay()===0);di.value=iso(n);vm=new Date(n.getFullYear(),n.getMonth(),1);const t9=$('input[name=Time][value="9:00 AM"]',b3);if(t9)t9.checked=true}
  drawCal();
  wire('book3',/Back/,'book2');wire('book3',/Continue/,'book4');
  const sum=$$(':scope > div',S.book4).find(d=>$('img',d)&&$('b',d));sum.classList.add('summary');
  S.book4.onshow=()=>{
    const pr=$('input[name=pet]:checked',m1);const pl=pr?pr.closest('label'):labs1[0];
    $('b',sum).textContent=txt($('b,h4',pl));$('img',sum).setAttribute('src',$('img',pl).getAttribute('src'));
    const mid=$$(':scope > div',sum)[0];if(mid)mid.textContent=txt($('p',pl)).replace(/ · /g,'·');
    const sp=$$('span',sum);sp[0].textContent=sel.vet;
    const d=di.value?new Date(di.value+'T00:00'):null;sp[1].textContent=d?d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'Choose a date';
    const t=$('input[name=Time]:checked',b3);sp[2].textContent=t?t.value.replace('<',''):'Choose a time';
  };
  wire('book4',/Back/,'book3');
  const bsrc=($('img',S.booked)||{getAttribute:()=>'scheda.png'}).getAttribute('src');
  S.booked.innerHTML='<div class="donebox savedbox"><div class="tick"><img src="'+bsrc+'" alt="" width="64"><span class="chk">&#10003;</span></div><h3>Appointment Scheduled</h3><p class="sub">We will remind you before your visit.</p><div class="sumline" data-sum></div><div class="actions"><button type="button" data-a="1">Back to home</button><button type="button" class="ghost" data-a="2">Book another appointment</button></div></div>';
  $$('[data-a]',S.booked).forEach(x=>x.addEventListener('click',()=>{if(x.dataset.a==='1')go('home',true);else{go('book1',true)}}));
  wire('book4',/Schedule Appointment/,()=>{const sp=$$('span',sum);
    $('[data-sum]',S.booked).innerHTML='<b>'+txt($('b',sum))+'</b><span>'+txt(sp[0])+'</span><em>'+txt(sp[1])+' · '+txt(sp[2])+'</em>';go('booked');toast('Appointment scheduled')});
  /* AI care */
  const c1=S.care1;$$('label',c1).forEach(l=>l.classList.add('opt'));$$('section > div',c1).forEach(d=>d.classList.add('opts'));
  let cp={name:'Biscuit',img:$('img',c1).getAttribute('src')};
  const orig=new WeakMap();
  function applyPet(name){
    const p=pets.find(x=>x.name===name)||pets[0];const parts=(p.lines[0]||'').split('·').map(x=>x.trim());const hl=(p.lines[1]||'').replace(/^Health:\s*/,'');
    ['care2','care3','care4'].forEach(id=>{
      const w=document.createTreeWalker(S[id],NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){
        if(!orig.has(n))orig.set(n,n.nodeValue);let v=orig.get(n);
        v=v.replace(/Biscuit/g,p.name).replace(/Labrador/g,parts[0]||'').replace(/2 years old/g,parts[1]||'').replace(/\b2 years\b/g,(parts[1]||'').replace(' old','')).replace(/\bMale\b/g,parts[2]||'').replace(/\bHealthy\b/g,hl);
        n.nodeValue=v}
      $$('img',S[id]).forEach(i=>{if(/istockphoto|b62f|da2b/.test(i.getAttribute('src'))||i.dataset.pet)i.dataset.pet=1,i.setAttribute('src',p.img)});
    });
    renderRecs(parts[0]||'');
  }
  const RECS={
    dog:['Schedule regular veterinary checkups and keep vaccinations up to date.','Brush the coat regularly to reduce shedding and keep the fur healthy.','Maintain at least 30-60 mins of daily physical activity such as walks or playtime.','Provide a balanced, high-quality diet appropriate for adult dogs. Include protein-rich foods and clean water at all times.'],
    cat:['Book yearly checkups and keep vaccines, deworming and flea control current.','Brush short fur weekly and trim the nails every few weeks to keep the coat shiny.','Give 15-30 mins of play every day with toys, climbing and scratching posts.','Feed a protein-rich cat food in measured portions and keep fresh water available.'],
    aspin:['Schedule regular veterinary checkups and keep anti-rabies and other vaccines up to date.','Brush the short coat weekly and give a bath every 3-4 weeks to keep the skin clean.','Provide at least 45-60 mins of daily walks or play to burn off energy.','Give a balanced adult dog diet with enough protein, and avoid table scraps and too many treats.']};
  function renderRecs(breed){const k=/siamese|persian|cat/i.test(breed)?'cat':/aspin/i.test(breed)?'aspin':'dog';const ps=$$('article p',S.care3);ps.forEach((p,i)=>{if(RECS[k][i])p.textContent=RECS[k][i]});
    const tp=$$('li',S.care4);if(tp.length&&k==='cat'){tp[2].textContent='Use gentle, reward-based training and give plenty of attention.'}else if(tp.length){tp[2].textContent='Use positive reinforcements during training.'}}
  wire('care1',/Get Recommendation/,()=>{const r=$('input:checked',c1);applyPet(r?txt($('b',r.closest('label'))):'Biscuit');go('care2')});
  wire('care2',/Change Pet/,'care1');
  const gen=$$('button',S.care2).find(b=>b.closest('#recommendations'));
  const tabsBtn=(id,tabs)=>{};
  /* AI Pet Care screens laid out like the paper prototype: pet bar, underlined tabs, boxed list */
  ['care2','care3','care4'].forEach(id=>{const sc=S[id];const pb=$$('section',sc).find(x=>$('img',x)&&!$('article',x));if(pb)pb.classList.add('petbar');const nv=$('nav',sc);if(nv){nv.classList.add('tabs2');$$('button',nv).forEach(b=>b.classList.remove('ghost','chip'))}});
  const tabset=(id,which)=>{$$('.tabs2 button',S[id]).forEach(b=>b.classList.toggle('on',(which==='info')===/Info/.test(txt(b))))};
  const pinfo=$('#pet-info',S.care2),prec=$('#recommendations',S.care2);
  if(prec&&!$('.recintro',prec)){const ip=document.createElement('p');ip.className='recintro';ip.textContent="Get AI-generated care tips based on Biscuit's breed, age, and health.";prec.insertBefore(ip,prec.firstChild)}
  const showTab=w=>{if(pinfo)pinfo.style.display=w==='info'?'':'none';if(prec)prec.style.display=w==='rec'?'':'none';tabset('care2',w)};
  S.care2.onshow=()=>showTab('info');showTab('info');
  wire('care2',/^Pet Info$/,()=>showTab('info'));
  wire('care2',/^Recommendation/,()=>showTab('rec'));
  tabset('care3','rec');tabset('care4','info');$$('.tabs2 button',S.care4).forEach(b=>b.classList.remove('on'));
  wire('care4',/^Pet Info$/,'care2');wire('care4',/^Recommendation/,'care3');
  wire('care3',/^Recommendation/,()=>{});
  if(gen)gen.addEventListener('click',()=>{gen.disabled=true;const old=gen.innerHTML;gen.innerHTML='<span class="spin"></span> Generating…';setTimeout(()=>{gen.disabled=false;gen.innerHTML=old;go('care3')},1200)});
  wire('care3',/^Pet Info$/,()=>{go('care2');showTab('info')});
  wire('care3',/Continue/,'care4');
  const lastBtn=$$('button',S.care4).pop();if(lastBtn)lastBtn.addEventListener('click',()=>go('care1'));
  $$('a',S.care4).forEach(a=>a.addEventListener('click',()=>go('home',true)));
  /* account */
  const pw=document.createElement('div');pw.className='profile';[...S.account.children].forEach(n=>pw.appendChild(n));S.account.appendChild(pw);
  (function(){const paint=()=>{const b=$('b',S.account);b.textContent=USER.name;b.nextSibling&&0;const p=b.parentNode;p.innerHTML='<b>'+USER.name+'</b><br>'+USER.email;const ph=$$('div',S.account).find(d=>$('img[src*=flag]',d));if(ph)ph.lastChild.nodeValue=USER.phone};
    $$('button',S.account).forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const t=txt(b);if(/Log out/.test(t)){toast('Logged out');go('login',true)}else menuAction(t,paint)}));
    /* care: Edit pet info */
    const eb=$$('button',S.care2).find(b=>/^Edit$/.test(txt(b)));
    if(eb)eb.addEventListener('click',()=>{const rows=$$('#pet-info > div',S.care2).map(d=>$$('p',d)[$$('p',d).length-1]);const cur=rows.map(r=>r.textContent.replace(/^Health Condition:\s*/,''));
      sheet('Edit Pet Information','<label>Breed</label><input type="text" id="e-b" value="'+cur[0]+'"><label>Age</label><input type="text" id="e-a" value="'+cur[1]+'"><label>Gender</label><select id="e-g"><option>Male</option><option>Female</option></select><label>Health condition</label><input type="text" id="e-h" value="'+cur[3]+'"><button type="button" data-save>Save changes</button>',(bk,close)=>{$('#e-g').value=cur[2];
        $('[data-save]',bk).onclick=()=>{rows[0].textContent=$('#e-b').value;rows[1].textContent=$('#e-a').value;rows[2].textContent=$('#e-g').value;rows[3].textContent='Health Condition: '+$('#e-h').value;close();toast('Pet information updated')}})});
  })();

  /* radios inside care/appointment: highlight handled by CSS :has */
  window.pawGo=go;
  go('signup');
})();
