// Tampilan halaman publik
const $ = s => document.querySelector(s);
const bersih = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function baca(k){ try{ return JSON.parse(localStorage.getItem(k)) }catch(e){ return null } }
function tulis(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)) }catch(e){ alert('Gagal menyimpan (mungkin foto terlalu banyak).') } }
const simpanan = baca('qita-data');
let D = simpanan && simpanan.versi === DATA_AWAL.versi ? simpanan : structuredClone(DATA_AWAL);

const HALAMAN = {beranda:'Beranda',struktur:'Struktur',kaldik:'Kaldik',berita:'Berita',karya:'Pojok Karya',peringkat:'Peringkat',kurikulum:'Kurikulum',panduan:'Panduan Belajar',hadits:'Hadits',alat:'Alat Belajar'};

const tgl = s => { const [y,m,d] = String(s).split('-').map(Number); return new Date(y,m-1,d) };
const fTgl = s => tgl(s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const selisih = s => Math.round((tgl(s) - new Date().setHours(0,0,0,0)) / 864e5);
const kartu = (judul,isi,foto,ket='') => `<article class="kartu">${foto?`<img src="${bersih(foto)}" alt="${bersih(judul)}">`:''}<h3>${bersih(judul)}</h3>${ket?`<small>${bersih(ket)}</small>`:''}<p class="teks">${bersih(isi)}</p></article>`;
const grid = a => `<div class="grid">${a.join('') || '<p>Belum ada data.</p>'}</div>`;
const berita = n => [...D.berita].sort((a,b)=>b.tanggal.localeCompare(a.tanggal)).slice(0,n).map(b=>kartu(b.judul,b.isi,b.foto,b.tanggal?fTgl(b.tanggal):''));
const urutAcara = () => D.acara.filter(a=>a.tanggal).sort((a,b)=>a.tanggal.localeCompare(b.tanggal));

// Pengingat: acara 7 hari ke depan, plus acara highlight dalam 30 hari
const acaraDekat = () => urutAcara().filter(a=>{ const n=selisih(a.tanggal); return n>=0 && (n<=7 || (a.highlight==='ya' && n<=30)) });
const pengingat = () => acaraDekat().map(a=>`<div class="ingat"><b>${selisih(a.tanggal)===0?'Hari ini':selisih(a.tanggal)+' hari lagi'}:</b> ${bersih(a.judul)} (${fTgl(a.tanggal)})</div>`).join('');

let bulan = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let tabStruktur='guru', tabHadits='jami', kelas='Semua', cari='';
const tab = (nilai,aktif,label,aksi) => `<button class="${nilai===aktif?'aktif':''}" data-aksi="${aksi}" data-nilai="${nilai}">${label}</button>`;

const TAMPIL = {
  beranda(){ const s=D.situs[0]; return `<section class="hero"><h1>${bersih(s.nama)}</h1><p>${bersih(s.slogan)}</p><p>${bersih(s.sambutan)}</p></section>${pengingat()}<h2>Berita terbaru</h2>${grid(berita(3))}` },
  struktur(){ return `<h2>Struktur organisasi</h2>${tab('guru',tabStruktur,'Susunan Guru','struktur')}${tab('osis',tabStruktur,'OSIS','struktur')}<p></p>${grid(D[tabStruktur].map(o=>kartu(o.nama,o.jabatan,o.foto)))}` },
  kaldik(){
    const y=bulan.getFullYear(), m=bulan.getMonth();
    let sel=['Ahd','Sen','Sel','Rab','Kam','Jum','Sab'].map(h=>`<b>${h}</b>`).join('') + '<span></span>'.repeat(bulan.getDay());
    let daftar='';
    for(let d=1; d<=new Date(y,m+1,0).getDate(); d++){
      const k=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const a=D.acara.filter(x=>x.tanggal===k);
      sel+=`<div class="${a.length?'acara':''} ${selisih(k)===0?'hari-ini':''}">${d}</div>`;
      daftar+=a.map(x=>`<p>${fTgl(k)}: <b>${bersih(x.judul)}</b></p>`).join('');
    }
    return `<h2>Kalender pendidikan</h2>${pengingat()}<button data-aksi="bulan" data-nilai="-1">Sebelumnya</button> <b>${bulan.toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</b> <button data-aksi="bulan" data-nilai="1">Berikutnya</button><div class="kalender">${sel}</div>${daftar || '<p>Tidak ada acara bulan ini.</p>'}<button data-aksi="notif">Aktifkan notifikasi</button>`;
  },
  berita(){ return `<h2>Berita</h2>${grid(berita())}` },
  karya(){ return `<h2>Pojok karya</h2>${grid(D.karya.map(k=>kartu(k.judul,k.isi,k.foto,k.pembuat)))}` },
  peringkat(){
    const daftar=D.peringkat.filter(p=>kelas==='Semua'||p.kelas===kelas).sort((a,b)=>b.nilai-a.nilai);
    return `<h2>Peringkat siswa</h2>${['Semua','7','8','9'].map(k=>tab(k,kelas,k,'kelas')).join('')}<div class="tabel"><table><tr><th>Peringkat</th><th>Nama</th><th>Kelas</th><th>Nilai</th></tr>${daftar.map((p,i)=>`<tr><td>${i+1}</td><td>${bersih(p.nama)}</td><td>${bersih(p.kelas)}</td><td>${bersih(p.nilai)}</td></tr>`).join('')}</table></div>`;
  },
  kurikulum(){ return `<h2>Kurikulum siswa</h2>${grid(D.kurikulum.map(k=>kartu(k.judul,k.isi)))}` },
  panduan(){ return `<h2>Anti burn out dan manajemen belajar</h2>${grid(D.panduan.map(k=>kartu(k.judul,k.isi)))}` },
  hadits(){ return `<h2>Bacaan hadits</h2>${tab('jami',tabHadits,"Kitabul Jami'",'hadits')}${tab('arbain',tabHadits,"Arba'in An-Nawawi",'hadits')}<input id="cari" placeholder="Cari hadits..." value="${bersih(cari)}"><div id="hasil">${daftarHadits()}</div>` },
  alat(){ return `<h2>Timer fokus 25 menit</h2><div class="kartu"><div class="jam" id="jam">${fJam()}</div><button data-aksi="timer">Mulai / Jeda</button><button data-aksi="ulang">Ulang</button></div><h2>Tugasku</h2><input id="tugasBaru" placeholder="Tulis tugas lalu tekan Enter">${(baca('qita-tugas')||[]).map((t,i)=>`<div class="kartu">${bersih(t)} <button data-aksi="selesai" data-nilai="${i}">Selesai</button></div>`).join('')}` }
};
const daftarHadits = () => D[tabHadits].filter(h=>(h.judul+h.arti).toLowerCase().includes(cari.toLowerCase())).map(h=>`<article class="kartu"><h3>${bersih(h.judul)}</h3><p class="arab" lang="ar">${bersih(h.arab)}</p><p class="teks">${bersih(h.arti)}</p><small>${bersih(h.sumber)}</small></article>`).join('');

let sisa=1500, jalan=null;
const fJam = () => `${String(Math.floor(sisa/60)).padStart(2,'0')}:${String(sisa%60).padStart(2,'0')}`;

function render(){
  const x=location.hash.slice(1), h=TAMPIL[x] ? x : 'beranda';
  $('#merek').textContent = D.situs[0].nama;
  $('#kaki').textContent = `${D.situs[0].nama} | ${D.situs[0].alamat}`;
  $('#menu').innerHTML = Object.entries(HALAMAN).concat(sessionStorage.getItem('qita-admin')?[['admin','Admin']]:[])
    .map(([k,v])=>`<a href="#${k}" class="${k===h?'aktif':''}">${v}</a>`).join('');
  $('#isi').innerHTML = TAMPIL[h]();
}

const AKSI = {
  struktur:v=>tabStruktur=v,
  hadits:v=>{tabHadits=v;cari=''},
  kelas:v=>kelas=v,
  bulan:v=>bulan=new Date(bulan.getFullYear(),bulan.getMonth()+Number(v),1),
  selesai:v=>{ const t=baca('qita-tugas')||[]; t.splice(v,1); tulis('qita-tugas',t) },
  ulang:()=>{ clearInterval(jalan); jalan=null; sisa=1500 },
  timer:()=>{
    if(jalan){ clearInterval(jalan); jalan=null; return }
    jalan=setInterval(()=>{ sisa--; if($('#jam')) $('#jam').textContent=fJam(); if(sisa<=0){ AKSI.ulang(); alert('Waktunya istirahat 5 menit!'); render() } },1000);
  },
  notif:async()=>{
    if(!('Notification' in window)) return alert('Browser ini belum mendukung notifikasi.');
    if(await Notification.requestPermission()==='granted') kirimNotif();
  }
};
function kirimNotif(){
  try{ if(window.Notification && Notification.permission==='granted') acaraDekat().forEach(a=>new Notification(a.judul,{body:fTgl(a.tanggal)})) }catch(e){}
}

$('#isi').addEventListener('click', e=>{ const b=e.target.closest('[data-aksi]'); if(b){ AKSI[b.dataset.aksi](b.dataset.nilai); render() } });
$('#isi').addEventListener('input', e=>{ if(e.target.id==='cari'){ cari=e.target.value; $('#hasil').innerHTML=daftarHadits() } });
$('#isi').addEventListener('keydown', e=>{ if(e.target.id==='tugasBaru' && e.key==='Enter' && e.target.value.trim()){ tulis('qita-tugas',[...(baca('qita-tugas')||[]),e.target.value.trim()]); render() } });
$('#tombolMenu').onclick = ()=>$('#menu').classList.toggle('buka');
addEventListener('hashchange', ()=>{ $('#menu').classList.remove('buka'); render(); scrollTo(0,0) });
addEventListener('DOMContentLoaded', ()=>{ render(); kirimNotif() });
