// Node.js standard library only. Jalankan: node --test tests/NovemberRecoveryReconciliationV10.test.js
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const moduleSource=fs.readFileSync(path.join(root,'NovemberRecoveryReconciliationV10.gs'),'utf8');
function makeContext(overrides={}){
  const ctx=vm.createContext({TUNJANGAN_STATUS:{DRAFT:'Draft'},...overrides});
  vm.runInContext(moduleSource,ctx);return ctx;
}
test('self-test sintetis Batch A',()=>{
  const c=makeContext(); const out=c.nrV10SelfTest_();
  assert.equal(out.gagal,0);assert.equal(out.lulus,17);assert.equal(out.dataDiubah,false);
});
test('seluruh entrypoint memblokir pengguna tanpa otorisasi sebelum pembacaan',()=>{
  let reads=0;
  const c=makeContext({pastikanMaintainerPortal3B0_:()=>{throw Error('DENIED')},PropertiesService:{getScriptProperties(){reads++;throw Error('READ');}},getSS_(){reads++;throw Error('READ');}});
  for(const f of ['previewPemulihanNovember2026','validasiPemulihanNovember2026','auditOverlapOktoberNovember2026','diagnostikCutoffNovember2026','ujiNovemberRecoveryV10'])assert.throws(()=>c[f](),/DENIED/);
  assert.equal(reads,0);
});
test('gagal tertutup dan tidak membocorkan detail kesalahan',()=>{
  const log=[];
  const c=makeContext({pastikanMaintainerPortal3B0_:()=>{},Logger:{log:s=>log.push(s)},bacaTutupPeriodeLaporan_:()=>{throw Error('sensitive detail');}});
  const out=c.previewPemulihanNovember2026();assert.equal(out.valid,false);assert.equal(out.siapEksekusi,false);
  assert.equal(out.kode,'PREVIEW_GAGAL_PERIKSA_KONFIGURASI');assert.ok(!log.join('').includes('sensitive detail'));
});
test('baca langsung sheet yang ada; tidak menggunakan helper ensure/cache',()=>{
  let args;
  const c=makeContext();
  const ss={getSheetByName(){return {getLastRow:()=>2,getLastColumn:()=>4,getRange(...a){args=a;return {getValues:()=>[['h'],['v']]}}}}};
  assert.equal(c.nrV10Read_(ss,'Data_Pegawai',4).length,2);assert.deepEqual(args,[1,1,2,4]);
  assert.throws(()=>c.nrV10Read_({getSheetByName:()=>null},'missing',4),/SHEET_TIDAK_LENGKAP/);
  assert.doesNotMatch(moduleSource,/\.(?:setValue|setValues|setProperty|setProperties|deleteProperty|appendRow|insertSheet|setNumberFormat|put|remove)\s*\(/);
});
test('proyeksi mematuhi batas, status, policy, kategori, plafon dan duplikasi',()=>{
  const c=makeContext({
    SHEET_COLUMNS:{DATA_PEGAWAI:{ID:0,NAMA:2,JABATAN:3},REKAP_KINERJA:{TANGGAL_LAPORAN:0,NAMA:1,JABATAN:2,KATEGORI:3,STATUS_REVIEW:8,POIN_FINAL:9,ID_LAPORAN:18,ID_USER:19,WAKTU_REVIEW_ADMIN:20}},
    normalizeId_:x=>String(x||''),kelasPegawaiTunjanganCgtV02_:(id,n,j)=>id&&n&&j&&j!=='PHL'?'TUNJANGAN':'PHL',
    resolveTarifDariMasterV03_:()=>({maxProd:1000,maxTU:500}),parseTanggal:x=>new Date(x),
    isStatusApproved_:x=>x==='Approved',evaluasiKebijakanCutoffImbalan3C4_:r=>({metadata:{},tanpaImbalan:r[4]==='late'}),
    isKategoriProduktivitas_:x=>x==='P',KATEGORI_LAP:{TU:'TU'},isLurah_:j=>j==='Lurah'
  });
  // Date objects and instanceof must share the VM realm.
  const make=(body)=>vm.runInContext(body,c);
  const input=make("({employees:[[],['A','','Example','Staff'],['L','','Example2','Lurah']],reports:[[]],master:{}})");
  const report=(id,who,ms,category,point,status='Approved',flag='')=>{
    const r=Array(21).fill('');r[0]=ms;r[3]=category;r[4]=flag;r[8]=status;r[9]=point;r[18]=id;r[19]=who;r[20]=1800;return r;
  };
  input.reports.push(report('before','A',999,'P',90),report('start','A',1000,'P',120),report('tu','A',1500,'TU',30),report('late','A',1501,'P',50,'Approved','late'),report('pending','A',1502,'P',50,'Pending'),report('lurah','L',1503,'P',50),report('end','A',2000,'TU',99));
  const window=make('({start:new Date(1000),end:new Date(2000)})');
  // Use the context's Date constructor via its own parser.
  make('parseTanggal=function(x){return new Date(x);}');
  const out=c.nrV10Project_(input,window,{},1800);
  assert.equal(out.evidence.length,3);assert.equal(out.late,1);
  assert.equal(out.items[0].poinProd,120);assert.equal(out.items[0].rpTotal,1150);
  assert.equal(out.items[1].rpTotal,100);assert.equal(out.afterSnapshot,0);
  input.reports.push(report('start','A',1600,'P',1));assert.throws(()=>c.nrV10Project_(input,window,{},1800),/DUPLIKAT/);
});
