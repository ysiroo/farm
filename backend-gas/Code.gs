/***** AgriGrow API - Google Apps Script *****
 Cara pakai:
 1. Buat Google Spreadsheet baru, buka Extensions > Apps Script, paste kode ini.
 2. Jalankan fungsi setup() sekali, izinkan akses.
 3. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 4. Copy URL /exec, tempel ke config.js (GAS_API_URL).
************************************************/
const SHEETS = {
  harga_pasar: ['id','komoditi','harga','satuan','sumber','lokasi','tanggal_update'],
  lahan: ['id','komoditi','tanggal_tanam','luas_ha','lokasi','catatan','dibuat'],
  artikel_tersimpan: ['id','judul','kategori','disimpan'],
  chat: ['id','pengirim','pesan','waktu'],
  pengaturan: ['kunci','nilai'],
  log: ['waktu','aksi','detail']
};
function ss_(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name){
  let sh = ss_().getSheetByName(name);
  if(!sh){ sh = ss_().insertSheet(name); sh.appendRow(SHEETS[name]); sh.setFrozenRows(1); }
  return sh;
}
function setup(){
  Object.keys(SHEETS).forEach(sheet_);
  const h = sheet_('harga_pasar');
  if(h.getLastRow() < 2){
    const now = new Date();
    [['Cabai Merah',89700],['Beras Medium',16250],['Beras Bawah',14950],['Bawang Merah',41200],
     ['Bawang Putih',36900],['Telur Ayam',29500],['Gabah Kering Panen (GKP)',6500],
     ['Jagung Pipil Kering',5800],['Kopi Robusta',65000],['Kakao Biji Kering',85000]
    ].forEach(r=>h.appendRow([Utilities.getUuid(), r[0], r[1], 'kg', 'Acuan PIHPS Bank Indonesia', 'Nasional', now]));
  }
  return 'Setup selesai: ' + Object.keys(SHEETS).join(', ');
}
function rows_(name){
  const sh = sheet_(name), v = sh.getDataRange().getValues();
  if(v.length < 2) return [];
  const head = v[0];
  return v.slice(1).filter(r=>r.join('')!=='').map(r=>{
    const o={}; head.forEach((k,i)=>o[k]=r[i]); return o;
  });
}
function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function doGet(e){
  try{
    const action = (e.parameter.action||'ping');
    if(action==='ping') return json_({ok:true, app:'AgriGrow API', waktu:new Date()});
    if(action==='harga') return json_({ok:true, data: rows_('harga_pasar')});
    if(action==='lahan') return json_({ok:true, data: rows_('lahan')});
    if(action==='artikel') return json_({ok:true, data: rows_('artikel_tersimpan')});
    if(action==='semua') return json_({ok:true, data:{
      harga_pasar: rows_('harga_pasar'), lahan: rows_('lahan'),
      artikel_tersimpan: rows_('artikel_tersimpan')}});
    return json_({ok:false, error:'action tidak dikenal: '+action});
  }catch(err){ return json_({ok:false, error:String(err)}); }
}
function doPost(e){
  // Frontend mengirim Content-Type text/plain agar tidak kena CORS preflight.
  try{
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action, d = body.data || {};
    const now = new Date();
    if(action==='update_harga'){
      if(!d.komoditi || !(Number(d.harga)>0)) throw 'komoditi dan harga > 0 wajib diisi';
      sheet_('harga_pasar').appendRow([Utilities.getUuid(), d.komoditi, Number(d.harga),
        d.satuan||'kg', d.sumber||'Harga lokal', d.lokasi||'', now]);
    } else if(action==='tambah_lahan'){
      if(!d.komoditi || !d.tanggal_tanam || !(Number(d.luas_ha)>0)) throw 'data lahan belum lengkap';
      sheet_('lahan').appendRow([Utilities.getUuid(), d.komoditi, d.tanggal_tanam,
        Number(d.luas_ha), d.lokasi||'', d.catatan||'', now]);
    } else if(action==='simpan_artikel'){
      sheet_('artikel_tersimpan').appendRow([Utilities.getUuid(), d.judul||'', d.kategori||'', now]);
    } else if(action==='chat'){
      sheet_('chat').appendRow([Utilities.getUuid(), d.pengirim||'petani', d.pesan||'', now]);
    } else if(action==='hapus'){
      const sh = sheet_(d.tabel); const v = sh.getDataRange().getValues();
      for(let i=v.length-1;i>=1;i--){ if(String(v[i][0])===String(d.id)){ sh.deleteRow(i+1); break; } }
    } else throw 'action tidak dikenal: '+action;
    sheet_('log').appendRow([now, action, JSON.stringify(d).slice(0,500)]);
    return json_({ok:true, action:action, waktu:now});
  }catch(err){ return json_({ok:false, error:String(err)}); }
}