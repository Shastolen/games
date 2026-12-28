/* Ruinguard by Shaurya */
function bar(p,t){document.getElementById('lf').style.width=p+'%';document.getElementById('lt').textContent=(t||'Loading')+' '+p+'%'}
function fail(m){var e=document.getElementById('lt');if(e)e.textContent='Could not load: '+m+'. Close the tab and reopen in Safari.'}
addEventListener('error',function(e){if(e.message&&document.getElementById('go').disabled)fail(e.message)});bar(2,'Starting')
