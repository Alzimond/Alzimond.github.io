/* Read-only English article. No content editing, drafts, or export tools. */
(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
  const {escape,safeUrl,interpolate,cleanHtml}=window.MathWikiContent;
  const language='en';
  const profile=window.WIKI_PROFILE;
  const storageKey=`mathwiki:${location.pathname.replace(/index\.html$/,'')}:preferences`;
  let savedPrefs={};try{savedPrefs=JSON.parse(localStorage.getItem(storageKey))||{};}catch{}
  let prefs={text:'standard',width:'standard',theme:'light',tocPinned:true,appearancePinned:true,...savedPrefs};
  let tocOpen=false,appearanceOpen=false,observer,previewTimer;
  const layout=$('.page-layout'),tocPanel=$('#contents-panel'),appearancePanel=$('#appearance-panel');
  const translations={
    en:{skip:'Jump to content',contents:'Contents',appearance:'Appearance',text:'Text',small:'Small',standard:'Standard',large:'Large',width:'Width',wide:'Wide',color:'Color',automatic:'Automatic',light:'Light',dark:'Dark',top:'(Top)',hide:'hide',close:'close',pin:'move to sidebar',toggleContents:'Toggle the table of contents',hideContents:'Hide Contents',pinContents:'Move Contents to sidebar',closeContents:'Close Contents',appearanceSettings:'Show appearance settings',languages:'Languages',chooseLanguage:'Choose language',biography:'biography',enlarge:'Enlarge portrait of',portraitViewer:'Portrait viewer',closePortrait:'Close portrait',toggle:'Toggle subsection:',sectionLink:'Link to',back:'Back to citation'},
  };
  const t=key=>translations[language][key]||key;
  const html=value=>cleanHtml(value,profile);
  function savePrefs(){try{localStorage.setItem(storageKey,JSON.stringify(prefs));}catch{}}
  function heading(item,level){return `<div class="${level===2?'section-heading':'subsection-heading'}" id="${escape(item.id)}"><h${level}>${escape(item.title)}</h${level}><a class="heading-anchor" href="#${escape(item.id)}" aria-label="${t('sectionLink')} ${escape(item.title)}">§</a></div>`;}
  function render(){
    document.documentElement.lang=language;
    document.title=`${profile.name} — ${profile.role||''}`;
    $('meta[name=description]').content=interpolate(profile.description,profile);
    $('#page-title').textContent=profile.name;$('#reading-name').textContent=profile.name;
    $('#site-subtitle').textContent=interpolate(profile.subtitle,profile);$('#footer-note').textContent=profile.footer;
    $$('[data-ui]').forEach(el=>el.textContent=t(el.dataset.ui));
    $$('.contents-trigger').forEach(el=>{el.setAttribute('aria-label',t('toggleContents'));el.title=t('contents');});
    $('.contents-slot').setAttribute('aria-label',t('contents'));tocPanel.setAttribute('aria-label',t('contents'));
    $('.appearance-slot').setAttribute('aria-label',t('appearance'));
    $('.appearance-trigger').setAttribute('aria-label',t('appearanceSettings'));$('.appearance-trigger').title=t('appearance');
    const rows=profile.infobox.map(row=>row.heading?`<tr><th colspan="2" class="infobox-career">${escape(row.heading)}</th></tr>`:`<tr><th scope="row" class="infobox-label">${escape(row.label)}</th><td>${html(row.html)}${row.details?`<details><summary>${escape(row.details.label)}</summary>${html(row.details.html)}</details>`:''}</td></tr>`).join('');
    const portrait=safeUrl(profile.portrait.src,true);
    const infobox=`<table class="infobox" aria-label="${escape(profile.name)} — ${t('biography')}"><tbody><tr><th colspan="2" class="infobox-name">${escape(profile.name)}</th></tr>${profile.nativeName?`<tr><td colspan="2" class="native-name">${escape(profile.nativeName)}</td></tr>`:''}${portrait?`<tr><td colspan="2" class="portrait-cell"><button class="portrait-link" aria-label="${t('enlarge')} ${escape(profile.name)}"><img src="${escape(portrait)}" alt="${escape(profile.portrait.alt)}" width="250" height="338"></button><div class="infobox-caption">${html(profile.portrait.captionHtml)}</div></td></tr>`:''}${rows}</tbody></table>`;
    const sections=profile.sections.map(s=>`<section class="article-section" aria-label="${escape(s.title)}">${heading(s,2)}<div class="section-content">${html(s.html)}</div>${(s.subsections||[]).map(sub=>`<section>${heading(sub,3)}<div class="section-content">${html(sub.html)}</div></section>`).join('')}</section>`).join('');
    const refs=`<section class="article-section">${heading({id:'references',title:profile.referencesTitle},2)}<ol class="references-list">${profile.references.map(ref=>`<li id="${escape(ref.id)}"><span class="reference-backlinks" data-ref-back="${escape(ref.id)}"></span>${html(ref.html)}</li>`).join('')}</ol></section>`;
    $('#article-content').innerHTML=`${profile.noteHtml?`<div class="article-note">${html(profile.noteHtml)}</div>`:''}${infobox}<div class="lead">${html(profile.leadHtml)}</div>${sections}${refs}`;
    renderToc();wireReferences();applyAppearance();
    observer?.disconnect();observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible.length)highlightToc(visible[0].target.id);},{rootMargin:'-60px 0px -65% 0px',threshold:0});
    $$('.section-heading,.subsection-heading').forEach(el=>observer.observe(el));
    $('#image-dialog').setAttribute('aria-label',t('portraitViewer'));$('#image-dialog .close-dialog').setAttribute('aria-label',t('closePortrait'));
  }
  function renderToc(){
    $('#contents-list').innerHTML=`<ul class="toc-list"><li><a class="toc-link active" href="#top">${t('top')}</a></li>${profile.sections.map(s=>`<li>${s.subsections?.length?`<button class="toc-toggle" aria-label="${t('toggle')} ${escape(s.title)}" aria-expanded="true" aria-controls="toc-sub-${escape(s.id)}"></button>`:''}<a class="toc-link" href="#${escape(s.id)}">${escape(s.title)}</a>${s.subsections?.length?`<ul class="toc-list" id="toc-sub-${escape(s.id)}">${s.subsections.map(sub=>`<li><a class="toc-link" href="#${escape(sub.id)}">${escape(sub.title)}</a></li>`).join('')}</ul>`:''}</li>`).join('')}<li><a class="toc-link" href="#references">${escape(profile.referencesTitle)}</a></li></ul>`;
    $$('.toc-toggle').forEach(b=>b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));document.getElementById(b.getAttribute('aria-controls')).hidden=open;}));
    $$('.toc-link').forEach(a=>a.addEventListener('click',()=>{highlightToc(a.hash.slice(1));tocOpen=false;updatePanels();}));
  }
  function highlightToc(id){$$('.toc-link').forEach(a=>{const active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  function applyAppearance(){
    for(const key of ['text','width','theme']){const allowed={text:['small','standard','large'],width:['standard','wide'],theme:['automatic','light','dark']}[key];if(!allowed.includes(prefs[key]))prefs[key]=key==='theme'?'light':'standard';document.documentElement.dataset[key]=prefs[key];$(`input[name="${key}"][value="${prefs[key]}"]`).checked=true;}
    updatePanels();
  }
  const tocCanPin=()=>matchMedia('(min-width:1000px)').matches,appearanceCanPin=()=>matchMedia('(min-width:1200px)').matches;
  function updatePanels(){
    const tocPinned=prefs.tocPinned&&tocCanPin()&&!tocOpen,appearancePinned=prefs.appearancePinned&&appearanceCanPin();
    layout.classList.toggle('toc-unpinned',!tocPinned);layout.classList.toggle('appearance-unpinned',!appearancePinned);
    tocPanel.hidden=!tocPinned&&!tocOpen;tocPanel.classList.toggle('floating',tocOpen);
    $('#toc-pin').textContent=t(tocPinned?'hide':tocCanPin()?'pin':'close');$('#toc-pin').setAttribute('aria-label',t(tocPinned?'hideContents':tocCanPin()?'pinContents':'closeContents'));
    $$('.contents-trigger').forEach(b=>b.setAttribute('aria-expanded',String(tocOpen)));
    if(tocOpen){const target=$('#reading-header').hidden?$('#title-contents'):$('#reading-header .contents-trigger'),r=target.getBoundingClientRect();tocPanel.style.top=`${Math.max(8,Math.min(r.bottom+4,innerHeight-170))}px`;tocPanel.style.left=`${Math.max(8,Math.min(Math.max(16,r.left),innerWidth-270))}px`;}
    appearancePanel.hidden=!appearancePinned&&!appearanceOpen;appearancePanel.classList.toggle('floating',appearanceOpen&&!appearancePinned);$('#appearance-hide').textContent=t(appearancePinned?'hide':appearanceCanPin()?'pin':'close');
  }
  function closeMenus(){tocOpen=false;appearanceOpen=false;updatePanels();}
  function wireReferences(){const counts={},ids=new Set(profile.references.map(r=>r.id));$$('.article-body a[href^="#"]').forEach(a=>{const id=a.getAttribute('href').slice(1);if(!ids.has(id))return;const n=counts[id]||0;counts[id]=n+1;a.id=`cite-${id}-${n}`;a.dataset.reference=id;$(`[data-ref-back="${id}"]`)?.insertAdjacentHTML('beforeend',`<a href="#${a.id}" aria-label="${t('back')} ${n+1}">${n?String.fromCharCode(97+n):'↑'}</a> `);});}
  function showReference(link){clearTimeout(previewTimer);const ref=profile.references.find(r=>r.id===link.dataset.reference);if(!ref)return;const popup=$('#reference-preview');popup.innerHTML=html(ref.html);popup.hidden=false;const r=link.getBoundingClientRect(),box=popup.getBoundingClientRect();popup.style.left=`${Math.max(8,Math.min(Math.max(12,r.left-20),innerWidth-box.width-12))}px`;popup.style.top=`${r.bottom+box.height+12>innerHeight?Math.max(12,r.top-box.height-8):r.bottom+8}px`;}
  $$('.contents-trigger').forEach(b=>b.addEventListener('click',()=>{const open=!tocOpen;closeMenus();tocOpen=open;updatePanels();}));
  $('#toc-pin').addEventListener('click',()=>{if(tocOpen){if(tocCanPin())prefs.tocPinned=true;tocOpen=false;}else prefs.tocPinned=false;savePrefs();updatePanels();});
  $('#appearance-hide').addEventListener('click',()=>{if(appearanceOpen){if(appearanceCanPin())prefs.appearancePinned=true;appearanceOpen=false;}else prefs.appearancePinned=false;savePrefs();updatePanels();});
  $$('.appearance-panel input').forEach(input=>input.addEventListener('change',()=>{prefs[input.name]=input.value;savePrefs();applyAppearance();}));
  $('.appearance-trigger').addEventListener('click',()=>{appearanceOpen=!appearanceOpen;tocOpen=false;updatePanels();});
  $('#image-dialog .close-dialog').addEventListener('click',()=>$('#image-dialog').close());
  document.addEventListener('click',e=>{if(e.target.closest('.portrait-link')){closeMenus();$('#full-portrait').src=safeUrl(profile.portrait.src,true);$('#full-portrait').alt=profile.portrait.alt||'';$('#full-caption').innerHTML=html(profile.portrait.captionHtml);$('#image-dialog').showModal();}else if(!e.target.closest('.contents-trigger,.contents-panel,.appearance-panel,.appearance-trigger,.language-wrap'))closeMenus();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();$('#reference-preview').hidden=true;}});
  document.addEventListener('pointerover',e=>{const link=e.target.closest('[data-reference]');if(link)showReference(link);});
  document.addEventListener('pointerout',e=>{if(e.target.closest('[data-reference],#reference-preview'))previewTimer=setTimeout(()=>{$('#reference-preview').hidden=true;},180);});
  $('#reference-preview').addEventListener('pointerenter',()=>clearTimeout(previewTimer));
  document.addEventListener('focusin',e=>{if(e.target.matches('[data-reference]'))showReference(e.target);});
  document.addEventListener('focusout',e=>{if(e.target.matches('[data-reference]'))$('#reference-preview').hidden=true;});
  document.addEventListener('scroll',()=>{$('#reading-header').hidden=scrollY<=180;if(scrollY<100)highlightToc('top');if(tocOpen)updatePanels();$('#reference-preview').hidden=true;},{passive:true});
  window.addEventListener('resize',updatePanels);
  window.addEventListener('hashchange',()=>{if(location.hash)highlightToc(decodeURIComponent(location.hash.slice(1)));});
  render();
  if(location.hash)requestAnimationFrame(()=>{try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();}catch{}});
})();
