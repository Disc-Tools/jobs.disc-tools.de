(function(){
  var sec=document.getElementById('apply-template'); if(!sec) return;
  var role=sec.dataset.role, form=sec.querySelector('.apply-form'),
      out=document.getElementById('template-out'),
      send=document.getElementById('send-template'),
      copy=document.getElementById('copy-template'),
      note=document.getElementById('copy-note');
  var extraLabel=form.querySelector('[name=extra]').closest('label').childNodes[0].textContent.trim();
  function v(n){return form.elements[n].value.trim();}
  function build(){
    var lines=[
      'Hi Disc-Tools team,','',
      "I'd like to apply for the voluntary "+role+" role.",'',
      'Discord username: '+(v('username')||'…'),
      'Discord user ID: '+(v('userid')||'…'),'',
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
    send.href='mailto:jobs@disc-tools.de?subject='+encodeURIComponent('Application: '+role+' (Voluntary) — Disc-Tools'+(v('username')?' — '+v('username'):''))+'&body='+encodeURIComponent(text);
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
  copy.addEventListener('click',function(){
    function done(){note.textContent='Copied! Paste it into a mail to jobs@disc-tools.de.';copy.textContent='Copied ✓';setTimeout(function(){copy.textContent='Copy template';},2000);}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(out.value).then(done,function(){out.select();document.execCommand('copy');done();});
    }else{out.select();document.execCommand('copy');done();}
  });
  build();
})();
