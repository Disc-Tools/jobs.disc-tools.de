(function(){
  if(location.search.indexOf('t=')>-1)history.replaceState(null,'',location.pathname);
  var listEl=document.getElementById('admin-list');
  var filter=document.getElementById('status-filter');
  if(!listEl&&!document.getElementById('admin-roles-list'))return;
  var LABELS={pending:'Pending',review:'In review',interview:'Interview',accepted:'Accepted',rejected:'Rejected'};
  function fmt(d){var x=d?new Date(d):null;return x&&!isNaN(x)?x.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'';}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function localInputValue(d){
    if(!d)return'';var x=new Date(d);if(isNaN(x))return'';
    function p(n){return String(n).padStart(2,'0');}
    return x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())+'T'+p(x.getHours())+':'+p(x.getMinutes());
  }
  function render(list){
    listEl.innerHTML='';
    if(!list.length){listEl.appendChild(el('p','application-meta','No applications with this status yet.'));return;}
    var table=el('div','admin-table');
    var head=el('div','admin-row admin-row-head');
    ['Applicant','Role','Submitted','Status','Interview date','Note to applicant',''].forEach(function(t){
      head.appendChild(el('span',null,t));
    });
    table.appendChild(head);
    list.forEach(function(a){
      var row=el('div','admin-row');
      var who=el('div','admin-who');
      who.appendChild(el('b',null,'@'+a.username));
      who.appendChild(el('small',null,a.user_id+(a.age?' · age '+a.age:'')));
      row.appendChild(who);
      row.appendChild(el('span',null,a.role));
      row.appendChild(el('span','admin-dim',fmt(a.created_at)));
      var select=document.createElement('select');
      select.className='admin-status status-'+a.status;
      select.setAttribute('aria-label','Status');
      Object.keys(LABELS).forEach(function(k){
        var o=document.createElement('option');o.value=k;o.textContent=LABELS[k];o.selected=a.status===k;select.appendChild(o);
      });
      select.addEventListener('change',function(){select.className='admin-status status-'+select.value;});
      row.appendChild(select);
      var date=document.createElement('input');
      date.type='datetime-local';date.value=localInputValue(a.interview_at);
      date.setAttribute('aria-label','Interview date');
      row.appendChild(date);
      var note=document.createElement('input');
      note.type='text';note.value=a.team_note||'';note.placeholder='Optional note';
      note.setAttribute('aria-label','Note to applicant');
      row.appendChild(note);
      var save=el('button','admin-save','Save');save.type='button';
      row.appendChild(save);
      var details=document.createElement('details');
      details.className='admin-details';
      details.appendChild(el('summary',null,'Application'+(a.age?' · age '+a.age:'')+(a.time_per_week?' · '+a.time_per_week+' / week':'')));
      details.appendChild(el('pre',null,a.text||a.about||''));
      table.appendChild(row);table.appendChild(details);
      save.addEventListener('click',function(){
        save.disabled=true;save.textContent='Saving…';
        fetch('https://disc-tools.de/api/jobs/admin/applications/'+encodeURIComponent(a.id),{
          method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({status:select.value,
            interview_at:date.value?new Date(date.value).toISOString():null,
            team_note:note.value})})
        .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{status:r.status,d:d};});})
        .then(function(x){
          save.disabled=false;
          if(x.status===200){save.textContent='Saved ✓';setTimeout(function(){save.textContent='Save';},2000);}
          else{save.textContent='Save';alert((x.d&&x.d.error)||'Save failed.');}
        })
        .catch(function(){save.disabled=false;save.textContent='Save';alert('Network error.');});
      });
    });
    listEl.appendChild(table);
  }
  function load(){
    if(!listEl)return;
    var q=filter&&filter.value?'?status='+encodeURIComponent(filter.value):'';
    fetch('https://disc-tools.de/api/jobs/admin/applications'+q,{credentials:'include'})
     .then(function(r){
       if(r.status===401)throw new Error('login');
       if(r.status===403)throw new Error('team');
       return r.json();
     })
     .then(function(d){render(d.applications||[]);})
     .catch(function(e){
       listEl.innerHTML='';
       if(e.message==='login'){
         var a=el('a','button button-primary','Log in with Discord');
         a.href='https://disc-tools.de/api/auth/login?redirect='+encodeURIComponent(location.href);
         listEl.appendChild(el('p','application-meta','Log in first.'));listEl.appendChild(a);
       }else if(e.message==='team'){
         listEl.appendChild(el('p','application-meta','Team only — your account does not have a team role.'));
       }else{
         listEl.appendChild(el('p','application-meta','Could not load applications.'));
       }
     });
  }

  // Role open/closed toggles
  var rolesEl=document.getElementById('admin-roles-list');
  function renderRoles(roles){
    if(!rolesEl)return;
    rolesEl.innerHTML='';
    roles.forEach(function(r){
      var row=el('div','admin-role-row');
      row.appendChild(el('b',null,r.role));
      var right=el('span','switch');
      var state=el('span','role-state '+(r.open?'open':'closed'),r.open?'Open':'Closed');
      var input=document.createElement('input');
      input.type='checkbox';input.checked=!!r.open;
      input.setAttribute('aria-label',r.role+' open');
      var track=el('span','track');
      var wrap=document.createElement('label');
      wrap.className='switch-track';
      wrap.appendChild(input);wrap.appendChild(track);
      right.appendChild(state);right.appendChild(wrap);
      row.appendChild(right);
      rolesEl.appendChild(row);
      input.addEventListener('change',function(){
        var want=input.checked;
        input.disabled=true;state.textContent='Saving…';
        fetch('https://disc-tools.de/api/jobs/admin/roles/'+encodeURIComponent(r.role),{
          method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({open:want})})
        .then(function(res){return res.json().catch(function(){return{};}).then(function(d){return{status:res.status,d:d};});})
        .then(function(x){
          input.disabled=false;
          if(x.status===200&&x.d.roles){renderRoles(x.d.roles);}
          else{input.checked=!want;state.textContent=!want?'Open':'Closed';state.className='role-state '+(!want?'open':'closed');alert((x.d&&x.d.error)||'Save failed.');}
        })
        .catch(function(){input.disabled=false;input.checked=!want;state.textContent=!want?'Open':'Closed';alert('Network error.');});
      });
    });
  }
  function loadRoles(){
    if(!rolesEl)return;
    fetch('https://disc-tools.de/api/jobs/roles',{cache:'no-store'})
      .then(function(r){return r.json();})
      .then(function(d){renderRoles(d.roles||[]);})
      .catch(function(){rolesEl.innerHTML='';rolesEl.appendChild(el('p','application-meta','Could not load roles.'));});
  }
  if(filter)filter.addEventListener('change',load);
  load();loadRoles();
})();
