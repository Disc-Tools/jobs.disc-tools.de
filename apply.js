(function(){
  var sec=document.getElementById('apply-template'); if(!sec) return;
  var role=sec.dataset.role, form=sec.querySelector('.apply-form'),
      out=document.getElementById('template-out'),
      submit=document.getElementById('submit-application'),
      copy=document.getElementById('copy-template'),
      note=document.getElementById('copy-note');
  var extraLabel=form.querySelector('[name=extra]').closest('label').childNodes[0].textContent.trim();
  function v(n){return form.elements[n].value.trim();}
  function build(){
    var lines=[
      'Hi Disc-Tools team,','',
      "I'd like to apply for the voluntary "+role+" role.",'',
      'Discord username: '+(v('username')||'…'),
      'Discord user ID: '+(v('userid')||'…'),
      'Age: '+(v('age')||'…'),'',
      'About me / why I want to join:',
      v('about')||'…','',
      extraLabel+':',
      v('extra')||'…','',
      'Time I can give per week: '+(v('time')||'…'),'',
      'I understand this is a voluntary, unpaid role.','',
      'Thanks for reading!'
    ];
    var text=lines.join('\n');
    out.value=text;
  }
  form.addEventListener('input',build);
  form.addEventListener('submit',function(e){e.preventDefault();});
  sec.querySelectorAll('[data-starter]').forEach(function(chip){
    chip.addEventListener('click',function(){
      var about=form.elements.about, t=chip.dataset.starter;
      about.value=about.value.trim()?about.value.replace(/\s+$/,'')+' '+t:t;
      about.focus(); build();
    });
  });
  function saveCopy(via){
    try{
      var key='dt-jobs-applications', list=[];
      try{list=JSON.parse(localStorage.getItem(key)||'[]');}catch(e){}
      if(!Array.isArray(list))list=[];
      var entry={role:role,username:v('username'),userid:v('userid'),age:v('age'),text:out.value,via:via,date:new Date().toISOString()};
      list=list.filter(function(a){return !(a.role===entry.role&&a.text===entry.text);});
      list.unshift(entry);
      localStorage.setItem(key,JSON.stringify(list.slice(0,20)));
    }catch(e){}
  }

  if(submit)submit.addEventListener('click',function(){
    build();
    var ageNum=Number(v('age'));
    if(!Number.isInteger(ageNum)||ageNum<14||ageNum>99){note.textContent='Please enter your age (14-99).';form.elements.age.focus();return;}
    if(v('about').length<10){note.textContent='Write a bit about yourself first, then submit.';form.elements.about.focus();return;}
    submit.disabled=true;submit.textContent='Submitting…';
    fetch('https://disc-tools.de/api/jobs/applications',{method:'POST',credentials:'include',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({role:role,about:v('about'),extra:v('extra'),extra_label:extraLabel,time_per_week:v('time'),age:ageNum,text:out.value})})
    .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{status:r.status,d:d};});})
    .then(function(x){
      if(x.status===201){saveCopy('submitted');submit.textContent='Submitted ✓';
        note.innerHTML='Application submitted! Track status and interview date under <a href="/applications/" style="color:var(--accent);font-weight:600">My applications</a>.';}
      else if(x.status===401){submit.disabled=false;submit.textContent='Submit application';
        note.innerHTML='Log in first, then submit: <a href="https://disc-tools.de/api/auth/login?redirect='+encodeURIComponent(location.href)+'" style="color:var(--accent);font-weight:600">Log in with Discord</a>';}
      else{submit.disabled=false;submit.textContent='Submit application';
        note.textContent=(x.d&&x.d.error)||'Submitting failed. Please try again.';}
    })
    .catch(function(){submit.disabled=false;submit.textContent='Submit application';
      note.textContent='Network error. Please try again.';});
  });
  copy.addEventListener('click',function(){
    saveCopy('copy');
    function done(){note.textContent='Copied!';copy.textContent='Copied ✓';setTimeout(function(){copy.textContent='Copy template';},2000);}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(out.value).then(done,function(){out.select();document.execCommand('copy');done();});
    }else{out.select();document.execCommand('copy');done();}
  });
  build();
})();
