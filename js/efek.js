// Efek pengikut kursor + terminal mini

// 1. Pengikut kursor (mouse maupun sentuhan jari)
const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!kurangiGerak){
  const titik=document.createElement('div'), cincin=document.createElement('div');
  titik.className='titik'; cincin.className='cincin'; document.body.append(titik,cincin);
  let x=0, y=0, cx=0, cy=0, terakhir=0;
  const simbol=['{ }','</>',';','01','( )','=>'];
  addEventListener('pointermove', e=>{
    x=e.clientX; y=e.clientY; titik.style.opacity=cincin.style.opacity=1;
    cincin.classList.toggle('besar', !!e.target.closest('a,button,input,select,textarea'));
    if(Date.now()-terakhir>90){            // jejak simbol kode
      terakhir=Date.now();
      const s=document.createElement('span');
      s.className='kode'; s.textContent=simbol[Math.floor(Math.random()*simbol.length)];
      s.style.left=x+12+'px'; s.style.top=y+12+'px';
      document.body.append(s); setTimeout(()=>s.remove(),800);
    }
  });
  (function gerak(){
    cx+=(x-cx)*.15; cy+=(y-cy)*.15;        // angka .15 = kecepatan mengikuti
    titik.style.transform=`translate(${x}px,${y}px)`;
    cincin.style.transform=`translate(${cx}px,${cy}px)`;
    requestAnimationFrame(gerak);
  })();
}

// 2. Terminal mini: tombol >_ atau Ctrl+K
document.body.insertAdjacentHTML('beforeend', `<button id="bukaTerminal" aria-label="Buka terminal">&gt;_</button>
<dialog id="terminal"><div id="keluaran">QITA Terminal. Ketik "help" lalu Enter.</div>
<input id="perintah" autocomplete="off" autocapitalize="off" placeholder="$ ketik perintah"><form method="dialog"><button>Tutup</button></form></dialog>`);
const bukaTerminal = ()=>{ const t=$('#terminal'); if(!t.open){ t.showModal(); $('#perintah').focus() } };
$('#bukaTerminal').onclick = bukaTerminal;
addEventListener('keydown', e=>{ if(e.ctrlKey && e.key.toLowerCase()==='k'){ e.preventDefault(); bukaTerminal() } });
$('#perintah').addEventListener('keydown', e=>{
  if(e.key!=='Enter') return;
  const p=e.target.value.trim().toLowerCase(), out=$('#keluaran'); e.target.value='';
  if(p==='clear') return out.textContent='';
  if(HALAMAN[p]){ $('#terminal').close(); location.hash=p; return }
  const jawab = p==='help' ? 'Perintah: '+Object.keys(HALAMAN).join(', ')+', tanggal, clear'
    : p==='tanggal' ? new Date().toLocaleDateString('id-ID',{dateStyle:'full'})
    : 'Perintah tidak dikenal: '+p;
  out.textContent += '\n$ '+p+'\n'+jawab;
});
