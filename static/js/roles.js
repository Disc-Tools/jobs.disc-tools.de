(function(){
  // Reflect team open/closed state on homepage cards + role pages.
  fetch('https://disc-tools.de/api/jobs/roles',{cache:'no-store'})
    .then(function(r){return r.json();})
    .then(function(d){
      var closed={};
      (d.roles||[]).forEach(function(x){if(!x.open)closed[x.role]=true;});
      if(!Object.keys(closed).length)return;
      // Homepage cards
      document.querySelectorAll('article.role').forEach(function(card){
        var h=card.querySelector('h3'); if(!h||!closed[h.textContent.trim()])return;
        card.classList.add('role-closed');
        var meta=card.querySelector('.meta');
        if(meta){var pill=document.createElement('span');pill.className='pill pill-closed';pill.textContent='Closed';meta.appendChild(pill);}
        card.querySelectorAll('.actions a').forEach(function(a){
          if(/apply/i.test(a.textContent)){a.textContent='Closed';a.classList.add('button-disabled');a.removeAttribute('href');a.setAttribute('aria-disabled','true');}
        });
      });
      // Role page
      var sec=document.getElementById('apply-template');
      if(sec&&closed[sec.dataset.role]){
        var banner=document.createElement('div');
        banner.className='role-closed-banner';
        banner.textContent='This role is currently closed — applications are not being accepted right now. Check the other open roles.';
        sec.parentNode.insertBefore(banner,sec);
        var submit=document.getElementById('submit-application');
        if(submit){submit.disabled=true;submit.textContent='Role closed';}
        var note=document.getElementById('copy-note');
        if(note)note.textContent='This role is closed. You can still copy the template for later.';
        document.querySelectorAll('a[href="#apply-template"]').forEach(function(a){
          a.textContent='Closed';a.classList.add('button-disabled');a.removeAttribute('href');a.setAttribute('aria-disabled','true');
        });
      }
    })
    .catch(function(){});
})();
