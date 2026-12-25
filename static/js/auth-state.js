fetch('https://disc-tools.de/api/auth/me',{credentials:'include'}).then(r=>r.json()).then(d=>{
 if(!d.authenticated||!d.user)return;
 const u=d.user,btn=document.getElementById('login-btn');if(!btn)return;
 const av=(typeof u.avatar==='string'&&/^(a_)?[a-f0-9]{32}$/.test(u.avatar))?'https://cdn.discordapp.com/avatars/'+u.id+'/'+u.avatar+'.webp?size=64':'/logo.svg';
 // Wrap the chip so the dropdown can anchor to it
 const wrap=document.createElement('div');wrap.className='user-menu';
 btn.parentNode.insertBefore(wrap,btn);wrap.appendChild(btn);
 btn.removeAttribute('href');btn.setAttribute('role','button');btn.setAttribute('tabindex','0');
 btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');
 btn.classList.add('user-chip');
 btn.innerHTML='<img src="'+av+'" alt=""><span></span><svg class="user-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 btn.querySelector('span').textContent=u.global_name||u.username;
 btn.title='Logged in as @'+u.username;
 const menu=document.createElement('div');menu.className='user-dropdown';menu.setAttribute('role','menu');menu.hidden=true;
 const apps=document.createElement('a');apps.href='https://disc-tools.de/api/jobs/applications/enter';apps.textContent='My applications';apps.setAttribute('role','menuitem');
 const out=document.createElement('button');out.type='button';out.textContent='Log out';out.setAttribute('role','menuitem');
 menu.appendChild(apps);
 const teamLink=document.createElement('a');teamLink.href='https://disc-tools.de/api/jobs/admin/enter';teamLink.textContent='Team: applications';teamLink.setAttribute('role','menuitem');teamLink.hidden=true;menu.appendChild(teamLink);
 fetch('https://disc-tools.de/api/jobs/admin/me',{credentials:'include'}).then(r=>r.json()).then(x=>{if(x.team)teamLink.hidden=false;}).catch(()=>{});
 menu.appendChild(out);wrap.appendChild(menu);
 function setOpen(open){menu.hidden=!open;btn.setAttribute('aria-expanded',String(open));wrap.classList.toggle('open',open);}
 btn.addEventListener('click',e=>{e.preventDefault();setOpen(menu.hidden);});
 btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setOpen(menu.hidden);}});
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
 out.addEventListener('click',()=>{
  out.disabled=true;out.textContent='Logging out…';
  fetch('https://disc-tools.de/api/auth/logout',{method:'POST',credentials:'include'})
   .catch(()=>{})
   .then(()=>{location.href='/logout';});
 });
 document.querySelectorAll('input[name=username],#username').forEach(i=>{if(!i.value){i.value=u.username;i.dispatchEvent(new Event('input',{bubbles:true}))}});
 document.querySelectorAll('input[name=user_id],input[name=userid],#user-id,#userid').forEach(i=>{if(!i.value){i.value=u.id;i.dispatchEvent(new Event('input',{bubbles:true}))}});
}).catch(()=>{});
