(() => {
  'use strict';
  const paths={home:'index%20(10).html',profile:'index%20(1).html',resume:'index.html',jobs:'index%20(7).html#jobs',interviews:'index%20(7).html#interviews',settings:'index%20(4).html'};
  const base=new URL('./',document.currentScript.src);
  const url=key=>new URL(paths[key],base).href;
  const existing=document.querySelector('.documents-header,.profile-header,.settings-header,.task-header,.top');
  const header=document.createElement('header');
  header.className='gs-main-nav';
  header.innerHTML='<button type="button" class="wn-hamburger" aria-label="Open menu" aria-controls="workspace-navigation" aria-expanded="false"><span></span><span></span><span></span></button><a class="gs-nav-brand" href="'+url('home')+'">Gabo Services</a><div class="gs-nav-links"><a href="'+url('profile')+'">Profile</a><a href="'+url('home')+'">Workspace</a></div>';
  if(existing)existing.replaceWith(header);else document.body.prepend(header);
  const drawer=document.createElement('aside');
  drawer.id='workspace-navigation';
  drawer.className='wn-drawer';
  drawer.setAttribute('aria-hidden','true');
  const items=[['Overview','home'],['Social','profile'],['Discoveries','jobs'],['Forms','profile'],['Groups','profile'],['Integration','settings'],['Jobs','jobs'],['Learning','jobs'],['Seminar','jobs'],['Résumé','resume']];
  drawer.innerHTML='<div class="wn-drawer-head"><strong>Gabo Services</strong><button type="button" class="wn-close" aria-label="Close menu">×</button></div><nav aria-label="Workspace menu">'+items.map(([name,key])=>'<a href="'+url(key)+'">'+name+'</a>').join('')+'</nav><div class="wn-drawer-bottom"><a href="'+url('settings')+'">Settings</a><a href="'+url('profile')+'">My profile</a></div>';
  const backdrop=document.createElement('button');
  backdrop.className='wn-backdrop';backdrop.type='button';backdrop.setAttribute('aria-label','Close menu');backdrop.hidden=true;
  document.body.append(backdrop,drawer);
  const toggle=header.querySelector('.wn-hamburger');
  const close=()=>{drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu');backdrop.hidden=true;document.body.classList.remove('wn-menu-open')};
  const open=()=>{drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close menu');backdrop.hidden=false;document.body.classList.add('wn-menu-open');drawer.querySelector('.wn-close').focus()};
  toggle.addEventListener('click',()=>drawer.classList.contains('open')?close():open());
  drawer.querySelector('.wn-close').addEventListener('click',()=>{close();toggle.focus()});
  backdrop.addEventListener('click',close);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&drawer.classList.contains('open')){close();toggle.focus()}});
  // Dashboard content is created by its page script before this shared navigation loads.
  const dashboard=document.querySelector('.shell');
  if(dashboard){
    const work=dashboard.querySelector('.work,.workspace,.content')||dashboard;
    if(!document.querySelector('.workspace-tabs')){
      const tabs=document.createElement('nav');tabs.className='workspace-tabs';tabs.setAttribute('aria-label','Professional workspace');
      tabs.innerHTML=[['Home','home'],['Application','jobs'],['Interviews','interviews'],['Résumé','resume'],['Profile','profile']].map(([name,key])=>'<a href="'+url(key)+'">'+name+'</a>').join('');
      work.prepend(tabs);
    }
  }
})();
