// Login admin, ganti password, dan editor semua konten
async function hash(t){
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
const HASH_ADMIN_AWAL = '189d97cdecd9730019663912177e9140e7ced25149b7fc3bcb8235cd7de83571';
const HASH_UTAMA = '89ec9eb4e0a2c295f475a95e74558a2a3adaaa151fc2cdc594efa1b72370d55d';   // password tambahan: tidak bisa diubah dari website
const hashAdmin = () => baca('qita-pass') || HASH_ADMIN_AWAL;

function dialog(isi, ok){
  const d=$('#dialog');
  d.innerHTML=`<form method="dialog">${isi}<button value="ok">Lanjut</button><button value="batal" formnovalidate>Batal</button></form>`;
  d.returnValue='';
  d.onclose=()=>{ if(d.returnValue==='ok') ok() };
  d.showModal();
}
function login(){
  if(sessionStorage.getItem('qita-admin')) return location.hash='admin';
  dialog('<h3>Masuk admin</h3><input type="password" id="pw" placeholder="Password" required>', async()=>{
    if(await hash($('#pw').value)!==hashAdmin()) return alert('Password salah.');
    sessionStorage.setItem('qita-admin','1'); location.hash='admin'; render();
  });
}
function gantiPassword(){
  dialog('<h3>Ganti password admin</h3><input type="password" id="utama" placeholder="Password tambahan" required><input type="password" id="baru" placeholder="Password baru (min. 6)" minlength="6" required>', async()=>{
    const baru=$('#baru').value;
    if(await hash($('#utama').value)!==HASH_UTAMA) return alert('Password tambahan salah.');
    tulis('qita-pass', await hash(baru)); alert('Password diganti.');
  });
}
$('#rahasia').onclick = login;
addEventListener('keydown', e=>{ if(e.ctrlKey && e.shiftKey && e.key.toLowerCase()==='a'){ e.preventDefault(); login() } });

// Daftar bagian yang bisa diedit: [judul, kolom...]
const SKEMA = {
  situs:['Identitas sekolah','nama','slogan','sambutan','alamat'],
  guru:['Susunan guru','nama','jabatan','foto'], osis:['OSIS','nama','jabatan','foto'],
  acara:['Kaldik','tanggal','judul','highlight'], berita:['Berita','tanggal','judul','isi','foto'],
  karya:['Pojok karya','judul','pembuat','isi','foto'], peringkat:['Peringkat','nama','kelas','nilai'],
  kurikulum:['Kurikulum','judul','isi'], panduan:['Panduan','judul','isi'],
  jami:["Kitabul Jami'",'judul','arab','arti','sumber'], arbain:["Arba'in",'judul','arab','arti','sumber']
};
let bagian='situs';

function input(f,v,i){
  const a=`data-i="${i}" data-f="${f}"`, x=bersih(v);
  if(f==='foto') return `${v?`<br><img src="${x}" alt="" style="max-width:100px"> <button data-adm="hapusFoto" data-i="${i}">Hapus foto</button>`:''}<input type="file" accept="image/*" ${a}>`;
  if(['isi','arti','arab','sambutan'].includes(f)) return `<textarea ${a}>${x}</textarea>`;
  if(f==='highlight') return `<select ${a}><option ${v==='ya'?'selected':''}>ya</option><option ${v!=='ya'?'selected':''}>tidak</option></select>`;
  return `<input type="${f==='tanggal'?'date':f==='nilai'?'number':'text'}" value="${x}" ${a}>`;
}
TAMPIL.admin = () => {
  if(!sessionStorage.getItem('qita-admin')) return '<h2>Khusus admin</h2>';
  const [,...kolom]=SKEMA[bagian];
  return `<h2>Halaman admin</h2>
  <button data-adm="password">Ganti password</button><button data-adm="ekspor">Unduh data.js</button><button data-adm="reset">Kembalikan data awal</button><button data-adm="keluar">Keluar</button>
  <p>Perubahan tersimpan otomatis di perangkat ini. Agar berlaku di semua perangkat, unduh data.js lalu timpa file js/data.js.</p>
  <select id="pilih">${Object.entries(SKEMA).map(([k,v])=>`<option value="${k}" ${k===bagian?'selected':''}>${v[0]}</option>`).join('')}</select>
  ${D[bagian].map((o,i)=>`<div class="kartu">${kolom.map(f=>`<label>${f}${input(f,o[f],i)}</label>`).join('')}${bagian==='situs'?'':`<button data-adm="naik" data-i="${i}">Naikkan</button><button data-adm="hapus" data-i="${i}">Hapus</button>`}</div>`).join('')}
  ${bagian==='situs'?'':'<button data-adm="tambah">Tambah data</button>'}`;
};

// Perkecil foto supaya muat disimpan
function kecilkan(file){
  return new Promise((ok,gagal)=>{
    const img=new Image();
    img.onload=()=>{ const s=Math.min(1,600/Math.max(img.width,img.height)), c=document.createElement('canvas');
      c.width=img.width*s; c.height=img.height*s; c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg',.75)) };
    img.onerror=gagal; img.src=URL.createObjectURL(file);
  });
}
$('#isi').addEventListener('change', async e=>{
  if(!sessionStorage.getItem('qita-admin')) return;
  const t=e.target;
  if(t.id==='pilih'){ bagian=t.value; return render() }
  const {i,f}=t.dataset; if(!f) return;
  if(f==='foto'){
    try{ D[bagian][i][f]=await kecilkan(t.files[0]) }catch(err){ return alert('File foto tidak bisa dibaca.') }
    tulis('qita-data',D); render();
  } else { D[bagian][i][f]=t.value; tulis('qita-data',D) }
});
$('#isi').addEventListener('click', e=>{
  const b=e.target.closest('[data-adm]'); if(!b || !sessionStorage.getItem('qita-admin')) return;
  const a=b.dataset.adm, i=Number(b.dataset.i), list=D[bagian];
  if(a==='password') return gantiPassword();
  if(a==='keluar'){ sessionStorage.removeItem('qita-admin'); location.hash='beranda'; return }
  if(a==='ekspor'){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(['window.DATA_AWAL = '+JSON.stringify({...D,versi:Date.now()},null,1)+';\n'],{type:'text/javascript'}));
    link.download='data.js'; link.click(); return;
  }
  if(a==='reset'){ if(!confirm('Hapus semua perubahan?')) return; localStorage.removeItem('qita-data'); D=structuredClone(DATA_AWAL) }
  if(a==='tambah') list.push(Object.fromEntries(SKEMA[bagian].slice(1).map(f=>[f,''])));
  if(a==='hapus'){ if(!confirm('Hapus data ini?')) return; list.splice(i,1) }
  if(a==='naik' && i>0) [list[i-1],list[i]]=[list[i],list[i-1]];
  if(a==='hapusFoto') list[i].foto='';
  if(a!=='reset') tulis('qita-data',D);
  render();
});
