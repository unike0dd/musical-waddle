(() => {
  'use strict';
  const base=new URL('./',document.currentScript.src);
  const pages=[
    {label:'Home',path:'index%20(10).html?view=6'},
    {label:'Profile',path:'index%20(4).html?view=6#profile-identity'},
    {label:'Résumé',path:'index.html?view=6'},
    {label:'Settings',path:'index%20(4).html?view=6#privacy'}
  ];
  const url=path=>new URL(path,base).href;
  const current=decodeURIComponent(location.pathname.split('/').pop()||'index.html?view=6');
  const navLinks=pages.map(page=>'<a href="'+url(page.path)+'">'+page.label+'</a>').join('');
  const header=document.createElement('header');
  header.className='gs-main-nav';
  header.innerHTML='<button type="button" class="wn-hamburger" aria-label="Open menu" aria-controls="workspace-navigation" aria-expanded="false"><span></span><span></span><span></span></button><a class="gs-nav-brand" href="'+url(pages[0].path)+'">Gabo Services</a>';
  document.body.prepend(header);
  const main=document.querySelector('main');
  if(main){
    const tabs=document.createElement('nav');
    tabs.className='workspace-tabs';
    tabs.setAttribute('aria-label','Professional workspace');
    tabs.innerHTML=navLinks;
    const hero=main.querySelector('.documents-hero,.profile-hero,.settings-hero,.task-hero,.workspace-hero');
    if(hero)hero.after(tabs);else main.prepend(tabs);
    const syncActive=()=>tabs.querySelectorAll('a').forEach((link,index)=>{const page=pages[index];const target=new URL(page.path,base);const active=target.pathname===location.pathname && (page.label==='Profile'?location.hash==='#profile-identity':page.label==='Settings'?location.hash!=='#profile-identity':true);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
    syncActive();window.addEventListener('hashchange',syncActive);
  }
  const drawer=document.createElement('aside');
  drawer.id='workspace-navigation';drawer.className='wn-drawer';drawer.setAttribute('aria-hidden','true');
  drawer.innerHTML='<div class="wn-drawer-head"><strong>Gabo Services</strong><button type="button" class="wn-close" aria-label="Close menu">×</button></div><nav aria-label="Workspace menu"><a href="'+url(pages[0].path)+'">Overview</a><a href="'+url(pages[2].path)+'">Résumé</a></nav><div class="wn-drawer-bottom"><a href="'+url(pages[3].path)+'">Settings</a><a href="'+url(pages[1].path)+'">My profile</a></div>';
  const backdrop=document.createElement('button');
  backdrop.type='button';backdrop.className='wn-backdrop';backdrop.setAttribute('aria-label','Close menu');backdrop.hidden=true;
  document.body.append(backdrop,drawer);
  const toggle=header.querySelector('.wn-hamburger');
  const close=()=>{drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu');backdrop.hidden=true;document.body.classList.remove('wn-menu-open')};
  const open=()=>{drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close menu');backdrop.hidden=false;document.body.classList.add('wn-menu-open');drawer.querySelector('.wn-close').focus()};
  toggle.addEventListener('click',()=>drawer.classList.contains('open')?close():open());
  drawer.querySelector('.wn-close').addEventListener('click',()=>{close();toggle.focus()});
  backdrop.addEventListener('click',close);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&drawer.classList.contains('open')){close();toggle.focus()}});
})();
