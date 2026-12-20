(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const home=$('.home'), page=$('.page'), heading=$('#heading'), content=$('#pageContent');
  const choices=Array.from(document.querySelectorAll('.choice'));
  const back=$('#back'), returnButton=$('#return'), sound=$('#sound'), audio=$('#music');
  const viewer=$('#project-view'), stage=$('#project-stage'), projectBack=$('#project-back');
  const workRoute=item=>item.number?'#work/project-'+item.number:'#work/desk';
  const projectRoutes=new Map(profile.projects.filter(item=>item.url).map(item=>[workRoute(item),item]));
  let viewedItem=null;
  // The interactive desk has its own player, including a Music app on the monitor.
  function setViewedItem(item){
    const leavingDesk=viewedItem?.url==='/desk/';
    viewedItem=item;
    const inDesk=item?.url==='/desk/';
    $('footer').hidden=inDesk;
    if(inDesk){audio.pause();ambience.pause();}
    else if(leavingDesk && started && options.music)play();
  }
  const tracks={'After Dark':'after-dark.wav','Lanterns':'lantern.wav','Drift':'drift.wav'};
  const ambience=$('#ambience');
  const optionsKey='after-dark:preferences:1';
  const defaults = () => ({volume:45, music:true, sky:"Rain", time:"Auto", track:"After Dark", rainVolume:20});
  let options=defaults();
  try { Object.assign(options,JSON.parse(localStorage.getItem(optionsKey)||'{}')); } catch {}

  let resumeUrl=profile.resume;
  if(resumeUrl?.startsWith('data:application/pdf;base64,')){
    const bytes=Uint8Array.from(atob(resumeUrl.split(',')[1]),c=>c.charCodeAt(0));
    resumeUrl=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  }
  let screen='home', active=0, started=false, resumeAudio=false, timeout, hideTimer;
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
    if(!url.startsWith('#') && !url.startsWith('mailto:')) {a.target='_blank';a.rel='noopener noreferrer';}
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
    const src='/after-dark/assets/'+tracks[options.track];
    if(audio.getAttribute('src')!==src)audio.src=src;
    rainSound();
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
    if(event.target.closest?.('.recruit'))return;
    if(started||viewedItem?.url==='/desk/'||sound.contains(event.target)||event.target.closest?.('#musicToggle'))return;
    if(event.type==='keydown'&&!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
    play();
  }
  document.addEventListener('click',startOnce,true);
  document.addEventListener('keydown',startOnce,true);
  document.addEventListener('visibilitychange',()=>{
    rainSound();
    if(document.hidden) {resumeAudio=!audio.paused;audio.pause();}
    else if(resumeAudio){resumeAudio=false;play();}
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
  function renderWork(){
    const list=node('div',null,'work-list');
    const detail=node('p',null,'work-detail');
    const groups=new Map();
    for(const item of profile.projects){
      if(!groups.has(item.group)){
        const group=node('section',null,'work-group',list);
        node('h3',item.group,null,group);
        groups.set(item.group,group);
      }
      const group=groups.get(item.group);
      const row=item.scene
        ? button('',()=>wallpaper('work'),'work-item scene-item',group)
        : link('',workRoute(item),'work-item',group);
      if(item.number){
        const number=node('span',String(item.number).padStart(2,'0'),'work-number',row);
        number.setAttribute('aria-hidden','true');
        row.setAttribute('aria-label','Project '+item.number+' · '+item.title);
      }
      node('span',item.title,'work-title',row);
      row.setAttribute('aria-description',item.description);
      const highlight=()=>{
        list.querySelector('.selected')?.classList.remove('selected');
        row.classList.add('selected');
        detail.textContent=item.description;
      };
      row.addEventListener('focus',highlight);
      row.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')highlight();});
      if(!detail.textContent)highlight();
    }
  }
  function openProject(item){
    if(item.number){
      mark('p'+item.number);mark('scout');
      if([2,3,4,5,6].every(n=>progress['p'+n]))mark('scholar');
    }
    setViewedItem(item);
    screen='project';
    document.body.dataset.screen=screen;
    home.hidden=page.hidden=returnButton.hidden=true;
    viewer.hidden=false;
    showSceneTools();
    affectWeather();
    document.title=item.title+" · Timothy's Portfolio";
    $('#project-title').textContent=item.title;
    const frame=document.createElement('iframe');
    frame.id='project-frame';
    frame.title=item.title;
    frame.src=item.url;
    frame.addEventListener('load',()=>{
      const doc=frame.contentDocument;
      if(!doc || !frame.isConnected)return;
      if(doc.location.pathname==='/'||doc.location.pathname==='/index.html'){
        goBack();
        return;
      }
      // Keep internal project navigation, but use one portfolio return control.
      if(item.number){
        const style=doc.createElement('style');
        style.textContent='a.back-button[href="../index.html"],a.back-button[href="../"]{display:none!important}';
        doc.head.append(style);
        doc.addEventListener('keydown',event=>{
          if(event.key!=='Escape'||event.defaultPrevented||doc.querySelector('dialog[open],details[open]'))return;
          if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
          event.preventDefault();
          goBack();
        });
      }
    });
    stage.replaceChildren(frame);
    projectBack.focus({preventScroll:true});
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
  const badges={scout:'Trailblazer',scholar:'Full collection',winter:'First snowfall',night:'Night watch',secret:'Moon garden',roots:'Deep roots'};
  let progress={};
  try{progress=JSON.parse(localStorage.getItem('tonport:discoveries'))||{};}catch{}
  function mark(key){
    if(progress[key])return;
    progress[key]=true;
    try{localStorage.setItem('tonport:discoveries',JSON.stringify(progress));}catch{}
    const journal=$('.journal');
    if(journal)fillJournal(journal);
    if(badges[key])notice('✦ Achievement unlocked · '+badges[key]);
  }
  function timeLight(){
    const hour=new Date().getHours();
    document.body.dataset.light=options.time==='Auto'?
      (hour<6||hour>=20?'Night':hour<8?'Dawn':hour<17?'Day':'Dusk'):options.time;
  }
  setInterval(timeLight,60000);
  const wet=()=>['Rain','Thunderstorm'].includes(options.sky);
  function rainSound(){
    ambience.volume=options.rainVolume/100;
    if(started&&wet()&&options.rainVolume&&!document.hidden&&viewedItem?.url!=='/desk/'){
      if(ambience.paused)ambience.play().catch(()=>{});
    }else ambience.pause();
  }
  function affectWeather(){
    timeLight();
    document.body.dataset.sky=options.sky;
    const animate=screen!=='project'&&!weather.media.matches;
    weather.set(animate&&wet(),animate&&options.sky==='Thunderstorm',animate&&options.sky==='Snow');
    rainSound();
  }
  weather.media.addEventListener('change',affectWeather);
  function renderSkills(){
    const tree=node('div',null,'tree');
    const info=node('div',null,'skill-info');
    const skills=[
      ['JavaScript','I use JavaScript to filter crop data and update comparisons as visitors choose a region.',4],
      ['HTML & CSS','I built a responsive atlas with linked regions, crop profiles and keyboard navigation.',3],
      ['React','I organized the culinary atlas into reusable components and routes.',6],
      ['TypeScript','I model the desktop’s windows, audio controls and computer states with TypeScript.',0],
      ['Canvas','I draw the portfolio’s moving rain and snow on a canvas.',-1],
      ['Firebase','I use Firebase Authentication and Firestore to manage access and crop data.',5],
      ['Three.js','I built the desk scene with React Three Fiber, lighting and interactive 3D objects.',0]
    ];
    const seen=new Set();
    function learn(i){
      seen.add(i);if(seen.size===skills.length)mark('roots');
      const [title,text,id]=skills[i];
      tree.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      info.replaceChildren();node('h3',title,null,info);node('p',text,null,info);
      if(id===-1)button('View the scene',()=>wallpaper('skills'),'tertiary',info);
      else link(id?'View project':'Explore the desk',id?'#work/project-'+id:'#work/desk','tertiary',info);
    }
    skills.forEach(([title],i)=>button(title,()=>learn(i),'skill',tree));learn(0);
  }
  let sceneOrigin='work';
  function wallpaper(origin){
    sceneOrigin=origin;returnButton.textContent=origin==='work'?'Back to My Work':'Back to '+(origin==='settings'?'Settings':'Skill Tree');
    openScreen('scene');mark('night');
  }
  function renderSettings(){
    const group=node('div',null,'options');
    function pick(label,key,values){
      const row=node('label',null,'setting',group);
      node('span',label,null,row);
      const field=node('select',null,null,row);field.setAttribute('aria-label',label);
      for(const value of values)node('option',value,null,field);
      field.value=options[key];
      field.onchange=()=>{
        options[key]=field.value;
        if(key==='track'){options.music=true;play();}
        if(key==='sky'&&field.value==='Snow')mark('winter');
        affectWeather();save();updateSound();
      };
    }
    function slider(label,key,id){
      const row=node('label',null,'setting',group);
      node('span',label,null,row);
      const holder=node('div',null,'volume',row);
      const range=node('input',null,null,holder);
      Object.assign(range,{type:'range',id,min:0,max:100,step:5,value:options[key]});
      range.setAttribute('aria-label',label);
      const value=node('output',range.value+'%',null,holder);value.htmlFor.value=id;
      range.oninput=()=>{
        options[key]=Number(range.value);value.textContent=range.value+'%';
        if(id==='volume'){options.music=options.volume>0;play();}else {started=true;rainSound();}
        save();
      };
    }
    pick('Weather','sky',['Rain','Thunderstorm','Fog','Snow','Clear']);
    pick('Time of day','time',['Auto','Dawn','Day','Dusk','Night']);
    pick('Soundtrack','track',Object.keys(tracks));
    const toggle=button('',toggleMusic,'setting',group);toggle.id='musicToggle';
    node('span','Music',null,toggle);node('span','',null,toggle);
    slider('Music volume','volume','volume');slider('Rain volume','rainVolume','rain-volume');
    const actions=node('div',null,'actions');
    button('Live wallpaper',()=>wallpaper('settings'),'action',actions);
    button('Restore defaults',()=>{options=defaults();save();openScreen('settings');affectWeather();play();notice('Defaults restored.');},'tertiary',actions);
    const log=node('details',null,'journal');
    fillJournal(log);
    affectWeather();updateSound();
  }
  function fillJournal(log){
    log.replaceChildren();
    node('summary','Discoveries · '+Object.keys(badges).filter(k=>progress[k]).length+' / 6',null,log);
    for(const [key,name] of Object.entries(badges))node('div',progress[key]?'✦ '+name:'◇  ???',null,log);
    node('small','Try tapping the title three times.',null,log);
  }
  let taps=0,lastTap=0,secret='';
  function bloom(){document.body.classList.toggle('moon');mark('secret');}
  $('h1').onclick=()=>{const now=Date.now();taps=now-lastTap<700?taps+1:1;lastTap=now;if(taps===3){taps=0;bloom();}};
  function showSceneTools(){
    document.body.classList.remove('quiet');
    clearTimeout(hideTimer);
    if(screen==='scene')hideTimer=setTimeout(()=>document.body.classList.add('quiet'),3100);
  }
  function openScreen(next,keyboard=false){
    const fromScene=screen==='scene',previous=viewedItem;
    screen=next;
    if(previous){
      viewer.hidden=true;
      stage.replaceChildren();
      setViewedItem(null);
      affectWeather();
    }
    if(screen==='work' && location.hash!=='#work')history.replaceState(null,'','#work');
    if(screen!=='work' && screen!=='scene' && location.hash==='#work'){
      history.replaceState(null,'',location.pathname+location.search);
    }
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
    const render={work:renderWork,skills:renderSkills,about:renderAbout,resume:renderResume,contact:renderContact,settings:renderSettings};
    render[screen]();page.scrollTop=0;
    if(previous && screen==='work')content.querySelector('a[href="'+workRoute(previous)+'"]').focus();
    else if(fromScene && screen==='work')content.querySelector('.scene-item').focus();
    else heading.focus({preventScroll:true});
  }
  function goBack(){
    if(screen==='home')return;
    openScreen(screen==='scene'?sceneOrigin:screen==='project'?'work':'home',true);
  }
  projectBack.addEventListener('click',goBack);
  returnButton.addEventListener('click',goBack);back.addEventListener('click',goBack);
  document.addEventListener('pointermove',()=>{if(screen==='scene')showSceneTools();});
  document.addEventListener('pointerdown',()=>{if(screen==='scene')showSceneTools();});
  document.addEventListener('visibilitychange',timeLight);
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key;
    if(event.target.matches('select,input,summary')&&key!=='Escape')return;
    if(screen==='scene'&&key==='Tab')showSceneTools();
    if(event.target.closest?.('.recruit'))return;
    if(screen==='home'&&key.length===1){
      secret=(secret+key.toLowerCase()).slice(-4);if(secret==='star'){document.body.classList.toggle('stars');notice('✦ Starlight');}
    }
    if(key==='Escape'){event.preventDefault();goBack();return;}
    if(screen==='work' && (key==='ArrowRight'||key==='ArrowLeft')){
      const rows=Array.from(content.querySelectorAll('.work-item'));
      const split=content.querySelector('.work-group').querySelectorAll('.work-item').length;
      const at=rows.indexOf(content.querySelector('.selected'));
      const offset=key==='ArrowRight'?1:-1;
      const stacked=!rows[split]||rows[split].offsetLeft===rows[0].offsetLeft;
      const next=stacked?at+offset:(at<split?Math.min(at+split,rows.length-1):at-split);
      event.preventDefault();
      rows[(next+rows.length)%rows.length].focus();
      return;
    }
    if(key.toLowerCase()==='m'&&!event.repeat&&viewedItem?.url!=='/desk/'){event.preventDefault();toggleMusic();return;}
    if(screen==='project')return;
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
      const controls=Array.from(page.querySelectorAll('button,a,input,select,summary'));
      if(up||down){
        event.preventDefault();
        const focused=screen==='work' && document.activeElement?.classList.contains('work-item')
          ? content.querySelector('.selected') : document.activeElement;
        const at=controls.indexOf(focused),n=controls.length;
        controls[at<0?(up?n-1:0):(at+(up?-1:1)+n)%n].focus();
      }else if(key==='Enter'&&(document.activeElement===heading||
        (screen==='work'&&document.activeElement?.classList.contains('work-item')))){
        event.preventDefault();
        if(!event.repeat)(content.querySelector('.work-item.selected')||controls[0]).click();
      }
    }
  });
  function followRoute(){
    const item=projectRoutes.get(location.hash);
    if(item)openProject(item);
    else if(location.hash==='#work'||location.hash.startsWith('#work/'))openScreen('work');
    else if(screen==='work'||screen==='scene'||screen==='project')openScreen('home');
  }
  affectWeather();updateSound();select(0);
  window.addEventListener('hashchange',followRoute);
  followRoute();
})();
