// Node.js standard library only. Jalankan: node --test tests/NovemberRecoveryReconciliationV10.test.js
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const moduleSource=fs.readFileSync(path.join(root,'NovemberRecoveryReconciliationV10.gs'),'utf8');
function makeContext(overrides={}){
  const ctx=vm.createContext({TUNJANGAN_STATUS:{DRAFT:'Draft'},sha256Hex:s=>crypto.createHash('sha256').update(s,'utf8').digest('hex'),...overrides});
  vm.runInContext(moduleSource,ctx);return ctx;
}
test('self-test sintetis Batch A',()=>{
  const c=makeContext(); const out=c.nrV10SelfTest_();
  assert.equal(out.gagal,0);assert.equal(out.lulus,24);assert.equal(out.dataDiubah,false);
});
test('seluruh entrypoint memblokir pengguna tanpa otorisasi sebelum pembacaan',()=>{
  let reads=0;
  const c=makeContext({pastikanMaintainerPortal3B0_:()=>{throw Error('DENIED')},PropertiesService:{getScriptProperties(){reads++;throw Error('READ');}},getSS_(){reads++;throw Error('READ');}});
  for(const f of ['previewPemulihanNovember2026','validasiPemulihanNovember2026','auditOverlapOktoberNovember2026','diagnostikCutoffNovember2026','ujiNovemberRecoveryV10'])assert.throws(()=>c[f](),/DENIED/);
  assert.equal(reads,0);
});
test('gagal tertutup dan tidak membocorkan detail kesalahan',()=>{
  const log=[];
  const c=makeContext({pastikanMaintainerPortal3B0_:()=>{},Logger:{log:s=>log.push(s)},PropertiesService:{getScriptProperties(){throw Error('sensitive detail');}}});
  const out=c.diagnostikCutoffNovember2026();assert.equal(out.valid,false);assert.equal(out.siapEksekusi,false);
  assert.equal(out.kode,'PREVIEW_GAGAL_PERIKSA_KONFIGURASI');assert.ok(!log.join('').includes('sensitive detail'));
});
test('baca langsung sheet yang ada; tidak menggunakan helper ensure/cache',()=>{
  let args;
  const c=makeContext();
  const ss={getSheetByName(){return {getLastRow:()=>2,getLastColumn:()=>4,getRange(...a){args=a;return {getValues:()=>[['id_user','username','nama','jabatan'],['v','','Example','Staff']]}}}}};
  assert.equal(c.nrV10Read_(ss,'Data_Pegawai',4).length,2);assert.deepEqual(args,[1,1,2,4]);
  assert.throws(()=>c.nrV10Read_({getSheetByName:()=>null},'missing',4),/SHEET_TIDAK_LENGKAP/);
  assert.doesNotMatch(moduleSource,/\.(?:setValue|setValues|setProperty|setProperties|deleteProperty|appendRow|insertSheet|setNumberFormat|put|remove)\s*\(/);
});
test('proyeksi mematuhi batas, status, policy, kategori, plafon dan duplikasi',()=>{
  const c=makeContext({
    SHEET_COLUMNS:{DATA_PEGAWAI:{ID:0,NAMA:2,JABATAN:3},REKAP_KINERJA:{TANGGAL_LAPORAN:0,NAMA:1,JABATAN:2,KATEGORI:3,STATUS_REVIEW:8,POIN_FINAL:9,ID_LAPORAN:18,ID_USER:19,WAKTU_REVIEW_ADMIN:20,REVISI_KE:22,TERAKHIR_DIREVISI_PADA:23}},
    normalizeId_:x=>String(x||''),kelasPegawaiTunjanganCgtV02_:(id,n,j)=>id&&n&&j&&j!=='PHL'?'TUNJANGAN':'PHL',
    resolveTarifDariMasterV03_:()=>({maxProd:1000,maxTU:500}),parseTanggal:x=>new Date(x),
    isStatusApproved_:x=>x==='Approved',evaluasiKebijakanCutoffImbalan3C4_:r=>({metadata:{},tanpaImbalan:r[4]==='late'}),
    isKategoriProduktivitas_:x=>x==='P',KATEGORI_LAP:{TU:'TU'},isLurah_:j=>j==='Lurah'
  });
  // Date objects and instanceof must share the VM realm.
  const make=(body)=>vm.runInContext(body,c);
  const input=make("({employees:[[],['A','','Example','Staff'],['L','','Example2','Lurah']],reports:[[]],master:{}})");
  const epoch=Date.parse('2026-11-01T00:00:00Z');
  const report=(id,who,ms,category,point,status='Approved',flag='')=>{
    const r=Array(24).fill('');r[0]=epoch+ms;r[3]=category;r[4]=flag;r[8]=status;r[9]=point;r[18]=id;r[19]=who;r[20]=epoch+1800;return r;
  };
  input.reports.push(report('before','A',999,'P',90),report('start','A',1000,'P',120),report('tu','A',1500,'TU',30),report('late','A',1501,'P',50,'Approved','late'),report('pending','A',1502,'P',50,'Pending'),report('lurah','L',1503,'P',50),report('end','A',2000,'TU',99));
  const window=make('({start:new Date('+ (epoch+1000) +'),end:new Date('+ (epoch+2000) +')})');
  // Use the context's Date constructor via its own parser.
  make('parseTanggal=function(x){return new Date(x);}');
  const out=c.nrV10Project_(input,window,{},epoch+1800);
  assert.equal(out.evidence.length,3);assert.equal(out.late,1);
  assert.equal(out.items[0].poinProd,120);assert.equal(out.items[0].rpTotal,1150);
  assert.equal(out.items[1].rpTotal,100);assert.equal(out.afterSnapshot,0);
  // Late fallback must not create an employee; duplicate in a pending row is still a blocker.
  const late=report('late-unknown','X',1550,'P',1,'Approved','late');late[1]='Example X';late[2]='Staff';input.reports.push(late);
  assert.equal(c.nrV10Project_(input,window,{},epoch+1800).items.length,2);
  const revised=report('revision','A',1560,'P',2);revised[22]=1;revised[23]=epoch+1900;input.reports.push(revised);
  assert.equal(c.nrV10Project_(input,window,{},epoch+1800).afterSnapshot,1);input.reports.pop();
  input.reports.push(report('start','A',1600,'P',1,'Pending'));assert.throws(()=>c.nrV10Project_(input,window,{},epoch+1800),/DUPLIKAT/);
});

test('strict date and numeric validation; no rollover or boolean coercion',()=>{
  const c=makeContext();
  for(const v of [true,false,' ','0x10',null,NaN,-1])assert.throws(()=>c.nrV10Num_(v),/ANGKA/);
  for(const v of ['2026-02-30','2026-11-23 24:00:00','',null,'2026-11-23 23:60:00'])assert.throws(()=>c.nrV10Time_(v),/WAKTU/);
  assert.equal(c.nrV10Time_('2026-11-23 23:00:00'),Date.parse('2026-11-23T16:00:00Z'));
  assert.equal(c.nrV10Time_('23/11/2026 23:00:00'),Date.parse('2026-11-23T16:00:00Z'));
  assert.equal(c.nrV10Day_('2026-10-27'),'2026-10-27');
  assert.throws(()=>c.nrV10Day_('2026-10-27 00:00:01'),/AWAL_HARI/);
});
test('private properties read only for the target configuration families',()=>{
  const calls=[],c=makeContext({PropertiesService:{getScriptProperties(){return {
    getKeys:()=>['PIN_PEPPER','SPREADSHEET_ID','TUNJANGAN_CUTOFF_META_2026-11','NOVEMBER_RECOVERY_V10_BASELINE','TUTUP_PERIODE_LAPORAN_2026-10'],
    getProperty:k=>{calls.push(k);return '{}';}
  };}}});
  assert.equal(Object.keys(c.nrV10Config_()).length,3);
  assert.ok(!calls.includes('PIN_PEPPER')&&!calls.includes('SPREADSHEET_ID'));
});
test('baseline fingerprints detect different IDs or employee rows despite same totals',()=>{
  const c=makeContext();
  assert.equal(c.nrV10IdHash_([{idLaporan:'B'},{idLaporan:'A'}]),c.nrV10IdHash_([{idLaporan:'A'},{idLaporan:'B'}]));
  assert.notEqual(c.nrV10IdHash_([{idLaporan:'B'},{idLaporan:'A'}]),c.nrV10IdHash_([{idLaporan:'C'},{idLaporan:'A'}]));
  const a={idUser:'A',jabatan:'Staff',jumlahLaporanDisetujui:1,poinProd:20,poinTU:0,maxProd:100,maxTU:50,persenProd:20,persenTU:0,rpProd:20,rpTU:0,rpTotal:20};
  assert.notEqual(c.nrV10RowHash_([a]),c.nrV10RowHash_([{...a,idUser:'B'}]));
});
test('registry and explicit guard allowlist agree, without touching business baseline',()=>{
  const c=makeContext();
  vm.runInContext(fs.readFileSync(path.join(root,'FunctionRegistry.gs'),'utf8'),c);
  vm.runInContext(fs.readFileSync(path.join(root,'GuardKontrakPraDeploy3B1B3.gs'),'utf8'),c);
  assert.equal(c.validasiStrukturRegistryFungsi3B1B1_().valid,true);
  assert.equal(c.PORTAL_PREDEPLOY_BASELINE_TOTAL_3B1B3,206);
  assert.equal(c.PORTAL_PREDEPLOY_BASELINE_CHECKSUM_3B1B3,'24414c4797d36b0a4d0eba30b341260795a9a43b935aaa91fcc401609de33dc8');
  for(const name of ['previewPemulihanNovember2026','validasiPemulihanNovember2026','auditOverlapOktoberNovember2026','diagnostikCutoffNovember2026','ujiNovemberRecoveryV10']){
    assert.equal(typeof c[name],'function');
    assert.ok(c.PORTAL_FUNCTION_REGISTRY_3B1B1_.categories.governanceToolsExcludedFromBaseline.includes(name));
    assert.ok(c.PORTAL_PREDEPLOY_SELF_NAMES_3B1B3_.includes(name));
  }
});
test('header mismatch rejected before projection',()=>{
  const c=makeContext();
  assert.throws(()=>c.nrV10Header_('Data_Pegawai',[['id_user','username','jabatan','nama']]),/HEADER_TIDAK_SESUAI/);
});
test('snapshot fingerprint detects source changes but ignores unrelated report fields',()=>{
  const c=makeContext();
  const r=Array(71).fill('');r[18]='SYN';r[9]=20;
  const s={config:{},rows:[],employees:[],master:[],reports:[r]};
  const before=c.nrV10SnapshotHash_(s);r[9]=21;assert.notEqual(c.nrV10SnapshotHash_(s),before);
  r[9]=20;r[5]='ignored';assert.equal(c.nrV10SnapshotHash_(s),before);
});
