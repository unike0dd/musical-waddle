

const STORAGE_KEY='gabo:talent:workspace:v1';

function openMediaDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open('gabo-talent-media',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('files'))request.result.createObjectStore('files',{keyPath:'key'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function mediaRecord(key){const db=await openMediaDb();return new Promise((resolve,reject)=>{const r=db.transaction('files','readonly').objectStore('files').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function putMedia(key,blob){const db=await openMediaDb();return new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put({key,blob,name:blob.name||key,size:blob.size});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function deleteMedia(key){const db=await openMediaDb();return new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function restoreMedia(){const [photo,resume]=await Promise.all([mediaRecord('photo'),mediaRecord('resume')]);if(photo?.blob){if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=URL.createObjectURL(photo.blob)}if(resume?.blob){if(uploadedPdfUrl)URL.revokeObjectURL(uploadedPdfUrl);uploadedPdf={name:resume.name,size:resume.size};uploadedPdfUrl=URL.createObjectURL(resume.blob)}if(photo||resume)render()}
window.addEventListener('pagehide',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);if(uploadedPdfUrl)URL.revokeObjectURL(uploadedPdfUrl)});

const $=id=>document.getElementById(id),E=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
let privacy={sharePicture:false,shareLocation:true,shareContact:true},photoUrl='';
let es=false,dark=false,page=0,focusId=0,expandedId=null,returnPage=0,filter=0,profile,sections,contacts,apps,timer,retentionTimer,offer=3,version=0,dragFrom=null,resumeExpanded=false,uploadedPdf=null,uploadedPdfUrl='',selectedHistory=new Set();
const t=(en,sp)=>es?sp:en,tr=a=>Array.isArray(a)?t(...a):a;
const names=()=>es?['Inicio','Solicitudes','Entrevistas','Mi perfil','Currículum','Historial','Solicitud','Empleos','Formularios','Seminario','Aprendizaje','Grupos','Descubrimientos','Integración','Configuración general','Configuración','Vista previa cerrada','Social']:['Overview','Applications','Interviews','My profile','Résumé','History','Application','Jobs','Forms','Seminar','Learning','Groups','Discoveries','Integration','Settings','Configuration','Preview closed','Social'];
const steps=()=>es?['Recibido','Revisión','Preselección','Entrevista','Selección','Incorporación']:['Received','Review','Shortlist','Interview','Selection','Onboarding'];
const icons={menu:'M3 5h18M3 12h18M3 19h18',home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',bag:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 13v2',cal:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M8 15h2M14 15h2',person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',doc:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h5',history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7v.5',next:'M9 6l6 6-6 6',ok:'M4 12l5 5L20 6',send:'M3 10L21 3l-7 18-3-8zM11 13L21 3',moon:'M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M19 5l-1 1M5 19l1-1M19 19l-1-1',x:'M5 5l14 14M5 19L19 5',up:'M6 12l6-6 6 6M12 6v14',down:'M6 12l6 6 6-6M12 18V4',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',settings:'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',logout:'M4 3h9v18H4zM10 12h11M17 8l4 4-4 4'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(k,s,c='btn',i='',extra='')=>`<button type="button" class="${c}" data-c="${k}" ${extra}>${i?ic(i):''}${s}</button>`;
const tag=(s,w=false)=>`<span class="${w?'flag':'tag'}">${s}</span>`;
const fmt=(d,opt={month:'short',day:'numeric',year:'numeric'})=>new Date(d).toLocaleString(es?'es-EC':'en-US',opt);
const hour=d=>fmt(d,{hour:'numeric',minute:'2-digit'}), stamp=d=>fmt(d)+' · '+hour(d);
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_',' ');
const jobs=[
 ['Cougars HR',['Operations coordinator','Coordinación de operaciones'],['Remote','Remoto']],
 ['Brightpath Co.',['Customer support specialist','Especialista en soporte al cliente'],['Hybrid','Híbrido']],
 ['Juniper Studio',['Project assistant','Asistente de proyectos'],['Remote','Remoto']],
 ['Marlin Works',['Client onboarding associate','Asistente de incorporación de clientes'],['Remote','Remoto']],
 ['Orilla Labs',['Office coordinator','Coordinación de oficina'],['On site','Presencial']],
 ['Aster Group',['Team assistant','Asistente de equipo'],['Hybrid','Híbrido']]
];
const org=a=>jobs[a.id][0],job=a=>tr(jobs[a.id][1]),logo=a=>`<span class="logo l${a.id}">${org(a)[0]}</span>`,small=s=>`<small>${s}</small>`;
const DAY=86400000,historyAfter=30*DAY,deleteAfter=180*DAY;
const age=a=>Date.now()-a.sent,automaticHistory=a=>age(a)>=historyAfter;
function applyRetention(){
 apps=apps.filter(a=>age(a)<deleteAfter);
 for(const a of apps)if(automaticHistory(a))a.archived=true;
 for(const id of selectedHistory)if(!apps.some(a=>a.id===id&&a.archived))selectedHistory.delete(id);
 if(expandedId!==null&&!apps.some(a=>a.id===expandedId))expandedId=null;
 if(!apps.some(a=>a.id===focusId))focusId=apps[0]?.id??0;
}
function scheduleRetention(){
 clearTimeout(retentionTimer);
 const boundaries=apps.flatMap(a=>[a.sent+historyAfter,a.sent+deleteAfter]).filter(time=>time>Date.now());
 if(boundaries.length)retentionTimer=setTimeout(()=>render(),Math.min(Math.min(...boundaries)-Date.now()+50,2147483647));
}
const current=()=>apps.find(a=>a.id===focusId),live=()=>apps.filter(a=>!a.archived),needs=a=>a.reply==='waiting',pending=()=>live().filter(needs),invites=()=>live().filter(a=>a.meet);
const sampleNow=()=>new Date();
function relative(days,h,m){let d=sampleNow();d.setDate(d.getDate()+days);d.setHours(h,m,0,0);return +d}
function copy(){return JSON.parse(JSON.stringify({profile,sections:sections.filter(s=>s.show&&(s.entries?s.entries.some(e=>s.kind===2?tr(e.skill).trim():Object.values(e).some(v=>tr(v).trim())):tr(s.value).trim())),contacts:contacts.filter(c=>c.show&&c.value.trim())}))}
function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({profile,sections,contacts,apps,privacy,es,dark,page}))}catch{}}
function restoreState(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!x||!x.profile||!Array.isArray(x.sections)||x.sections.length!==7||!x.sections.every(s=>[0,1,2,3,4,5,6].includes(s.kind)&&Array.isArray(s.entries))||!Array.isArray(x.contacts)||!Array.isArray(x.apps))return;profile={...profile,...x.profile};sections=x.sections;contacts=x.contacts;apps=x.apps.filter(a=>Number.isFinite(a.sent));if(x.privacy&&typeof x.privacy==='object')privacy={...privacy,...x.privacy};es=Boolean(x.es);dark=Boolean(x.dark);page=Number.isInteger(x.page)&&x.page>=0&&x.page<=17?x.page:0;if(page===3)page=14;applyRetention()}catch{}}

// Public preview only. Compute workspace signals from the visible sample rows.
// Network counters stay unavailable until a user explicitly opens an example.
function workspaceChecks(source,openItem){
 let active='',examples=false,seen=new Set();
 const kinds=['transit','traffic','notifications'];
 const paths=['M3 7h17l-4-4m5 14H4l4 4','M2 12h5l3-8 4 16 3-8h5','M18 9a6 6 0 1 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 20q2 3 4 0'];
 const glyph=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'"/></svg>';
 const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const lang=(a,b)=>es?b:a;
 const labels=()=>[lang('Transit','Tránsito'),lang('Traffic','Tráfico'),lang('Notifications','Notificaciones')];
 const root=()=>document.getElementById('work-checks');
 const label=()=>lang('Workspace checks','Controles del espacio');
 const stamp=ms=>new Date(ms).toLocaleString(es?'es-EC':'en-US',{dateStyle:'medium',timeStyle:'short'});
 const stat=(k,n)=>'<div><span>'+k+'</span><b>'+n+'</b></div>';
 const grid=s=>'<div class="wc-stats">'+s+'</div>';
 const command=(cmd,title,extra='')=>'<button type="button" data-check="'+cmd+'" '+extra+'>'+title+'</button>';
 const frame=()=>'<section id="work-checks" aria-label="'+label()+'"></section>';
 function menu(){
  return '<div class="wc-menu"><strong>'+label()+'</strong>'+kinds.map((k,i)=>command(k,glyph(i)+labels()[i],'data-jump-check')).join('')+'</div>';
 }
 function update(){
  const host=root();if(!host)return;
  const {rows,actions,scope,surface}=source();
  const notices=rows.filter(r=>r.notice).sort((a,b)=>b.at-a.at);
  const unread=notices.filter(r=>!seen.has(r.key));
  const pending=rows.filter(r=>r.pending).length;
  const names=labels();
  const sample=lang('Preview','Vista previa');
  const badges=[rows.length,examples&&active==='traffic'?lang('Example','Ejemplo'):'—',unread.length];
  const nav='<div class="wc-bar">'+kinds.map((k,i)=>command(k,glyph(i)+'<span>'+names[i]+'</span><b>'+badges[i]+'</b>','aria-controls="wc-detail" aria-expanded="'+(k===active)+'"')).join('')+'</div>';
  let content='';
  function line(r,title,note,isNotice){
   const fresh=isNotice&&!seen.has(r.key);
   return '<div class="wc-line"><div><strong>'+(fresh?'<i aria-label="'+lang('Unread','Sin leer')+'"></i>':'')+safe(title)+'</strong><small>'+safe(note)+(r.at?' · '+stamp(r.at):'')+'</small></div>'+command('open',lang('View','Ver')+' →','data-item="'+Number(r.id)+'" aria-label="'+lang('View','Ver')+' '+safe(r.name)+'"')+'</div>';
  }
  if(active==='transit'){
   content=grid(stat(lang('Received','Recibidas'),rows.length-pending)+stat(lang('Awaiting receipt','Sin confirmar'),pending)+stat(lang('Actions','Acciones'),actions.length));
   content+='<p>'+lang('Delivery status for sample applications. Actions are counted separately.','Estado de entrega de solicitudes de ejemplo. Las acciones se cuentan por separado.')+'</p>';
   content+=rows.map(r=>line(r,r.name,(r.pending?lang('Awaiting receipt','En espera de confirmación'):lang('Received','Recibida'))+' · '+r.state,false)).join('')||'<p>'+lang('No active applications.','No hay solicitudes activas.')+'</p>';
   if(actions.length)content+='<h3>'+lang('Action history','Historial de acciones')+'</h3>'+actions.map(a=>line(a,a.name,a.state,false)).join('');
  }
  if(active==='traffic'){
   const dash='—',ex=examples;
   const metric=(name,value)=>stat(name,ex?value:dash);
   content='<p>'+lang('Live traffic is unavailable in this public preview.','El tráfico en vivo no está disponible en esta vista pública.')+'</p>'+command('example',ex?lang('Hide example','Ocultar ejemplo'):lang('Show example','Mostrar ejemplo'),'aria-pressed="'+ex+'"');
   if(ex)content+='<p><strong>'+lang('Illustrative values only · No live measurements','Solo valores de ejemplo · Sin mediciones en vivo')+'</strong></p>';
   content+='<h3>'+lang('HTTP requests','Solicitudes HTTP')+' · '+safe(surface)+'</h3><p>'+lang('One hour, allowing five minutes for reporting.','Una hora con cinco minutos de margen para el informe.')+'</p>';
   content+=grid(metric(lang('Requests','Solicitudes'),240)+metric('4xx',4)+metric('5xx',1));
   content+='<h3>'+lang('Worker communication · 7 days','Comunicación entre Workers · 7 días')+'</h3>';
   content+=grid(metric(lang('Attempts','Intentos'),96)+metric(lang('Denied','Denegados'),2)+metric(lang('Errors','Errores'),1)+metric(lang('Mean time','Tiempo medio'),'74 ms'));
  }
  if(active==='notifications'){
   if(unread.length)content+=command('read',lang('Mark all as read','Marcar todo como leído'));
   content+=notices.map(r=>line(r,r.notice,r.name,true)).join('')||'<p>'+lang('No notifications for this view.','No hay notificaciones para esta vista.')+'</p>';
   content+='<p>'+lang('Delivery alerts · Live status unavailable. Preview actions do not send messages.','Alertas de entrega · Estado en vivo no disponible. Esta vista no envía mensajes.')+'</p>';
  }
  host.innerHTML=nav+'<div id="wc-detail" '+(active?'':'hidden')+'><div class="wc-head"><h2>'+(names[kinds.indexOf(active)]||'')+' · '+sample+'</h2>'+command('close','×','aria-label="'+lang('Close','Cerrar')+'"')+'</div><small>'+safe(scope)+'</small>'+content+'</div>';
 }
 function clear(){active='';examples=false}
 function reset(){clear();seen.clear()}
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-check]');if(!b)return;
  const cmd=b.dataset.check,previous=active,jump=b.hasAttribute('data-jump-check');
  if(jump)closeCheckMenu();
  if(kinds.includes(cmd)){active=jump||active!==cmd?cmd:'';examples=false}
  if(cmd==='close')clear();
  if(cmd==='example')examples=!examples;
  if(cmd==='read')source().rows.filter(r=>r.notice).forEach(r=>seen.add(r.key));
  if(cmd==='open'){
   const r=source().rows.find(r=>r.id===Number(b.dataset.item));
   if(!r)return;
   if(active==='notifications')seen.add(r.key);
   clear();openItem(r.id);return;
  }
  update();
  const host=root();if(!host)return;
  const target=host.querySelector('[data-check="'+(cmd==='example'?cmd:active||previous)+'"]');
  target?.focus({preventScroll:true});
  if(jump||cmd==='close'||cmd==='read')host.scrollIntoView({block:'start'});
 });
 return {frame,menu,update,clear,reset};
}

function closeCheckMenu(){setMenu(false)}
function talentSignals(){
 const list=page===6?(current()?[current()]:[]):page===5?apps.filter(a=>a.archived):page===2?invites():page===1&&filter?live().filter(a=>filter===1?needs(a):a.stage===3):live();
 const label=a=>job(a)+' · '+org(a);
 const rows=list.map(a=>({
  id:a.id,name:label(a),pending:!!a.fresh,at:a.changed||a.event||a.sent,
  key:[a.id,a.sent,a.stage,a.reply,a.changed].join('-'),
  state:a.fresh?t('Résumé added locally','Currículum añadido localmente'):response(a),
  notice:a.archived?'':needs(a)?t('Interview reply needed','Responde a la entrevista'):a.fresh?t('Résumé awaiting confirmation','Currículum pendiente de confirmación'):response(a)
 }));
 const actions=[];
 for(const a of list){
  if(!a.fresh)actions.push({id:a.id,name:label(a),at:a.event,state:a.meet?t('Invitation received','Invitación recibida'):steps()[a.stage]});
  if(a.changed)actions.push({id:a.id,name:label(a),at:a.changed,state:response(a)});
 }
 return {scope:page===5?names()[5]:page===2?names()[2]:page===6?names()[6]:t('My applications','Mis solicitudes'),surface:'Talent',rows,actions:actions.sort((a,b)=>b.at-a.at)};
}
const checks=workspaceChecks(talentSignals,id=>{
 const previous=page;
 if(previous!==6)returnPage=[1,2,5].includes(previous)?previous:1;
 page=6;focusId=id;expandedId=null;render();
 const dest=document.querySelector('.application-detail');
 if(dest){dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'})}
});
function reset(){
 checks.reset();
 privacy={sharePicture:false,shareLocation:true,shareContact:true};
 if(uploadedPdfUrl)URL.revokeObjectURL(uploadedPdfUrl);uploadedPdf=null;uploadedPdfUrl='';
 page=focusId=filter=version=0;resumeExpanded=false;expandedId=null;returnPage=0;offer=3;selectedHistory.clear();
 profile={first:'Avery',last:'Moreno',title:['Operations & client support','Operaciones y atención al cliente'],city:'Guayaquil, Ecuador',address:'',phone:'+593 00 000 0000',email:'avery@example.invalid',facebook:'',x:'',instagram:'',share:false};
 contacts=[
 {key:'phone',name:['Phone number','Número de teléfono'],value:profile.phone,show:true},
 {key:'instagram',name:['Instagram','Instagram'],value:'',show:false},
 {key:'x',name:['X','X'],value:'',show:false},
 {key:'facebook',name:['Facebook','Facebook'],value:'',show:false},
 {key:'whatsapp',name:['WhatsApp','WhatsApp'],value:'',show:false}
 ];
 sections=[
 [['Professional summary','Resumen profesional'],['I coordinate schedules, keep project records current and help remote teams respond to customers in English and Spanish.','Coordino agendas, mantengo actualizados los registros de proyectos y ayudo a equipos remotos a atender a clientes en inglés y español.'],true],
 [['Experience','Experiencia'],['Operations assistant · Sierra Studio\n2023 – 2026\nCoordinated weekly client meetings for a team of 12 and managed follow-up across three time zones.','Asistente de operaciones · Sierra Studio\n2023 – 2026\nCoordiné reuniones semanales para un equipo de 12 personas y gestioné el seguimiento en tres zonas horarias.'],true],
 [['Skills','Habilidades'],['Calendar management · Customer support · Documentation · English and Spanish','Gestión de agendas · Atención al cliente · Documentación · Inglés y español'],true],
 [['Education','Educación'],['Business administration · 2022','Administración de empresas · 2022'],true],
 [['Certifications','Certificaciones'],'',true],
 [['Projects','Proyectos'],'',true],
 [['Professional contacts','Contactos profesionales'],'',true]
 ].map(([name,value,show])=>({name,value,show}));
 sections.forEach((section,i)=>section.kind=[0,1,2,3,5,6,4][i]);
 sections[0].entries=[{detail:''}];
 sections[1].entries=[{company:'Sierra Studio',position:['Operations assistant','Asistente de operaciones'],detail:['2023 – 2026\nCoordinated weekly client meetings for a team of 12 and managed follow-up across three time zones.','2023 – 2026\nCoordiné reuniones semanales para un equipo de 12 personas y gestioné el seguimiento en tres zonas horarias.']}];
 sections[2].entries=[{skill:''}];
 sections[3].entries=[{institution:['Business administration','Administración de empresas'],qualification:'2022',detail:''}];
 sections.find(section=>section.kind===5).entries=[{certificate:'',issuer:'',year:'',detail:''}];
 sections.find(section=>section.kind===6).entries=[{project:'',role:'',detail:'',link:''}];
 sections.find(section=>section.kind===4).entries=[{name:'',relationship:'',contact:''}];
 apps=[{id:0,stage:3,sent:relative(-12,9,42),meet:relative(7,10,30),reply:'waiting',event:relative(-1,15,20)},{id:1,stage:1,sent:relative(-4,14,8),event:relative(-2,10,5)},{id:2,stage:2,sent:relative(-8,11,30),event:relative(-3,12,15)},{id:5,stage:1,sent:relative(-58,8,15),event:relative(-51,12,30)}].map(a=>({...a,cv:copy()}));
 applyRetention()
}
const response=a=>needs(a)?t('Reply needed','Por responder'):a.reply==='alt'?t('New time requested','Cambio solicitado'):a.reply==='yes'?t('Confirmed','Confirmada'):a.fresh?t('Résumé sent','Currículum enviado'):steps()[a.stage];
const info=()=>btn('guide',t('Help','Ayuda'),'link','help');
function choice(a){
 return `<button class="choice ${focusId===a.id?'selected':''}" aria-pressed="${focusId===a.id}" data-c="select:${a.id}">${logo(a)}<span><strong>${job(a)}</strong><small>${org(a)}</small>${tag(response(a),needs(a))}</span>${ic('next')}</button>`
}
const title=(s,x='')=>`<div class="row heading"><h2>${s}</h2>${x}</div>`;
const empty=(s,b='')=>`<div class="panel empty"><h3>${s}</h3>${b}</div>`;
function listing(list,heading,first=false){
 return `<section class="panel listpanel">${title(heading,`<span class="count">${list.length}</span>`)}<div class="list">${list.map(choice).join('')||small(t('No matching applications.','Sin resultados.'))}</div>${first?`<div class="links line">${btn('page:1',t('All applications','Todas las solicitudes'),'link','bag')}${btn('page:5',names()[5],'link','history')}</div>`:''}</section>`
}
function applicationLine(a){
 const expanded=expandedId===a.id,old=automaticHistory(a);
 const progress=steps().map((name,i)=>`<li class="${a.fresh?'':i<a.stage?'done':i===a.stage?'now':''}"><i></i>${name}</li>`).join('');
 return `<div class="app-line ${old?'auto-history':''}">
 ${page===5?`<div class="history-item"><label><input class="history-select" type="checkbox" data-history-check="${a.id}" ${selectedHistory.has(a.id)?'checked':''} aria-label="${t('Select','Seleccionar')} ${job(a)}"></label>`:''}
 <button type="button" class="app-trigger" data-c="expand:${a.id}" aria-expanded="${expanded}" aria-controls="application-panel-${a.id}">${logo(a)}<strong>${job(a)}</strong><span class="app-org">${org(a)}</span>${tag(response(a),needs(a))}<span class="chevron">${ic('next')}</span></button>
 ${page===5?btn('deleteOne:'+a.id,t('Delete','Eliminar'),'mini danger history-delete')+'</div>':''}
 <div class="app-expanded" id="application-panel-${a.id}" ${expanded?'':'hidden'}>
 <div class="application-meta"><p>${org(a)} · ${t('Résumé sent','Currículum enviado')} ${stamp(a.sent)}</p>${btn('view:'+a.id,t('View application','Ver solicitud'),'btn view-soft','next')}</div>
 <ol class="track" aria-label="${t('Hiring progress','Proceso de selección')}">${progress}</ol>
 ${old?`<p class="history-note">${small(t('In history · 30-day limit','En historial · límite de 30 días'))}</p>`:''}
 </div></div>`
}
function applicationList(list,heading,first=false){
 const historyControls=page===5&&list.length?`<div class="history-controls"><label class="checklabel"><input type="checkbox" id="select-all-history" ${list.every(a=>selectedHistory.has(a.id))?'checked':''}>${t('Select all','Seleccionar todas')}</label><div class="flex">${btn('deleteSelected',t('Delete selected','Eliminar seleccionadas'),'mini danger','',selectedHistory.size?'':'disabled')}${btn('deleteAll',t('Delete all','Eliminar todas'),'mini danger')}</div></div>`:'';
 return `<section class="panel listpanel">${title(heading,`<span class="count">${list.length}</span>`)}${historyControls}<div class="list">${list.map(applicationLine).join('')||small(t('No matching applications.','Sin resultados.'))}</div>${first?`<div class="links line">${btn('page:1',t('All applications','Todas las solicitudes'),'link','bag')}${btn('page:5',names()[5],'link','history')}</div>`:''}</section>`
}
function detail(a){
 const progress=steps().map((s,i)=>`<li class="${a.fresh?'':i<a.stage?'done':i===a.stage?'now':''}" ${!a.fresh&&i===a.stage?'aria-current="step"':''}><i></i>${s}</li>`).join('');
 return `<section class="panel job"><div class="row"><div><span class="over">${org(a)} · ${tr(jobs[a.id][2])}</span><h2>${job(a)}</h2></div>${logo(a)}</div>
 <div class="sent"><span class="check">${ic('ok')}</span>${t('Résumé sent','Currículum enviado')} ${small(stamp(a.sent))}</div>
 <div class="line"><div class="row"><strong>${t('Hiring progress','Proceso de selección')}</strong>${small(a.fresh?t('Awaiting an update','En espera'):t('Stage ','Etapa ')+(a.stage+1)+' / 6')}</div><ol class="track">${progress}</ol></div>
 <div class="links">${btn('sent',t('View sent résumé','Ver currículum enviado'),'link','doc')}${page!==0&&!(a.archived&&automaticHistory(a))?btn('archive',a.archived?t('Restore','Restaurar'):t('Move to history','Mover al historial'),'link','history'):small(a.archived?t('Automatically moved after 30 days','Movida automáticamente después de 30 días'):t('Updated ','Actualizado ')+fmt(a.event,{day:'numeric',month:'short'}))}</div></section>`
}
function invitation(a){
 let waiting=needs(a),alt=a.reply==='alt',dt=a.alt||a.meet;
 let lines=Array.from({length:17},(_,i)=>`<ellipse cx="148" cy="88" rx="${29+i*6}" ry="${56+i*6}" transform="rotate(36 148 88)"/>`).join('');
 return `<section class="appointment"><svg class="waves" viewBox="0 0 245 220" aria-hidden="true">${lines}</svg><div class="row"><span class="over">${ic('cal')}${t('Interview invitation','Invitación a entrevista')}</span>${tag(response(a),waiting)}</div>
 <div class="flex"><div class="date"><span>${fmt(dt,{month:'short'})}</span><b>${new Date(dt).getDate()}</b></div><div><h2>${fmt(dt,{weekday:'long'})} · ${hour(dt)}</h2>${small('Google Meet · '+zone)}</div></div>
 <p>${waiting?t('We’d like to meet you to discuss the operations coordinator role. Does this time work for you?','Nos gustaría conversar sobre el puesto de coordinación de operaciones. ¿Te conviene esta hora?'):alt?t('Your proposed time is awaiting a reply. The interview is still unconfirmed.','Tu propuesta está pendiente de respuesta. La entrevista aún no está confirmada.'):t('You accepted the invitation from ','Aceptaste la invitación de ')+org(a)+'.'}</p>
 ${waiting?`<div class="actions">${btn('accept',t('Accept proposed time','Aceptar hora propuesta'),'btn','ok')}${btn('alternate',t('Request another time','Solicitar otra hora'),'btn outline')}</div><div style="margin-top:9px">${small(t('Requesting another time is a proposed feature.','Solicitar otra hora es una función propuesta.'))}</div>`:alt?`<div class="actions">${btn('cancelAlt',t('Withdraw request','Retirar solicitud'),'btn outline')}</div>`:`<p>${small(t('Accepted','Aceptada')+' · '+stamp(a.changed))}</p>`}</section>`
}
function timeline(a){
 let events=[[a.sent,'send',t('Résumé sent','Currículum enviado')]];
 if(a.stage>1)events.push([a.sent+86400000,'doc',t('Review started','Revisión iniciada')]);
 if(a.stage===3)events.push([a.sent+4*86400000,'ok',t('Shortlisted','Preselección completada')]);
 if(!a.fresh)events.push([a.event,a.meet?'cal':'ok',a.meet?t('Interview invitation received','Invitación recibida'):a.stage===2?t('Shortlisted','Preselección completada'):t('Review started','Revisión iniciada')]);
 if(a.changed)events.push([a.changed,'cal',response(a)]);
 return `<section class="panel"><h3 class="smallhead">${t('Application activity','Actividad de la solicitud')}</h3>${events.reverse().map(([d,icon,s])=>`<div class="historyrow"><span class="icon">${ic(icon)}</span><div><strong>${s}</strong>${small(stamp(d))}</div></div>`).join('')}</section>`
}
function dashboard(){
 let a=current(),list=page===2?invites():page===5?apps.filter(x=>x.archived):live();
 if(page===1&&filter)list=list.filter(x=>filter===1?needs(x):x.stage===3);
 let filters=page!==1?'':`<div class="filters">${[t('All','Todas'),t('Reply needed','Por responder'),steps()[3]].map((x,i)=>btn('filter:'+i,x,'mini '+(filter===i?'chosen':''))).join('')}</div>`;
 if(page===6){
   if(!a)return empty(t('Application unavailable','Solicitud no disponible'),btn('page:1',t('Back to applications','Volver a solicitudes')));
   return `<div class="application-detail"><div class="links">${btn('back',t('Back to applications','Volver a solicitudes'),'link','next')}</div><div class="split"><div class="stack">${detail(a)}${a.meet?invitation(a):`<div class="pane">${t('An interview invitation will appear here when received.','La invitación a entrevista aparecerá aquí cuando se reciba.')}</div>`}</div><div class="stack">${timeline(a)}${applicationList(apps.filter(x=>x.archived===a.archived),t('Other applications','Otras solicitudes'))}</div></div></div>`;
 }
 const heading=page===2?names()[2]:page===5?names()[5]:t('My applications','Mis solicitudes');
 const guidance=page===5?t('Records move here 30 days after submission and are removed 180 days after submission.','Los registros pasan aquí a los 30 días del envío y se eliminan a los 180 días del envío.'):page===2?t('Open an application to read its invitation and respond.','Abre una solicitud para leer y responder a su invitación.'):t('Select a row to see its progress. Choose View application for the full details and interview invitation.','Selecciona una fila para ver el avance. Elige Ver solicitud para consultar todos los detalles y la invitación.');
 return filters+`<div class="application-layout">${applicationList(list,heading,page===0)}<section class="panel"><h3>${page===5?t('History','Historial'):page===2?t('Interviews','Entrevistas'):t('Application guide','Guía de solicitudes')}</h3><p>${guidance}</p><div class="links line">${btn(page===5?'page:1':'page:5',page===5?t('Active applications','Solicitudes activas'):t('View history','Ver historial'),'link','history')}</div></section></div>${page===1?`<div class="application-actions">${sendButton()}</div>`:''}`
}


function entryText(s,e){
 const name=tr(s.name);
 if(s.kind===0)return [tr(e.heading),tr(e.detail)].filter(Boolean).join('\n');
 if(s.kind===1)return [tr(e.position),tr(e.company)].filter(Boolean).join(' · ')+(e.detail?'\n'+tr(e.detail):'');
 if(s.kind===2&&e.category)return tr(e.skill);
 if(s.kind===3)return [tr(e.institution),tr(e.qualification)].filter(Boolean).join(' · ')+(e.detail?'\n'+tr(e.detail):'');
 if(s.kind===5)return [tr(e.certificate),tr(e.issuer),tr(e.year)].filter(Boolean).join(' · ')+(e.detail?'\n'+tr(e.detail):'');
 if(s.kind===6)return [tr(e.project),tr(e.role),tr(e.link)].filter(Boolean).join(' · ')+(e.detail?'\n'+tr(e.detail):'');
 if(s.kind===4)return [tr(e.name),tr(e.relationship),tr(e.contact)].filter(Boolean).join(' · ');
 return [tr(e.heading||e.skill),tr(e.detail)].filter(Boolean).join('\n');
}
function skillPreview(s){
 const grouped=['soft','hard'].map(category=>{
   const skills=s.entries.filter(e=>e.category===category&&tr(e.skill).trim()).map(e=>`<li>${E(tr(e.skill))}</li>`);
   return skills.length?`<div class="skill-type">${category==='soft'?t('Soft skills','Habilidades interpersonales'):t('Hard skills','Habilidades técnicas')}</div><ul class="skill-list">${skills.join('')}</ul>`:'';
 }).join('');
 const legacy=s.entries.filter(e=>!e.category).map(e=>entryText(s,e)).filter(Boolean).map(v=>`<p>${E(v)}</p>`).join('');
 return grouped||legacy?`<h4>${tr(s.name)}</h4>${grouped}${legacy}`:'';
}
function socialIcon(key){
 const paths={
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/>',
 x:'<path d="M4 3h4l12 18h-4zM20 3 4 21"/>',
 facebook:'<path d="M15 21v-8h3l.5-3H15V8c0-1.4.6-2 2-2h2V3h-3c-3 0-4.5 2-4.5 5v2H9v3h2.5v8"/>',
 whatsapp:'<path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l1.9-4.4A8.5 8.5 0 1 1 20 11.5Z"/><path d="M8.4 8.1c-.5 0-.8.7-.6 1.5.5 2.2 3.2 4.9 5.5 5.5.8.2 1.5-.2 1.5-.7l-.2-1.1-1.7-.7-1 1c-1.2-.5-2.1-1.4-2.6-2.6l1-1-.7-1.7Z"/>',
 phone:'<path d="M5 3h4l1 4-2 2a16 16 0 0 0 7 7l2-2 4 1v4c0 1-.8 2-2 2A17 17 0 0 1 3 5c0-1.2 1-2 2-2Z"/>',email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>'
 };
 return paths[key]?`<span class="social-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${paths[key]}</svg></span>`:'';
}
function socialHref(key,value){
 const raw=String(value||'').trim();
 if(key==='whatsapp'){
   const digits=raw.replace(/[^0-9]/g,'');
   return /^[0-9]{7,15}$/.test(digits)?`https://wa.me/${digits}`:'';
 }
 if(!['instagram','x','facebook'].includes(key)||!raw)return '';
 const domains={instagram:['instagram.com'],x:['x.com','twitter.com'],facebook:['facebook.com','fb.com']};
 if(/^https?:\/\//i.test(raw)){
   try{const url=new URL(raw),host=url.hostname.toLowerCase().replace(/^www\./,'');return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&domains[key].includes(host)?url.href:''}catch{return ''}
 }
 const username=raw.replace(/^@/,'');
 const valid=key==='x'?/^[A-Za-z0-9_]{1,15}$/:key==='instagram'?/^[A-Za-z0-9._]{1,30}$/:/^[A-Za-z0-9.]{3,50}$/;
 return valid.test(username)?`https://${key==='x'?'x.com':key+'.com'}/${username}`:'';
}
function socialContact(c){
 const href=c.key==='email'?(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value)?'mailto:'+encodeURIComponent(c.value):''):socialHref(c.key,c.value),label=E(tr(c.name)),value=E(c.value);
 return `<span class="social-link-wrap">${href?`<a class="social-link" href="${E(href)}" ${c.key==='email'?'':'target="_blank" rel="noopener noreferrer"'} aria-label="${label}: ${value}">${socialIcon(c.key)}</a>`:`<span class="social-link disabled" aria-label="${label}: ${value}">${socialIcon(c.key)}</span>`}<span class="social-tooltip" role="tooltip">${value}</span></span>`;
}
function professionalContactEntries(data){
 const section=data.sections.find(s=>s.kind===4);
 return section?.entries?.map(e=>entryText(section,e)).filter(text=>text.trim())||[];
}
function professionalContactsSummary(){
 const visible=professionalContactEntries(copy());
 return visible.length?`<div class="contact-from-resume"><h4>${t('Professional contacts','Contactos profesionales')}</h4>${visible.map(value=>`<p>${E(value)}</p>`).join('')}</div>`:'';
}
function doc(data){
 const p=data.profile,professional=professionalContactEntries(data),social=data.contacts||[],email=p.share&&p.email?{key:'email',name:["Email","Correo"],value:p.email}:null;
 return `<div class="doc">${privacy.sharePicture&&photoUrl?`<img class="doc-photo" src="${E(photoUrl)}" alt="">`:''}<span class="over">${t('Professional résumé','Currículum profesional')}</span><h2>${E(p.first)} ${E(p.last)}</h2><strong>${E(tr(p.title))}</strong><p>${[privacy.shareLocation?p.city:'',privacy.shareLocation?p.address:''].filter(Boolean).map(E).join(' · ')}</p><div class="rule"></div>${data.sections.map(s=>{if(s.kind===4)return '';if(s.kind===2&&s.entries)return skillPreview(s);const values=s.entries?s.entries.map(e=>entryText(s,e)).filter(v=>v.trim()):[tr(s.value)];return values.length?`<h4>${tr(s.name)}</h4>${values.map(v=>`<p>${E(v)}</p>`).join('')}`:''}).join('')}${social.length||email||professional.length?`<div class="contact-output"><h4>${t('Contact list','Lista de contactos')}</h4>${social.filter(c=>c.key==='phone').map(c=>`<p class="phone-line"><strong>${E(tr(c.name))}</strong> · ${E(c.value)}</p>`).join('')}${social.some(c=>c.key!=='phone')||email?`<div class="social-links" aria-label="${t('Social contact links','Enlaces de contacto social')}">${email?socialContact(email):''}${social.filter(c=>c.key!=='phone').map(socialContact).join('')}</div>`:''}${professional.map(value=>`<p><span><strong>${t('Professional contact','Contacto profesional')}</strong> · ${E(value)}</span></p>`).join('')}</div>`:''}</div>`
}
const entryFields=[
 [['Your professional summary','Tu resumen profesional','detail','Briefly describe who you are professionally, what you do and the value you bring.','Describe brevemente quién eres profesionalmente, a qué te dedicas y qué valor aportas.']],
 [['Company name','Empresa','company','Name the business where you worked.','Indica el nombre de la empresa donde trabajaste.'],['Position','Cargo','position','Enter the title of the role you held.','Escribe el cargo que ocupaste.'],['Duties and achievements','Tareas y logros','detail','Summarize your main obligations, tasks and results. Include dates if helpful.','Resume tus obligaciones, tareas y resultados principales. Incluye fechas si te ayuda.']],
 [['Skill','Habilidad','skill','Name one skill or a related group of skills.','Escribe una habilidad o un grupo de habilidades relacionadas.'],['How you use it','Cómo la aplicas','detail','Give a short example of this skill in practice.','Da un ejemplo breve de cómo aplicas esta habilidad.']],
 [['Institution','Institución','institution','Name the school or training provider.','Indica la escuela o institución de formación.'],['Qualification or year','Título o año','qualification','Enter your degree, certificate or completion year.','Escribe tu título, certificado o año de finalización.'],['Education details','Detalles de formación','detail','Add relevant coursework, focus areas or achievements.','Añade estudios, especialidades o logros relevantes.']],
 [['Contact name','Nombre del contacto','name','Name a professional reference you have permission to share.','Escribe el nombre de una referencia profesional que autorizó compartir sus datos.'],['Role or relationship','Cargo o relación','relationship','Explain how this person knows your work.','Explica cómo conoce esta persona tu trabajo.'],['Contact method','Medio de contacto','contact','Add a work email, phone number or professional URL if authorized.','Añade un correo laboral, teléfono o URL profesional si tienes autorización.']],
 [['Certification name','Nombre de la certificación','certificate','Name the certification or credential you earned.','Escribe el nombre de la certificación o acreditación obtenida.'],['Issuing organization','Entidad emisora','issuer','Name the organization that issued it.','Indica la organización que la emitió.'],['Year or date','Año o fecha','year','Enter the issue year or date.','Escribe el año o la fecha de emisión.'],['Credential details','Detalles de la acreditación','detail','Add relevant details or a credential ID, if useful.','Añade detalles relevantes o un identificador, si corresponde.']],
 [['Project name','Nombre del proyecto','project','Name the project you worked on.','Escribe el nombre del proyecto en el que trabajaste.'],['Your role','Tu función','role','Describe your role in the project.','Describe tu función en el proyecto.'],['Project results','Resultados del proyecto','detail','Summarize what you built or achieved.','Resume lo que creaste o lograste.'],['Project URL (optional)','URL del proyecto (opcional)','link','Add a link if the project is public.','Añade un enlace si el proyecto es público.']]
];
function blankEntry(i){return sections[i].kind===2?{skill:''}:Object.fromEntries(entryFields[sections[i].kind].map(([, ,key])=>[key,'']))}
function entryEditor(s,i,e,j){
 if(s.kind===0){
   return `<div class="resume-entry summary-editor"><div class="entry-label"><label for="professional-summary">${t('Define your professional summary','Define tu resumen profesional')}</label><span class="help-wrap"><button type="button" class="help-icon" data-help aria-label="${t('About professional summaries','Acerca de los resúmenes profesionales')}" aria-expanded="false" aria-controls="summary-help">?</button><span class="help-tip" id="summary-help" role="tooltip">${t('Describe your skills, work experience, what you do and what you do well.','Describe tus habilidades, experiencia laboral, a qué te dedicas y qué haces bien.')}</span></span></div><div class="summary-input"><textarea id="professional-summary" aria-label="${t('Define your professional summary','Define tu resumen profesional')}" data-entry-section="${i}" data-entry-index="${j}" data-entry-field="detail" maxlength="1200">${E(tr(e.detail))}</textarea><div class="summary-placeholder" data-summary-placeholder ${tr(e.detail).trim()?'hidden':''}><strong>${t('What is a professional summary?','¿Qué es un resumen profesional?')}</strong><p>${t('A professional summary is a short description of your skills and work experience. It explains what you do and what you are good at.','Un resumen profesional es una breve descripción de tus habilidades y experiencia laboral. Explica a qué te dedicas y qué haces bien.')}</p><span class="sample-title">${t('Professional and Versatile','Profesional y versátil')}</span><p><strong>${t('Business Executive | Strategic Leadership','Dirección empresarial | Liderazgo estratégico')}</strong></p><p>${t('Dedicated professional with a strong entrepreneurial mindset and a commitment to excellence. Skilled in leadership, problem-solving, business operations, and developing innovative strategies that support organizational growth and long-term success.','Profesional comprometido con una mentalidad emprendedora y un enfoque en la excelencia. Con experiencia en liderazgo, resolución de problemas, operaciones empresariales y estrategias innovadoras que impulsan el crecimiento y el éxito a largo plazo.')}</p></div></div></div>`;
 }
 if(s.kind===2){
   const skillId=`skills-entry-${i}-${j}`,helpId=`skills-help-${i}-${j}`;
   return `<div class="resume-entry skill-editor"><div class="entry-label"><label for="${skillId}">${t('Describe your skills','Describe tus habilidades')}</label><span class="help-wrap"><button type="button" class="help-icon" data-help aria-label="${t('About skills','Acerca de las habilidades')}" aria-expanded="false" aria-controls="${helpId}">?</button><span class="help-tip" id="${helpId}" role="tooltip">${t('Soft skills help you work with others. Hard skills are abilities learned through training or practice.','Las habilidades interpersonales te ayudan a trabajar con otros. Las habilidades técnicas se aprenden mediante formación o práctica.')}</span></span><div class="entry-controls"><button type="button" class="entry-control" data-c="addEntry:${i}:${j}" aria-label="${t('Add skills field','Añadir campo de habilidades')}" title="${t('Add skills field','Añadir campo de habilidades')}">+</button><button type="button" class="entry-control" data-c="removeEntry:${i}:${j}" aria-label="${t('Delete skills field','Eliminar campo de habilidades')}" title="${t('Delete skills field','Eliminar campo de habilidades')}">−</button></div></div><div class="summary-input"><textarea id="${skillId}" data-entry-section="${i}" data-entry-index="${j}" data-entry-field="skill" maxlength="1000" aria-label="${t('Describe your skills','Describe tus habilidades')}">${E(tr(e.skill))}</textarea><div class="summary-placeholder" data-summary-placeholder ${tr(e.skill).trim()?'hidden':''}><strong class="skill-prompt">${t('Add one skill per field','Añade una habilidad por campo')}</strong><strong>${t('Skills','Habilidades')}</strong><p>${t('Skills are abilities and knowledge that help you do tasks well at work.','Las habilidades son capacidades y conocimientos que te ayudan a desempeñar bien tus tareas.')}</p><p><strong>${t('Soft skills','Habilidades interpersonales')}</strong> · ${t('Personal abilities that help you work and communicate with others, such as teamwork or leadership.','Capacidades personales para trabajar y comunicarte con otros, como trabajo en equipo o liderazgo.')}</p><p><strong>${t('Hard skills','Habilidades técnicas')}</strong> · ${t('Specific abilities learned through education, training or practice, such as programming or accounting.','Capacidades específicas aprendidas mediante estudios, formación o práctica, como programación o contabilidad.')}</p></div></div></div>`;
 }
 const controls=`<div class="entry-controls"><button type="button" class="entry-control" data-c="addEntry:${i}:${j}" aria-label="${t('Add entry after','Añadir entrada después')} ${j+1} · ${tr(s.name)}" title="${t('Add entry','Añadir entrada')}">+</button><button type="button" class="entry-control" data-c="removeEntry:${i}:${j}" aria-label="${t('Delete entry','Eliminar entrada')} ${j+1} · ${tr(s.name)}" title="${t('Delete entry','Eliminar entrada')}">−</button></div>`;
 const fields=entryFields[s.kind].map(([en,sp,key,helpEn,helpSp],k)=>{
   const label=t(en,sp),help=t(helpEn,helpSp),id=`entry-${i}-${j}-${key}`;
   const input=key==='detail'?`<textarea id="${id}" data-entry-section="${i}" data-entry-index="${j}" data-entry-field="${key}" maxlength="1200" placeholder="${E(help)}">${E(tr(e[key]))}</textarea>`:`<input id="${id}" type="text" data-entry-section="${i}" data-entry-index="${j}" data-entry-field="${key}" value="${E(tr(e[key]))}" placeholder="${E(help)}" maxlength="240">`;
   const helpButton=`<span class="help-wrap"><button type="button" class="help-icon" data-help aria-label="${E(label)} · ${E(help)}" aria-expanded="false" aria-controls="help-${id}">?</button><span class="help-tip" id="help-${id}" role="tooltip">${E(help)}</span></span>`;
   const field=`<div class="entry-field"><span class="entry-label"><label for="${id}">${label}</label>${helpButton}${k===0?controls:''}</span>${input}${key==='detail'?`<span class="entry-help">${E(help)}</span>`:''}</div>`;
   return k===0?`<div class="entry-first">${field}</div>`:`<div class="${key==='detail'?'entry-wide':''}">${field}</div>`;
 }).join('');
 return `<div class="resume-entry"><div class="entry-grid">${fields}</div></div>`
}
function field(k,label,v,type='text',required=true){
 return `<label>${label}<input autocomplete="off" type="${type}" id="${k}" value="${E(v)}" ${required?'required':''} maxlength="90"></label>`
}
function settingsExtras(){return `<section class="panel identity-settings"><div class="identity-layout"><div class="identity-picture-area"><span class="over">${t('Profile identity','Identidad del perfil')}</span><h2>${E(profile.first||'')} ${E(profile.last||'')}</h2><label class="photo-upload" for="profile-photo-input">${photoUrl?`<img src="${E(photoUrl)}" alt="${t('Profile picture','Foto del perfil')}">`:`<span aria-hidden="true">${ic('up')}</span>`}<strong>${t('Upload your picture','Sube tu foto')}</strong><small>${t('JPEG, PNG or WebP · up to 5 MB','JPEG, PNG o WebP · hasta 5 MB')}</small><input id="profile-photo-input" type="file" accept="image/jpeg,image/png,image/webp" hidden></label><p class="small identity-picture-note">${t('Your picture and selected details can appear on your professional résumé.','Tu foto y los datos elegidos pueden aparecer en tu currículum profesional.')}</p>${photoUrl?btn('removePhoto',t('Remove picture','Quitar foto'),'mini'):''}</div><div class="identity-guidance"><div><span class="over">${t('Professional details','Datos profesionales')}</span><h2>${t('Choose what companies see','Elige qué ven las empresas')}</h2><p>${t('Add your information, then switch on or off the details you want to share.','Añade tu información y activa o desactiva los datos que quieras compartir.')}</p></div><div class="visibility-row"><span>${t('Show picture to recruiters','Mostrar foto a reclutadores')}</span><label class="switch"><input type="checkbox" data-privacy="sharePicture" ${privacy.sharePicture?'checked':''} aria-label="${t('Show picture to recruiters','Mostrar foto a reclutadores')}"><span></span></label></div></div></div></section>`}
function settingsContactRow(c){
 return `<div class="detail-row"><label for="settings-contact-${c.key}" class="contact-label">${socialIcon(c.key)}${tr(c.name)}</label><input id="settings-contact-${c.key}" type="${c.key==='phone'||c.key==='whatsapp'?'tel':'text'}" data-contact="${c.key}" value="${E(c.value)}" placeholder="${c.key==='phone'||c.key==='whatsapp'?'+593 00 000 0000':'@username or https://…'}" maxlength="200" autocomplete="off"><label class="switch"><input type="checkbox" data-contact-show="${c.key}" ${c.show?'checked':''} aria-label="${t('Show','Mostrar')} ${tr(c.name)} ${t('to recruiters','a reclutadores')}"><span></span></label></div>`
}
function profileView(){
 const f=profile;
 const labels=es?['Nombre','Apellido','Título profesional','Ciudad','Dirección']:['First name','Last name','Professional title','City','Address'];
 const fields=['first','last','title','city','address'].map((k,i)=>`<div class="detail-row"><label for="${k}">${labels[i]}</label><input id="${k}" type="text" value="${E(tr(f[k]))}" maxlength="90" ${i<2?'required':''} autocomplete="off">${k==='city'?`<label class="switch"><input type="checkbox" data-privacy="shareLocation" ${privacy.shareLocation?'checked':''} aria-label="${t('Show location to recruiters','Mostrar ubicación a reclutadores')}"><span></span></label>`:`<span class="detail-spacer"></span>`}</div>`).join('');
 const email=`<div class="detail-row"><label for="email" class="contact-label">${socialIcon('email')}${t('Email','Correo')}</label><input id="email" type="email" value="${E(f.email||'')}" maxlength="200" autocomplete="off"><label class="switch"><input type="checkbox" id="share" ${f.share?'checked':''} aria-label="${t('Show email to recruiters','Mostrar correo a reclutadores')}"><span></span></label></div>`;
 return `<section class="panel professional-details"><div class="details-header"><span class="visibility-heading">${t('Recruiters see','Visible a reclutadores')}</span></div><div class="detail-list">${fields}${settingsContactRow(contacts.find(c=>c.key==='phone'))}${email}${contacts.filter(c=>c.key!=='phone').map(settingsContactRow).join('')}</div><p class="small" id="contact-validation" role="status"></p><div class="actions">${btn('save',t('Save details','Guardar datos'),'btn primary','ok')}</div><p class="small" id="validation" role="status"></p></section>`
}
const resumeWidthText=()=>resumeExpanded?t('Minimize','Reducir'):t('Extend','Ampliar');
const contactFieldLabel=key=>key==='phone'?t('Number','Número'):key==='whatsapp'?t('WhatsApp number','Número de WhatsApp'):t('Username or URL','Usuario o URL');
function resumeView(){
 const contactRows=contacts.map(c=>`<div class="contact-row">
 <span class="contact-label">${socialIcon(c.key)}${tr(c.name)}</span>
 <label>${contactFieldLabel(c.key)}<input type="${c.key==='phone'||c.key==='whatsapp'?'tel':'text'}" ${c.key==='phone'||c.key==='whatsapp'?'inputmode="tel"':''} id="contact-${c.key}" data-contact="${c.key}" value="${E(c.value)}" placeholder="${c.key==='phone'||c.key==='whatsapp'?'+593 00 000 0000':'https://… or @username'}" maxlength="200" autocomplete="off"></label>
 <label class="checklabel"><input type="checkbox" data-contact-show="${c.key}" ${c.show?'checked':''}>${t('Include','Incluir')}</label></div>`).join('');
 const upload=`<div class="upload-card"><span class="over">${t('Uploaded résumé','Currículum cargado')}</span><h3>${t('Add your PDF','Añade tu PDF')}</h3><p>${t('Keep an existing résumé alongside the document created here. The file stays in this tab.','Conserva un currículum existente junto al documento creado aquí. El archivo permanece en esta pestaña.')}</p><input class="sr-only" type="file" id="uploaded-resume" accept=".pdf,application/pdf"><label class="btn" for="uploaded-resume">${ic('up')}${t('Upload résumé PDF','Cargar currículum PDF')}</label><span class="upload-meta">${t('PDF only · 10 MB maximum · Stored in this tab','Solo PDF · Máximo 10 MB · Guardado en esta pestaña')}</span><p id="upload-status" role="status" class="small"></p>${uploadedPdf?`<div class="upload-current"><strong>${E(uploadedPdf.name)}</strong>${uploadedPdfUrl?`<a href="${E(uploadedPdfUrl)}" target="_blank" rel="noopener noreferrer">${t('Open uploaded PDF','Abrir PDF cargado')}</a>`:''}${btn('removePdf',t('Remove PDF','Quitar PDF'),'link')}</div>`:''}<div class="upload-actions">${btn('printResume',t('Save PDF','Guardar PDF'),'btn save-pdf','doc',`aria-label="${t('Print or save professional résumé as PDF','Imprimir o guardar currículum profesional como PDF')}" title="${t('Open print dialog to save as PDF','Abrir impresión para guardar como PDF')}"`)}</div></div>`;
 const rows=sections.map((s,i)=>`<div class="sectionedit" draggable="true" data-section="${i}"><div class="section-top"><div class="section-actions"><button class="drag-handle" type="button" data-handle="${i}" aria-label="${t('Drag to reorder','Arrastra para ordenar')} · ${tr(s.name)}" title="${t('Drag to reorder','Arrastra para ordenar')}">☰</button></div><details><summary><span class="section-number">${i+1}.</span>${tr(s.name)}</summary><div class="entry-list">${s.entries.map((e,j)=>entryEditor(s,i,e,j)).join('')}</div>${!s.entries.length?`<button type="button" class="btn entry-add" data-c="addEntry:${i}:-1">+ ${s.kind===2?t('Add skills field','Añadir campo de habilidades'):t('Add entry','Añadir entrada')}</button>`:''}</details><label class="section-checkbox"><input type="checkbox" data-show="${i}" aria-label="${t('Show recruiter','Mostrar al reclutador')} · ${tr(s.name)}" ${s.show?'checked':''}></label></div></div>`).join('');
 return `<div id="resume-layout" class="resume-layout ${resumeExpanded?'is-expanded':''}"><div class="stack"><section class="panel resume-toolbox">${upload}<div class="toolbox-rule"><span class="over">${t('Document hierarchy','Jerarquía del documento')}</span><div class="visibility-master"><label class="checklabel"><input type="checkbox" id="show-all-sections" ${sections.every(section=>section.show)?'checked':''}>${t('Show recruiter','Mostrar al reclutador')}</label><small>· ${t('Select all sections','Seleccionar todas las secciones')}</small><button type="button" class="resume-expand" data-c="toggleResumeWidth" aria-controls="resume-layout" aria-expanded="${resumeExpanded}" aria-label="${resumeWidthText()}" title="${resumeWidthText()}">${resumeExpanded?ic('next'):''}${resumeWidthText()}${resumeExpanded?'':ic('next')}</button></div>${title(t('Arrange sections','Organizar secciones'),btn('editResume',t('Edit résumé','Editar currículum'),'mini','doc'))}<p class="small">${t('Drag a handle to arrange the document. Open any section to edit its information; visibility choices apply to future résumé copies.','Arrastra un control para ordenar el documento. Abre una sección para editar su información; la visibilidad se aplicará a futuras copias.')}</p><div id="section-list">${rows}</div>${btn('resetSectionOrder',t('Reset order','Restablecer orden'),'btn reset-order')}</div></section><section class="panel">${title(t('Contact list','Lista de contactos'))}<p class="small">${t('Choose each detail to include in future résumé copies. Add a number, username or URL before checking Include.','Elige qué datos incluir en las próximas copias. Añade un número, usuario o URL antes de marcar Incluir.')}</p><div class="contacts-grid">${contactRows}</div><div id="professional-contact-summary">${professionalContactsSummary()}</div><p class="small" id="contact-validation" role="status"></p></section></div><div class="stack resume-preview"><div class="resume-preview-head"><div><span class="over">${t('PDF document','Documento PDF')}</span><h2>${t('What employers will see','Lo que verán las empresas')}</h2></div><span class="paper-size">A4</span></div><div id="cv">${doc(copy())}</div></div></div>`;
}
const sendButton=()=>btn('apply',t('Add résumé','Añadir currículum'),'btn primary application-add','send',`aria-label="${t('Add résumé to applications','Añadir currículum a solicitudes')}" title="${t('Add résumé to applications','Añadir currículum a solicitudes')}"`);
function previewPanel(heading,body,action=''){
 return `<section class="panel"><h3>${heading}</h3><p>${body}</p>${action?`<div class="links">${action}</div>`:''}</section>`;
}
function previewPage(){
 const go=(index,label)=>btn('page:'+index,label,'btn','next');
 switch(page){
 case 7:return `<div class="preview-grid">${jobs.slice(0,4).map((item,id)=>previewPanel(E(job({id})),`${E(org({id}))} · ${E(tr(item[2]))}`,go(1,t('View applications','Ver solicitudes')))).join('')}</div><p class="small line">${t('Explore available roles.','Explora los puestos disponibles.')}</p>`;
 case 8:return `<div class="preview-grid">${previewPanel(t('Personal details','Datos personales'),t('Review the information used for your applications.','Revisa los datos que se usan en tus solicitudes.'),go(3,t('Open my profile','Abrir mi perfil')))}${previewPanel(t('Professional résumé','Currículum profesional'),t('Edit your sections, contact choices and résumé document.','Edita tus secciones, contactos y documento del currículum.'),go(4,t('Open résumé','Abrir currículum')))}</div>`;
 case 9:return `<div class="preview-grid">${previewPanel(t('Career conversations','Charlas profesionales'),t('Career sessions and registration will appear here when available.','Las charlas profesionales y sus inscripciones aparecerán aquí cuando estén disponibles.'))}${previewPanel(t('Interview readiness','Preparación para entrevistas'),t('Topics could include preparation, schedules and follow-up.','Los temas podrían incluir preparación, horarios y seguimiento.'))}</div>`;
 case 10:return `<div class="preview-grid">${previewPanel(t('Build your résumé','Prepara tu currículum'),t('Practice writing a clear summary and describing relevant experience.','Practica la redacción de un resumen claro y de tu experiencia relevante.'),go(4,t('Open résumé','Abrir currículum')))}${previewPanel(t('Prepare for interviews','Prepárate para entrevistas'),t('Review invitations and choose a time that works for you.','Revisa invitaciones y elige una hora conveniente.'),go(2,t('Open interviews','Abrir entrevistas')))}</div>`;
 case 11:return `<div class="preview-grid">${previewPanel(t('Professional groups','Grupos profesionales'),t('Candidate communities and shared learning will appear here when available.','Las comunidades de candidatos y el aprendizaje compartido aparecerán aquí cuando estén disponibles.'))}</div>`;
 case 12:return `<div class="preview-grid">${previewPanel(t('Discover opportunities','Descubre oportunidades'),t('Explore roles and the application experience.','Explora puestos y la experiencia de solicitud.'),go(7,t('Explore jobs','Explorar empleos')))}${previewPanel(t('Discover resources','Descubre recursos'),t('Find résumé and interview learning ideas.','Encuentra ideas para el currículum y las entrevistas.'),go(10,t('Open learning','Abrir aprendizaje')))}</div>`;
 case 13:return `<div class="preview-grid">${previewPanel(t('Connections','Conexiones'),t('No external services are connected here.','No hay servicios externos conectados aquí.'))}${previewPanel(t('Résumé sharing','Compartir currículum'),t('Review the details visible in new résumé copies.','Revisa los datos visibles en nuevas copias del currículum.'),go(4,t('Review résumé','Revisar currículum')))}</div>`;
 case 14:return `<div class="preview-grid">${previewPanel(t('My profile','Mi perfil'),t('Update your name, address and contact details.','Actualiza tu nombre, dirección y datos de contacto.'),go(3,t('Open my profile','Abrir mi perfil')))}${previewPanel(t('Configuration','Configuración'),t('Choose appearance and language, or manage local information.','Elige apariencia e idioma o administra la información local.'),go(15,t('Open configuration','Abrir configuración')))}</div>`;
 case 17:{
   const social=contacts.filter(c=>c.key!=='phone'&&c.show&&c.value.trim());
   return `<div class="preview-grid"><section class="panel"><h3>${t('Social contacts','Contactos sociales')}</h3><p>${t('Choose which social contacts recruiters can see on your résumé.','Elige qué contactos sociales podrán ver las empresas en tu currículum.')}</p>${social.length?`<div class="social-links">${social.map(socialContact).join('')}</div>`:`<p class="small">${t('No social links are included yet.','Todavía no incluyes enlaces sociales.')}</p>`}<div class="links">${go(4,t('Edit contact list','Editar lista de contactos'))}</div></section>${previewPanel(t('Personal details','Datos personales'),t('Review your social usernames and profile information.','Revisa tus usuarios sociales y datos de perfil.'),go(3,t('Open my profile','Abrir mi perfil')))}</div>`;
 }
 case 15:return `<div class="preview-grid">${previewPanel(t('Appearance','Apariencia'),t('Choose the workspace theme.','Elige el tema del espacio de trabajo.'),btn('themeConfig',dark?t('Use light theme','Usar tema claro'):t('Use dark theme','Usar tema oscuro'),'btn',dark?'sun':'moon'))}${previewPanel(t('Language','Idioma'),t('Switch the dashboard language.','Cambia el idioma del panel.'),btn('languageConfig',es?'English':'Español','btn'))}${previewPanel(t('Workspace tools','Herramientas del espacio'),t('Read the help guide or restore the original local information.','Consulta la ayuda o restaura la información local original.'),info()+btn('reset',t('Restore defaults','Restaurar valores'),'link','reset'))}</div>`;
 default:return '';
 }
}
function render(){
 applyRetention();
 scheduleRetention();
 let count=pending().length,sectionsNav=names(),name=profile.first;
 let hero=[t('Welcome back, ','Hola, ')+E(name)+'.',t('My applications','Mis solicitudes'),t('Interviews','Entrevistas'),t('My profile','Mi perfil'),t('Professional profile document','Documento de perfil profesional'),t('Application history','Historial de solicitudes'),current()?job(current()):t('Application unavailable','Solicitud no disponible')][page]||sectionsNav[page];
 let description=[count?t('You have an interview invitation waiting for your reply.','Tienes una invitación a entrevista por responder.'):t('You’re up to date. No invitations need a reply.','Estás al día. No tienes invitaciones por responder.'),t('Select a position to see its progress and the résumé you sent.','Elige un puesto para ver su avance y el currículum enviado.'),t('All dates and times use your device’s time zone.','Todas las fechas y horas usan la zona horaria del dispositivo.'),t('Choose the details you want to include in new applications.','Elige los datos para tus próximas solicitudes.'),t('Arrange your sections, review the document and save it as a PDF.','Organiza tus secciones, revisa el documento y guárdalo como PDF.'),t('Applications move here after 30 days and are removed after 180 days from submission.','Las solicitudes pasan aquí después de 30 días y se eliminan después de 180 días desde el envío.'),current()?org(current()):''][page]||t('Explore this part of your professional workspace.','Explora esta parte de tu espacio profesional.');
 const navOrder=[0,17,1,12,8,11,5,13,2,7,10,4,9],navIcons={17:'person',0:'home',1:'bag',12:'help',8:'doc',11:'person',5:'history',13:'lock',2:'cal',7:'bag',10:'doc',4:'doc',9:'cal'};
 let nav=navOrder.map(i=>btn('page:'+i,sectionsNav[i]+(i===2&&count?`<b>${count}</b>`:''),page===i?'active':'',navIcons[i],page===i?'aria-current="page"':'')).join('');
 const quick='<nav id="quick" aria-label="'+t('Workspace shortcuts','Accesos directos')+'">'+[0,1,2,4,5].map(i=>btn('page:'+i,i===0?t('Home','Inicio'):i===1?t('Application','Solicitud'):i===2?t('Interview','Entrevista'):i===4?t('Resume','Currículum'):sectionsNav[i],'','',i===page?'aria-current="page"':'')).join('')+'</nav>';
 let resetButton=btn('reset',t('Restore defaults','Restaurar valores'),'link','reset');
 const settingsActive=[14,15].includes(page),settingsMenu=btn('page:14',sectionsNav[14],settingsActive?'active':'','settings',page===14?'aria-current="page"':'')+(settingsActive?`<div class="drawer-settings-subnav">${btn('page:15',sectionsNav[15],page===15?'active':'','settings',page===15?'aria-current="page"':'')}</div>`:'')+btn('logout',t('Logout','Cerrar sesión'),'','logout');
 if(page===16){document.body.classList.remove('menu-open');$('app').innerHTML=`<main class="exit-preview"><section class="panel"><h2>${t('Workspace closed','Espacio cerrado')}</h2><p>${t('No account session is active in this file. Local changes remain in this tab.','No hay una sesión de cuenta activa en este archivo. Los cambios locales permanecen en esta pestaña.')}</p>${btn('page:0',t('Return to workspace','Volver al espacio'),'btn primary','home')}</section></main>`;return}
 document.documentElement.lang=es?'es':'en';
 document.body.classList.toggle('dark',dark);
 document.body.classList.remove('menu-open');
 $('app').innerHTML=`<button type="button" id="hamburger" aria-expanded="false" aria-controls="drawer" aria-label="${t('Open menu','Abrir menú')}">${ic('menu')}</button><div id="shade" aria-hidden="true"></div><aside id="drawer" aria-hidden="true" inert><div class="brand">${t('Main menu','Menú principal')}<button type="button" class="drawer-close" data-c="closeMenu" aria-label="${t('Close menu','Cerrar menú')}">${ic('x')}</button></div><div class="drawer-main"><span class="over">${t('My workspace','Mi espacio')}</span><nav aria-label="Talent">${nav}</nav>${checks.menu()}</div><div class="foot">${settingsMenu}</div></aside><main id="workspace"><header class="top"><div class="header-brand">Gabo Services</div><div class="header-actions">${btn('page:14',t('Profile','Perfil'),'header-link')}${btn('page:0',t('Workspace','Espacio de trabajo'),'header-link')}${btn('language',es?'EN':'ES','toggle','',`aria-label="${es?'English':'Español'}"`)}${btn('theme',dark?t('Light','Claro'):t('Dark','Oscuro'),'toggle',dark?'sun':'moon')}</div></header>
 <div class="wide"><div class="hero row ${page===0?'overview':''}"><div><span class="over">${page===4?t('Documents','Documentos'):t('Professional Workspace','Espacio profesional')}</span><h1 id="heading" tabindex="-1">${hero}</h1>${page===0?'<p class="replyline">'+ic(count?'cal':'ok')+description+'</p>':'<p>'+description+'</p>'}</div></div>
 ${quick}
 ${checks.frame()}
 ${page===0?`<section class="panel welcome-panel"><h2>${t('Professional workspace','Espacio profesional')}</h2><p>${t('Choose a section above to continue.','Elige una sección arriba para continuar.')}</p></section>`:page===14?settingsExtras()+profileView():page===4?resumeView():page>=7?previewPage():dashboard()}<footer class="footnote">${info()} ${resetButton}</footer></div></main>`
 checks.update();
 const all=$('show-all-sections');if(all)all.indeterminate=sections.some(section=>section.show)&&!sections.every(section=>section.show);
 const quickNav=$('quick'),activeQuick=quickNav?.querySelector('[aria-current="page"]');
 if(activeQuick&&quickNav.scrollWidth>quickNav.clientWidth)quickNav.scrollLeft=Math.max(0,activeQuick.offsetLeft-(quickNav.clientWidth-activeQuick.offsetWidth)/2);
 saveState();
}
function toast(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',3600)}
const modal=$('modal');
function show(title,body){
 modal.innerHTML=`<div class="row heading"><h2 id="modalTitle">${title}</h2>${btn('close','','x','x',`aria-label="${t('Close','Cerrar')}"`)}</div>${body}<p class="error small" id="err" role="alert"></p>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function applicationCopy(){
 const draft=copy(),body=$('customText').value.trim(),full=$('displayName').value.trim().split(/\s+/);
 draft.profile.first=full.shift()||'';draft.profile.last=full.join(' ');
 if(body)draft.sections=[{name:['Résumé','Currículum'],value:body,show:true}];
 return draft
}
const confirmButtons=(cmd,caption)=>`<div class="actions">${btn(cmd,caption,'btn primary')}${btn('close',t('Cancel','Cancelar'))}</div>`;
function sendView(){
 const open=jobs.map((v,i)=>i).filter(id=>!apps.some(a=>a.id===id));
 if(!open.length)return show(t('Opportunities','Oportunidades'),`<p>${t('There are no more roles to add. Restore defaults to start over.','No hay más puestos para añadir. Restaura los valores para empezar de nuevo.')}</p>`);
 if(!open.includes(offer))offer=open[0];
 const options=open.map(id=>`<option value="${id}" ${offer===id?'selected':''}>${org({id})} · ${job({id})}</option>`).join('');
 show(t('Add résumé to applications','Añadir currículum a solicitudes'),`<div class="stack"><label>${t('Opportunity','Oportunidad')}<select id="offer">${options}</select></label><p class="small">${t('Review the copy below. This action adds a record to My applications on this page; it does not contact an employer.','Revisa la copia siguiente. Esta acción añade un registro a Mis solicitudes en esta página; no contacta a ninguna empresa.')}</p><div><div class="heading">${field("displayName",t("Talent name as shown on résumé","Nombre como aparece en el currículum"),profile.first+" "+profile.last)}</div><details><summary>${t("Customize this copy","Personalizar esta copia")}</summary><label>${t("Résumé text · Leave blank to use your visible sections","Texto del currículum · Deja en blanco para usar tus secciones visibles")}<textarea id="customText" maxlength="1000"></textarea></label></details></div><div id="sendCopy">${doc(copy())}</div></div>${confirmButtons('submit',t('Add application record','Añadir registro de solicitud'))}`)
}
function guide(){
 show(t('Help','Ayuda'),`<div class="stack"><div><h3>${t('Based on the current dashboard','Basado en el panel actual')}</h3><p>${t('Review an application record, its timestamp, hiring stages and interview choices. Actions on this page do not contact an employer.','Revisa un registro de solicitud, su fecha, etapas y opciones de entrevista. Las acciones de esta página no contactan a una empresa.')}</p></div><div><p>${t('Use your workspace to review applications, edit your profile and résumé, and manage history.','Usa tu espacio para revisar solicitudes, editar tu perfil y currículum y administrar el historial.')}</p></div><div class="pane">${t('The 30- and 180-day history rules run while this page is open. Automatic deletion across sessions requires server scheduling.','Las reglas de historial de 30 y 180 días funcionan mientras esta página está abierta. La eliminación entre sesiones requiere programación del servidor.')}</div></div>`)
}
const local=d=>new Date(d-new Date(d).getTimezoneOffset()*60000).toISOString().slice(0,16);
function reorderSection(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=sections.length||to>=sections.length||from===to)return;
 const [section]=sections.splice(from,1);
 sections.splice(to,0,section);
 render();
 const handle=document.querySelector('[data-handle="'+to+'"]');
 handle?.focus({preventScroll:true});
}
function act(cmd){
 let [k,s]=cmd.split(':'),n=Number(s),a=current(),msg='',top=false;
 switch(k){
 case 'close':modal.close();return;
 case 'closeMenu':setMenu(false);return;
 case 'guide':return guide();
 case 'theme':dark=!dark;document.body.classList.toggle('dark',dark);document.querySelector('[data-c="theme"]').innerHTML=ic(dark?'sun':'moon')+(dark?t('Light','Claro'):t('Dark','Oscuro'));saveState();return;
 case 'language':{
 let draft=page===14?Object.fromEntries(['first','last','title','city','address','email'].map(k=>[k,$(k).value])):null;
 let contactDraft=page===14?Object.fromEntries(contacts.map(c=>[c.key,document.querySelector('[data-contact="'+c.key+'"]').value])):null,visible=page===14&&$('share').checked;
 es=!es;render();if(draft){for(const [k,v] of Object.entries(draft))$(k).value=v;for(const [k,v] of Object.entries(contactDraft))document.querySelector('[data-contact="'+k+'"]').value=v;$('share').checked=visible}return;}
 case 'logout':checks.clear();page=16;render();return;
 case 'themeConfig':dark=!dark;render();return;
 case 'languageConfig':es=!es;render();return;
 case 'page':checks.clear();if(n===3)n=14;page=n;filter=0;expandedId=null;if(n===0)focusId=(pending()[0]||live()[0])?.id;if(n===2)focusId=(pending()[0]||invites()[0])?.id;top=true;break;
 case 'expand':expandedId=expandedId===n?null:n;break;
 case 'view':checks.clear();if(!apps.some(x=>x.id===n))return;returnPage=page;focusId=n;page=6;expandedId=null;top=true;break;
 case 'back':checks.clear();page=returnPage===6?1:returnPage;expandedId=focusId;top=true;break;
 case 'select':focusId=n;top=true;break;
 case 'filter':filter=n;break;
 case 'printResume':window.print();return;
 case 'removePdf':if(uploadedPdfUrl)URL.revokeObjectURL(uploadedPdfUrl);uploadedPdfUrl='';uploadedPdf=null;deleteMedia('resume');render();return;
 case 'removePhoto':if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl='';deleteMedia('photo');render();return;
 
 case 'resetSectionOrder':sections.sort((a,b)=>[0,1,2,3,5,6,4].indexOf(a.kind)-[0,1,2,3,5,6,4].indexOf(b.kind));render();return;
 case 'toggleResumeWidth':{
   resumeExpanded=!resumeExpanded;
   $('resume-layout').classList.toggle('is-expanded',resumeExpanded);
   const button=document.querySelector('[data-c="toggleResumeWidth"]');
   button.setAttribute('aria-expanded',String(resumeExpanded));button.setAttribute('aria-label',resumeWidthText());button.title=resumeWidthText();
   button.innerHTML=resumeExpanded?ic('next')+resumeWidthText():resumeWidthText()+ic('next');return;
 }
 case 'editResume':$('section-list').querySelector('details')?.setAttribute('open','');$('section-list').querySelector('[data-entry-field]')?.focus();return;
 case 'addEntry':{
   if(!sections[n]||sections[n].kind===0)return;
   const entries=sections[n].entries,at=Math.max(0,Math.min(Number(cmd.split(':')[2])+1,entries.length));
   entries.splice(at,0,blankEntry(n));
   const opened=[...document.querySelectorAll('.sectionedit details')].map(d=>d.open);
   render();document.querySelectorAll('.sectionedit details').forEach((d,i)=>d.open=opened[i]||i===n);
   document.querySelector(`[data-entry-section="${n}"][data-entry-index="${at}"]`)?.focus();return;
 }
 case 'removeEntry':{
   if(!sections[n]||sections[n].kind===0)return;
   sections[n].entries.splice(Number(cmd.split(':')[2]),1);
   const opened=[...document.querySelectorAll('.sectionedit details')].map(d=>d.open);
   render();document.querySelectorAll('.sectionedit details').forEach((d,i)=>d.open=opened[i]);return;
 }
 case 'deleteOne':{
 const record=apps.find(x=>x.id===n&&x.archived);if(!record)return;
 return show(t('Delete this history record?','¿Eliminar este registro?'),`<p><strong>${job(record)} · ${org(record)}</strong></p><p>${t('This removes the application record and its résumé copy from this page.','Se quitará el registro de solicitud y su copia de currículum de esta página.')}</p>`+confirmButtons('confirmDeleteOne:'+n,t('Delete','Eliminar')));
 }
 case 'deleteSelected':{
 const selected=apps.filter(x=>x.archived&&selectedHistory.has(x.id));
 if(!selected.length)return;
 return show(t('Delete selected history?','¿Eliminar los registros seleccionados?'),`<p>${selected.length} ${t('selected records and their résumé copies will be removed from this page.','registros seleccionados y sus currículums se quitarán de esta página.')}</p>`+confirmButtons('confirmDeleteSelected',t('Delete selected','Eliminar seleccionadas')));
 }
 case 'deleteAll':{
 const total=apps.filter(x=>x.archived).length;
 if(!total)return;
 return show(t('Delete all history?','¿Eliminar todo el historial?'),`<p>${total} ${t('history records and their résumé copies will be removed from this page, including records under 180 days old.','registros y sus currículums se quitarán de esta página, incluso si tienen menos de 180 días.')}</p>`+confirmButtons('confirmDeleteAll',t('Delete all','Eliminar todas')));
 }
 case 'confirmDeleteOne':apps=apps.filter(x=>!(x.id===n&&x.archived));selectedHistory.delete(n);msg=t('History record deleted.','Registro del historial eliminado.');break;
 case 'confirmDeleteSelected':apps=apps.filter(x=>!(x.archived&&selectedHistory.has(x.id)));selectedHistory.clear();msg=t('Selected history records deleted.','Registros seleccionados eliminados del historial.');break;
 case 'confirmDeleteAll':apps=apps.filter(x=>!x.archived);selectedHistory.clear();msg=t('All history records deleted.','Se eliminaron todos los registros del historial.');break;
 case 'reset':return show(t('Restore defaults?','¿Restaurar los valores originales?'),`<p>${t('This restores the original application records, profile, interview and résumé. Your edits in this tab will be cleared.','Esto restaura los registros originales, el perfil, la entrevista y el currículum. Se borrarán tus cambios en esta pestaña.')}</p>`+confirmButtons('restore',t('Restore defaults','Restaurar valores')));
 case 'restore':reset();top=true;break;
 case 'sent':return show(t('Sent résumé','Currículum enviado'),`<div class="heading">${job(a)} · ${org(a)}<p class="small">${stamp(a.sent)} · ${zone}</p></div>${doc(a.cv)}`);
 case 'apply':return sendView();
 case 'submit':{
 let id=Number($('offer').value);if(!jobs[id]||apps.some(x=>x.id===id))return;
 if(!$('displayName').value.trim()){$('err').textContent=t('Enter your name.','Ingresa tu nombre.');$('displayName').focus();return}
 const now=Date.now();apps.unshift({id,cv:applicationCopy(),stage:0,fresh:true,sent:now,event:now});page=1;focusId=id;filter=0;top=true;msg=t('Application record added to My applications.','Registro añadido a Mis solicitudes.');break}
 case 'accept':return show(t('Confirm your interview','Confirma la entrevista'),`<div class="pane"><strong>${job(a)} · ${org(a)}</strong><p>${stamp(a.meet)} · ${zone}</p>Google Meet</div><p>${t('This records your choice on this page only; no message is sent.','Esta acción registra tu respuesta solo en esta página; no se envía ningún mensaje.')}</p>`+confirmButtons('yes',t('Confirm time','Confirmar hora')));
 case 'yes':a.reply='yes';a.changed=Date.now();filter=0;msg=t('Interview choice saved on this page.','Opción de entrevista guardada en esta página.');break;
 case 'alternate':return show(t('Request another time','Solicitar otra hora'),`<div class="stack"><p>${t('Original time','Hora original')} · ${stamp(a.meet)} · ${zone}</p>${field('alternate',t('Proposed time','Hora propuesta'),local(a.meet+86400000),'datetime-local')}<p class="small">${t('The employer would need to confirm the new time. No messages are sent.','La empresa debe confirmar la nueva hora. No se envían mensajes.')}</p></div>`+confirmButtons('alt',t('Request this time','Solicitar este horario')));
 case 'alt':{
 let d=+new Date($('alternate').value);if(!Number.isFinite(d)||d<=Date.now()||d===a.meet||local(d)!==$('alternate').value){$('err').textContent=t('Choose a different time in the future.','Elige otra hora futura.');return}
 a.reply='alt';a.changed=Date.now();a.alt=d;filter=0;msg=t('Alternate time saved on this page.','Cambio de horario guardado en esta página.');break}
 case 'cancelAlt':delete a.alt;delete a.changed;a.reply='waiting';break;
 case 'archive':if(a.archived){if(automaticHistory(a))return toast(t('Applications older than 30 days remain in History.','Las solicitudes de más de 30 días permanecen en Historial.'));a.archived=false;page=1;filter=0;top=true;break}return show(t('Move to history?','¿Mover al historial?'),`<p>${t('This hides the application from active lists without withdrawing it. You can restore it before the 30-day mark.','La solicitud se oculta sin retirarla. Puedes restaurarla antes de los 30 días.')}</p>`+(a.meet?`<div class="pane line">${t('This also hides the interview from your active invitations.','La entrevista también se ocultará de las invitaciones activas.')}</div>`:'')+confirmButtons('move',t('Move to history','Mover al historial')));
 case 'move':a.archived=true;filter=0;top=true;msg=t('Moved to history.','Guardada en el historial.');break;
 case 'save':{
 let p={};for(const key of ['first','last','title','city','address','email']){const input=$(key);p[key]=input.value.trim();if(!input.checkValidity()||input.required&&!p[key]){input.focus();$('validation').textContent=t('Check the highlighted field.','Revisa el campo seleccionado.');return}}
 for(const c of contacts){const input=document.querySelector('[data-contact="'+c.key+'"]');c.value=input.value.trim();if(c.show&&!c.value){input.focus();$('validation').textContent=t('Add a value for every contact you chose to show.','Añade un valor a cada contacto que quieras mostrar.');return}}
 profile={...profile,...p,phone:contacts.find(c=>c.key==='phone').value,facebook:contacts.find(c=>c.key==='facebook').value,x:contacts.find(c=>c.key==='x').value,instagram:contacts.find(c=>c.key==='instagram').value,share:$('share').checked};
 msg=t('Details saved for future résumé and application copies.','Datos guardados para futuros currículums y solicitudes.');break}
 default:return
 }
 if(modal.open)modal.close();render();if(top)window.scrollTo(0,0);if(msg)toast(msg)
}

function setMenu(open){
 const trigger=$('hamburger'),drawer=$('drawer');
 document.body.classList.toggle('menu-open',open);
 trigger.setAttribute('aria-expanded',String(open));
 trigger.setAttribute('aria-label',open?t('Close menu','Cerrar menú'):t('Open menu','Abrir menú'));
 if(!open)trigger.focus({preventScroll:true});
 drawer.inert=!open;
 drawer.setAttribute('aria-hidden',String(!open));
 $('workspace').inert=open;
 if(open)trigger.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(e.target.dataset?.entryField==='skill'&&e.key==='Enter'){e.preventDefault();return}
 const handle=e.target.closest?.('[data-handle]');
 if(handle&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
   e.preventDefault();
   const from=Number(handle.dataset.handle),to=from+(e.key==='ArrowUp'?-1:1);
   reorderSection(from,to);
   return;
 }
 if(!document.body.classList.contains('menu-open'))return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false);return}
 if(e.key!=='Tab')return;
 const first=$('hamburger'),last=$('drawer').querySelector('.foot button:last-child');
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
document.addEventListener('click',e=>{
 const trigger=$('hamburger'),open=trigger?.getAttribute('aria-expanded')==='true';
 if(trigger?.contains(e.target)){setMenu(!open);return}
 if(open&&!$('drawer').contains(e.target)){setMenu(false);return}
 if(e.target.closest('[data-summary-placeholder]')){e.target.closest('.summary-input').querySelector('textarea').focus();return}
 const help=e.target.closest('[data-help]');
 if(help){const wrap=help.closest('.help-wrap'),wasOpen=wrap.classList.contains('open');document.querySelectorAll('.help-wrap.open').forEach(x=>{x.classList.remove('open');x.querySelector('[data-help]').setAttribute('aria-expanded','false')});wrap.classList.toggle('open',!wasOpen);help.setAttribute('aria-expanded',String(!wasOpen));return}
 if(!e.target.closest('.help-wrap'))document.querySelectorAll('.help-wrap.open').forEach(x=>{x.classList.remove('open');x.querySelector('[data-help]').setAttribute('aria-expanded','false')});
 const b=e.target.closest('[data-c]');
 if(!b||b.disabled)return;
 if(open)setMenu(false);
 act(b.dataset.c);
 if(b.dataset.c.startsWith('page:'))$('heading')?.focus({preventScroll:true})
});

document.addEventListener('change',e=>{
 if(e.target.id==='profile-photo-input'){const file=e.target.files?.[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){toast(t('Choose a JPEG, PNG or WebP picture under 5 MB.','Elige una foto JPEG, PNG o WebP de menos de 5 MB.'));return}putMedia('photo',file).then(()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=URL.createObjectURL(file);render()}).catch(()=>toast(t('Picture could not be saved.','No se pudo guardar la foto.')));return}
 if(e.target.id!=='uploaded-resume')return;
 const file=e.target.files?.[0];if(!file)return;
 if(!/\.pdf$/i.test(file.name)||(file.type&&file.type!=='application/pdf')||file.size>10*1024*1024){e.target.value='';$('upload-status').textContent=t('Choose a PDF no larger than 10 MB.','Selecciona un PDF de no más de 10 MB.');return}
 if(uploadedPdfUrl)URL.revokeObjectURL(uploadedPdfUrl);
 uploadedPdf={name:file.name,size:file.size};uploadedPdfUrl=URL.createObjectURL(file);putMedia('resume',file).catch(()=>toast(t('PDF could not be stored.','No se pudo guardar el PDF.')));render();
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='customText'||el.id==='displayName')$('sendCopy').innerHTML=doc(applicationCopy());
 if(el.dataset.entryField!==undefined){if(el.dataset.entryField==='skill')el.value=el.value.replace(/[\r\n]+/g,' ');sections[+el.dataset.entrySection].entries[+el.dataset.entryIndex][el.dataset.entryField]=el.value;$('cv').innerHTML=doc(copy());if(sections[+el.dataset.entrySection].kind===4)$('professional-contact-summary').innerHTML=professionalContactsSummary()}
 if(el.id==='show-all-sections'){sections.forEach(section=>section.show=el.checked);document.querySelectorAll('[data-show]').forEach(box=>box.checked=el.checked);$('cv').innerHTML=doc(copy());$('professional-contact-summary').innerHTML=professionalContactsSummary()}
 if(el.dataset.show!==undefined){sections[+el.dataset.show].show=el.checked;const all=$('show-all-sections');all.checked=sections.every(section=>section.show);all.indeterminate=sections.some(section=>section.show)&&!all.checked;$('cv').innerHTML=doc(copy());if(sections[+el.dataset.show].kind===4)$('professional-contact-summary').innerHTML=professionalContactsSummary()}
 if(el.dataset.contact!==undefined){
   const contact=contacts.find(c=>c.key===el.dataset.contact);
   if(contact){contact.value=el.value.trim();if(Object.hasOwn(profile,contact.key))profile[contact.key]=contact.value;$('cv').innerHTML=doc(copy())}
 }
 if(el.id==='share'){profile.share=el.checked;if(!$('email')?.value.trim()&&el.checked){el.checked=false;profile.share=false;$('contact-validation').textContent=t('Add an email before showing it.','Añade un correo antes de mostrarlo.')}}
 if(el.dataset.contactShow!==undefined){
   const contact=contacts.find(c=>c.key===el.dataset.contactShow);
   if(contact){
     if(el.checked&&!contact.value.trim()){el.checked=false;$('contact-validation').textContent=t('Add a URL, username or number before including this contact.','Añade URL, usuario o número antes de incluir este contacto.');return}
     contact.show=el.checked;$('contact-validation').textContent='';$('cv').innerHTML=doc(copy())
   }
 }
 if(el.dataset.historyCheck!==undefined){
   const id=Number(el.dataset.historyCheck);if(el.checked)selectedHistory.add(id);else selectedHistory.delete(id);
   const all=$('select-all-history'),del=document.querySelector('[data-c="deleteSelected"]');
   if(all)all.checked=apps.filter(a=>a.archived).every(a=>selectedHistory.has(a.id));
   if(del)del.disabled=!selectedHistory.size
 }
 if(el.dataset.privacy!==undefined){privacy[el.dataset.privacy]=el.checked;if($('cv'))$('cv').innerHTML=doc(copy())}
 if(el.id==='select-all-history'){
   for(const a of apps.filter(a=>a.archived))el.checked?selectedHistory.add(a.id):selectedHistory.delete(a.id);
   for(const box of document.querySelectorAll('[data-history-check]'))box.checked=el.checked;
   const del=document.querySelector('[data-c="deleteSelected"]');if(del)del.disabled=!selectedHistory.size
 }
 saveState();
});
document.addEventListener('dragstart',e=>{
 const row=e.target.closest?.('.sectionedit');if(!row)return;
 if(e.target.closest('textarea,input,summary')){e.preventDefault();return}
 dragFrom=Number(row.dataset.section);row.classList.add('dragging');
 e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragFrom))
});
document.addEventListener('dragover',e=>{const row=e.target.closest?.('.sectionedit');if(row&&dragFrom!==null){e.preventDefault();row.classList.add('drag-target');e.dataTransfer.dropEffect='move'}});
document.addEventListener('dragleave',e=>{e.target.closest?.('.sectionedit')?.classList.remove('drag-target')});
document.addEventListener('drop',e=>{
 const row=e.target.closest?.('.sectionedit');if(!row||dragFrom===null)return;
 e.preventDefault();const from=dragFrom;dragFrom=null;reorderSection(from,Number(row.dataset.section))
});
document.addEventListener('dragend',()=>{dragFrom=null;document.querySelectorAll('.sectionedit').forEach(row=>row.classList.remove('dragging','drag-target'))});
let touchStart=null;
document.addEventListener('pointerdown',e=>{
 const handle=e.target.closest?.('[data-handle]');
 if(handle&&e.pointerType!=='mouse')touchStart=Number(handle.dataset.handle)
});
document.addEventListener('pointerup',e=>{
 if(touchStart===null)return;
 const from=touchStart;touchStart=null;
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sectionedit');
 if(target)reorderSection(from,Number(target.dataset.section))
});
document.addEventListener('pointercancel',()=>{touchStart=null});
reset();restoreState();render();restoreMedia().catch(()=>{});

