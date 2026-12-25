(function(){
  if(location.search.indexOf('t=')>-1)history.replaceState(null,'',location.pathname);
  var listEl=document.getElementById('applications-list');
  var emptyEl=document.getElementById('applications-empty');
  if(!listEl||!emptyEl)return;
  var LABELS={pending:'Pending',review:'In review',interview:'Interview',accepted:'Accepted',rejected:'Rejected'};
  function fmt(d){var x=d?new Date(d):null;return x&&!isNaN(x)?x.toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function render(list){
    listEl.innerHTML='';emptyEl.hidden=list.length>0;
    list.forEach(function(a){
      var item=el('article','application-item');
      var head=el('div','application-head');
      head.appendChild(el('h3',null,(a.role||'Application')+' role'));
      var pill=el('span','status-pill status-'+a.status,LABELS[a.status]||a.status);
      head.appendChild(pill);item.appendChild(head);
      item.appendChild(el('p','application-meta','Submitted '+fmt(a.created_at)+(a.age?' · Age '+a.age:'')));
      if(a.interview_at){
        var iv=el('p','interview-date','Interview: '+fmt(a.interview_at));
        item.appendChild(iv);
      }
      if(a.team_note)item.appendChild(el('p','team-note','Team note: '+a.team_note));
      var details=document.createElement('details');
      details.appendChild(el('summary',null,'View application text'));
      details.appendChild(el('pre',null,a.text||a.about||''));
      item.appendChild(details);listEl.appendChild(item);
    });
  }
  listEl.appendChild(el('p','application-meta','Loading…'));
  fetch('https://disc-tools.de/api/jobs/applications/mine',{credentials:'include'})
   .then(function(r){if(r.status===401)throw new Error('login');return r.json();})
   .then(function(d){render(d.applications||[]);})
   .catch(function(e){
     listEl.innerHTML='';emptyEl.hidden=false;
     if(e.message==='login'){
       emptyEl.innerHTML='';
       var p=el('p',null,'Log in to see your applications and their status.');
       p.style.color='var(--muted)';
       var a=el('a','button button-primary','Log in with Discord');
       a.href='https://disc-tools.de/api/auth/login?redirect='+encodeURIComponent(location.href);
       emptyEl.appendChild(p);emptyEl.appendChild(a);
     }
   });
})();
