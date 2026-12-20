(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const home=$('.home'), page=$('.page'), heading=$('#heading'), content=$('#pageContent');
  const choices=Array.from(document.querySelectorAll('.choice'));
  const back=$('#back'), returnButton=$('#return'), sound=$('#sound'), audio=$('#music');
  const optionsKey='after-dark:preferences:1';
  const defaults = () => ({volume:45, music:true, rain:!weather.media.matches, lightning:!weather.media.matches});
  let options=defaults();
  try { Object.assign(options,JSON.parse(localStorage.getItem(optionsKey)||'{}')); } catch {}
  if(weather.media.matches){options.rain=false;options.lightning=false;}
  let resumeUrl=profile.resume;
  if(resumeUrl?.startsWith('data:application/pdf;base64,')){
    const bytes=Uint8Array.from(atob(resumeUrl.split(',')[1]),c=>c.charCodeAt(0));
    resumeUrl=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  }
  let screen='home', active=0, started=false, resumeAudio=false, timeout, hideTimer, currentProject=0;
  function save(){try{localStorage.setItem(optionsKey,JSON.stringify(options));}catch{}}
  function notice(message) {
    $('#notice').textContent=message;
    clearTimeout(timeout);timeout=setTimeout(()=>$('#notice').replaceChildren(),3300);
  }
  function node(tag,text,cls,parent=content){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    parent.append(el);return el;
  }
  function button(text,fn,cls='action',parent=content){
    const el=node('button',text,cls,parent);el.type='button';el.addEventListener('click',fn);return el;
  }
  function link(text,url,cls='action',parent=content) {
    const a=node('a',text,cls,parent);
    a.href=url;
    if(!url.startsWith('mailto:')) {a.target='_blank';a.rel='noopener noreferrer';}
    return a;
  }
  function updateSound() {
    const on=started && options.music && options.volume>0;
    sound.setAttribute('aria-pressed',String(on));
    sound.setAttribute('aria-label',on?'Mute music':'Play music');
    sound.querySelector('span').textContent=on?'Music On':'Music Off';
    if($('#musicToggle')) {
      $('#musicToggle').setAttribute('aria-pressed',String(on));
      $('#musicToggle span:last-child').textContent=on?'On':'Off';
      $('#volume').value=options.volume;
      $('output').textContent=options.volume+'%';
    }
  }
  function play(){
    started=true;
    audio.volume=options.volume/100;
    if(options.music && options.volume>0) {
      const attempt=audio.play();
      attempt?.catch(e=>{
        if(e.name==='AbortError')return;
        started=false;updateSound();
        notice('Music paused. Select Music Off to try again.');
      });
    } else audio.pause();
    updateSound();
  }
  function toggleMusic(){
    options.music=!(started && options.music && options.volume>0);
    if(options.music && options.volume===0)options.volume=45;
    play();save();
  }
  sound.addEventListener('click',toggleMusic);
  function startOnce(event){
    if(started||sound.contains(event.target)||event.target.closest?.('#musicToggle'))return;
    if(event.type==='keydown'&&!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
    play();
  }
  document.addEventListener('click',startOnce,true);
  document.addEventListener('keydown',startOnce,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {resumeAudio=!audio.paused;audio.pause();}
    else if(resumeAudio){resumeAudio=false;play();}
  });
  function affectWeather(){
    weather.set(options.rain,options.lightning);
    for(const key of ['rain','lightning']){
      const el=document.getElementById(key+'Toggle');if(!el)continue;
      el.setAttribute('aria-pressed',String(options[key]));
      el.querySelector('span:last-child').textContent=options[key]?'On':'Off';
    }
  }
  weather.media.addEventListener('change',e=>{
    if(e.matches){ options.rain=false;options.lightning=false;affectWeather(); }
  });
  function select(index,focus=false){
    active=(index+choices.length)%choices.length;
    choices.forEach((el,i)=>el.classList.toggle('selected',i===active));
    $('#hint').textContent=choices[active].dataset.hint;
    if(focus)choices[active].focus({preventScroll:true});
  }
  for(const [index,el] of choices.entries()){
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&screen==='home')select(index);});
    el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&active!==index&&screen==='home')select(index);});
    el.addEventListener('focus',()=>select(index));
    el.addEventListener('click',()=>{select(index);openScreen(el.dataset.page);});
  }
  function renderProject(){
    content.replaceChildren();
    const projects=profile.projects, item=projects[currentProject];
    if(!item){node('p','No projects are listed yet.');return;}
    node('p',item.medium,'label');
    node('h3',item.title);
    node('p',item.description);
    const actions=node('div',null,'actions');
    if(item.scene)button('Explore the scene',()=>openScreen('scene'),'action',actions);
    if(item.url)link('View project',item.url,'action',actions);
    if(projects.length>1) {
      const browse=node('div',null,'actions');
      const change=(by)=>{
        currentProject=(currentProject+by+projects.length)%projects.length;
        renderProject();
        page.scrollTop=0;
        heading.focus({preventScroll:true});
      };
      button('Previous',()=>change(-1),'tertiary',browse);
      node('span',(currentProject+1)+' / '+projects.length,'position',browse);
      button('Next',()=>change(1),'tertiary',browse);
      if(!item.url?.includes('/classic/'))link('All coursework','/classic/index.html#work','tertiary',browse);
    }
  }
  function renderAbout(){
    profile.about.forEach(text=>node('p',text));
    button('My Work',()=>openScreen('work'));
  }
  function renderResume(){
    if(resumeUrl) {
      node('h3',profile.name);
      const group=node('div',null,'actions');
      link('View résumé',resumeUrl,'action',group);
      const download=link('Download PDF',resumeUrl,'tertiary',group);
      download.download='Timothy-Resume.pdf';
    } else {
      node('p','My résumé isn’t posted yet. In the meantime, you can take a look at my work.');
      button('Browse my work',()=>openScreen('work'));
    }
  }
  function renderContact(){
    if(profile.email){
      node('h3','Get in touch');
      link(profile.email,'mailto:'+profile.email,'tertiary');
      const group=node('div',null,'actions');
      link('Write an email','mailto:'+profile.email,'action',group);
      button('Copy email',async()=>{
        try{await navigator.clipboard.writeText(profile.email);notice('Email address copied.');}
        catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(content.querySelector('a'));selection.removeAllRanges();selection.addRange(range);notice('Email selected. Use Copy to save it.');}
      },'tertiary',group);
    }
    if(profile.links?.length) {
      if(!profile.email){node('h3',profile.name);node('p','Find me on GitHub to explore my repositories and follow my work.');}
      const group=node('div',null,'actions');
      for(const item of profile.links)link(item.title,item.url,profile.email?'tertiary':'action',group);
    } else if(!profile.email) node('p','I haven’t added a public contact address yet.');
  }
  function renderSettings(){
    const group=node('div',null,'options');
    function toggle(key,label,fn){
      const el=button('',fn,'setting',group);el.id=key+'Toggle';
      node('span',label,null,el);node('span','',null,el);
    }
    toggle('music','Music',toggleMusic);
    const row=node('label',null,'setting',group);
    node('span','Volume',null,row);row.htmlFor='volume';
    const holder=node('div',null,'volume',row);
    const range=node('input',null,null,holder);
    range.type='range';range.id='volume';range.min=0;range.max=100;range.step=5;
    range.setAttribute('aria-label','Music volume');
    const value=node('output',null,null,holder);value.setAttribute('for','volume');
    range.addEventListener('input',()=>{options.volume=Number(range.value);options.music=options.volume>0;play();save();});
    for(const [key,label] of [['rain','Rain'],['lightning','Lightning']]){
      toggle(key,label,()=>{options[key]=!options[key];affectWeather();save();});
    }
    const actions=node('div',null,'actions');
    button('Restore defaults',()=>{options=defaults();save();affectWeather();play();notice('Defaults restored.');},'tertiary',actions);
    affectWeather();updateSound();
  }
  function showSceneTools(){
    document.body.classList.remove('quiet');
    clearTimeout(hideTimer);
    if(screen==='scene')hideTimer=setTimeout(()=>document.body.classList.add('quiet'),3400);
  }
  function openScreen(next,keyboard=false){
    screen=next;
    document.body.dataset.screen=screen;
    const homeVisible=screen==='home',sceneVisible=screen==='scene';
    home.hidden=!homeVisible;page.hidden=homeVisible||sceneVisible;returnButton.hidden=!sceneVisible;
    content.replaceChildren();
    const idx=choices.findIndex(el=>el.dataset.page===screen);
    if(idx>=0)select(idx);
    document.title=(idx>=0?choices[idx].textContent+' · ':'')+"Timothy's Portfolio";
    showSceneTools();
    if(homeVisible){select(active,keyboard);return;}
    if(sceneVisible){if(document.activeElement!==document.body)document.activeElement.blur();return;}
    heading.textContent=choices[active].textContent;
    const render={work:renderProject,about:renderAbout,resume:renderResume,contact:renderContact,settings:renderSettings};
    render[screen]();page.scrollTop=0;heading.focus({preventScroll:true});
  }
  function goBack(){if(screen!=='home')openScreen(screen==='scene'?'work':'home',true);}
  returnButton.addEventListener('click',goBack);back.addEventListener('click',goBack);
  document.addEventListener('pointermove',()=>{if(screen==='scene')showSceneTools();});
  document.addEventListener('pointerdown',()=>{if(screen==='scene')showSceneTools();});
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key;
    if(key==='Escape'){event.preventDefault();goBack();return;}
    if(screen==='work' && (key==='ArrowRight'||key==='ArrowLeft')){
      const buttons=content.querySelectorAll('button.tertiary');
      if(buttons.length===2){event.preventDefault();buttons[key==='ArrowRight'?1:0].click();}return;
    }
    if(key.toLowerCase()==='m'&&!event.repeat){event.preventDefault();toggleMusic();return;}
    if(screen==='scene'){showSceneTools();if(key==='Enter'&&event.target!==sound){event.preventDefault();goBack();}return;}
    const up=key==='ArrowUp',down=key==='ArrowDown';
    if(screen==='home'){
      if(up||down||key==='Home'||key==='End'){
        event.preventDefault();
        select(key==='Home'?0:key==='End'?choices.length-1:active+(up?-1:1),true);
      }else if((key==='Enter'||key===' ')&&event.target!==sound){
        event.preventDefault();if(!event.repeat)choices[active].click();
      }
    }else{
      const controls=Array.from(page.querySelectorAll('button,a,input'));
      if(up||down){
        event.preventDefault();
        const at=controls.indexOf(document.activeElement),n=controls.length;
        controls[at<0?(up?n-1:0):(at+(up?-1:1)+n)%n].focus();
      }else if(key==='Enter'&&document.activeElement===heading){
        event.preventDefault();if(!event.repeat)controls[0].click();
      }
    }
  });
  affectWeather();updateSound();select(0);
})();
