const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const path=require('node:path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'NovemberRecoveryExecutionRollbackV10.gs'),'utf8');
const batchA=fs.readFileSync(path.join(root,'NovemberRecoveryReconciliationV10.gs'),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x),'utf8').digest('hex');
function fixture(){
  const C={PERIODE:0,ID_USER:1,NAMA:2,JABATAN:3,STATUS_REKAP:15,CATATAN_CARIK:16,DIBUAT_OLEH:19,DIBUAT_PADA:20,DIKUNCI_PADA:21,DIAJUKAN_PADA:22,DISETUJUI_PADA:23,DIKEMBALIKAN_PADA:24,DITERUSKAN_BENDAHARA_PADA:25,DICAIRKAN_PADA:26,NOMOR_BUKTI_CAIR:27,BATCH_ID:28,IS_ACTIVE:29,LABEL_PEMBAYARAN:30,TANGGAL_MULAI_PERIODE:31,TANGGAL_AKHIR_PERIODE:32,TANGGAL_CUTOFF:33,RP_TOTAL:14,JUMLAH_LAPORAN_DISETUJUI:5,POIN_PROD:6,POIN_TU:7,PERSEN_PROD:8,PERSEN_TU:9,MAX_PROD:10,MAX_TU:11,RP_PROD:12,RP_TU:13};
  const R={TANGGAL_LAPORAN:0,NAMA:1,JABATAN:2,KATEGORI:3,STATUS_REVIEW:8,POIN_FINAL:9,TANGGAL_PELAKSANAAN:13,ID_LAPORAN:18,ID_USER:19,WAKTU_REVIEW_ADMIN:20,REVISI_KE:22,TERAKHIR_DIREVISI_PADA:23};
  const P='TUNJANGAN_CUTOFF_META_2026-11';
  const auth={mode:'SANDBOX_ONLY',acknowledge:'NO_DEPLOY_NO_PAYMENT_EXCLUSIVE_SANDBOX',spreadsheetId:'SANDBOX_ID_123',scriptId:'SCRIPT_ID_123',backupSpreadsheetId:'BACKUP_ID_123',productionSpreadsheetId:'PROD_ID_123',productionScriptId:'PROD_SCRIPT_123'};
  const oldMeta='{"old":true}',prop={SPREADSHEET_ID:auth.spreadsheetId,NOVEMBER_RECOVERY_V10_SANDBOX_AUTH:JSON.stringify(auth),[P]:oldMeta};
  let writeFault=null,writes=0,locked=false,denied=false,triggers=[],name='SANDBOX test',logs=[],guardOk=true;
  const copyRow=r=>r.slice(),sheets={};
  const sheet=(n,rows)=>({rows,getLastRow:()=>rows.length,getLastColumn:()=>rows[0]?.length||0,getMaxRows:()=>1000,getRange(row,col,h,w){return {getValues(){return Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>rows[row-1+i]?.[col-1+j]??''));},setNumberFormats(){},getFormulas(){return Array.from({length:h},()=>Array(w).fill(''));},setValues(v){writes++;for(let i=0;i<h;i++){while(rows.length<row+i)rows.push(Array(n==='Rekap_Tunjangan_Bulanan'?34:14).fill(''));for(let k=0;k<w;k++)rows[row-1+i][col-1+k]=v[i][k];}if(writeFault&&writeFault(n,row,col,v)){writeFault=null;throw Error('injected after write');}}}}});
  const ss={getId:()=>auth.spreadsheetId,getName:()=>name,getSpreadsheetTimeZone:()=>'Asia/Jakarta',getSheetByName:n=>sheets[n]||null,insertSheet(n){writes++;return sheets[n]=sheet(n,[]);}};
  const props={getProperty:k=>prop[k]??null,setProperty(k,v){writes++;prop[k]=v;}};
  const ctx=vm.createContext({Date,PropertiesService:{getScriptProperties:()=>props},SpreadsheetApp:{getActiveSpreadsheet:()=>ss,openById:()=>({getId:()=>auth.backupSpreadsheetId,getName:()=>'SANDBOX BACKUP',getSpreadsheetTimeZone:()=>'Asia/Jakarta'}),flush(){}},ScriptApp:{getScriptId:()=>auth.scriptId,getProjectTriggers:()=>triggers},Session:{getScriptTimeZone:()=>'Asia/Jakarta'},Utilities:{formatDate:(v,z,pattern)=>pattern==='Z'?'+0700':pattern==='HH:mm:ss'?new Date(v.getTime()+7*3600000).toISOString().slice(11,19):new Date(v.getTime()+7*3600000).toISOString().slice(0,10)},LockService:{getScriptLock:()=>({tryLock(){if(locked)return false;locked=true;return true;},releaseLock(){locked=false;}})},Logger:{log:x=>logs.push(x)},getSS_:()=>ss,pastikanMaintainerPortal3B0_:()=>{if(denied)throw Error('DENIED');return {email:'test@example.invalid'};},
    evaluasiGuardPraDeploy3B1B3_:()=>({valid:guardOk,keputusan:guardOk?'ALLOW':'BLOCK',checksumCocok:true,totalBindingAktif:206,baselineTotal:206}),sha256Hex:s=>crypto.createHash('sha256').update(s,'utf8').digest('hex'),nrV10Require_:(ok,code)=>{if(!ok){const e=Error(code);e.nrCode=code;throw e;}},nrV10Hash_:hash,nrV10SnapshotHash_:hash,
    SHEET_COLUMNS:{REKAP_TUNJANGAN_BULANAN:C,DATA_PEGAWAI:{ID:0,NAMA:2,JABATAN:3},REKAP_KINERJA:R},TUNJANGAN_STATUS:{DRAFT:'Draft'},NR_V10_PERIOD_:'2026-11',normalizeId_:x=>String(x),nrV10Num_:x=>Number(x),nrV10Time_:x=>new Date(x).getTime(),invalidasiRuntimeCutoffTunjangan_:()=>{},buatBatchIdTunjangan_:()=> 'SYN-CORRECTION',
    nrV10RowHash_:x=>hash(x),nrV10IdHash_:x=>hash(x),nrV10Compare_:(a,b)=>({match:hash(a)===hash(b)}),nrV10Context_:()=>({}),nrV10ReportCounts_:()=>({}),bangunMasterTarifV03_:()=>({}),
    periodeKeyTunjangan_:x=>String(x),formatTanggalISO_:x=>new Date(x.getTime()+7*3600000).toISOString().slice(0,10),
    formatTanggalJamISO_:x=>new Date(x.getTime()+7*3600000).toISOString().slice(0,19).replace('T',' '),
    buildDateRangeMeta_:(p,start,end,jam)=>{const a=new Date(start+'T00:00:00+07:00'),b=new Date(end+'T'+jam+'+07:00');return {start:a,end:new Date(b.getTime()+1000),endInclusive:new Date(b.getTime()+999),tanggalMulaiPeriode:start,tanggalAkhirPeriode:end,tanggalCutoff:end+' '+jam,jamCutoff:jam,labelPembayaran:'November 2026'};},
    kelasPegawaiTunjanganCgtV02_:()=> 'TUNJANGAN',resolveTarifDariMasterV03_:()=>({maxProd:1000,maxTU:500}),isStatusApproved_:x=>x==='Approved',
    evaluasiKebijakanCutoffImbalan3C4_:()=>({metadata:{},tanpaImbalan:false}),isKategoriProduktivitas_:x=>x==='P',KATEGORI_LAP:{TU:'TU'},isLurah_:()=>false});
  // Real RC2 parsers, hashing, active batch validator, projection and comparison.
  vm.runInContext(batchA,ctx);ctx.nrV10Context_=()=>({});
  vm.runInContext(src,ctx);
  const item={idUser:'SYN-A',jabatan:'Staff',jumlahLaporanDisetujui:1,poinProd:30,poinTU:0,persenProd:30,persenTU:0,maxProd:1000,maxTU:500,rpProd:300,rpTU:0,rpTotal:300};
  const r=Array(34).fill('');Object.assign(r,{0:'2026-11',1:'SYN-A',2:'Example',3:'Staff',4:'Staff',5:2,6:50,7:0,8:50,9:0,10:1000,11:500,12:500,13:0,14:500,15:'Draft',20:new Date('2026-11-24T00:00:00Z'),28:'SYN-OLD',29:true,30:'November 2026',31:new Date('2026-10-25T17:00:00Z'),32:new Date('2026-11-24T17:00:00Z'),33:new Date('2026-11-25T11:00:59Z')});
  sheets.Rekap_Tunjangan_Bulanan=sheet('Rekap_Tunjangan_Bulanan',[Array(34).fill('h'),r]);
  const report=Array(71).fill('');Object.assign(report,{0:new Date('2026-11-01T00:00:00Z'),1:'Example',2:'Staff',3:'P',8:'Approved',9:30,13:'2026-11-01',18:'SYN',19:'SYN-A',20:new Date('2026-11-01T01:00:00Z')});
  const baseline={pegawai:1,laporanKoreksi:1,poinKoreksi:30,nominalKoreksi:300,correctedIdHash:ctx.nrV10IdHash_([{idLaporan:'SYN'}]),correctedRowsHash:ctx.nrV10RowHash_([item])};
  const snapshot=()=>({rows:sheets.Rekap_Tunjangan_Bulanan.rows.map(copyRow),config:{[P]:prop[P],NOVEMBER_RECOVERY_V10_BASELINE:JSON.stringify(baseline)},employees:[['h'],['SYN-A','','Example','Staff']],reports:[['h'],report.slice()],master:[['h']]});
  const backup=snapshot();
  Object.assign(ctx,{nrV10Snapshot_:x=>x===ss?snapshot():{...backup,config:{[P]:prop[P]}} ,
    nrV10Preview_:()=>({valid:true,dataDiubah:false,siapEksekusi:false,cutoff:{metaSesuai:false,validasiResmi:true,inputSesuai:true,inputOktoberSesuai:true},batch:{november:{id:'SYN-OLD'}},corrected:[item],metrics:{laporanKoreksi:1}}),
    nrV10Diagnostics_:cfg=>({window:ctx.buildDateRangeMeta_('2026-11','2026-10-27','2026-11-23','23:00:00'),novMs:Date.parse('2026-11-23T16:00:00Z'),metadata:{valid:cfg[P]!==oldMeta}})});
  const api={ctx,prop,auth,sheets,P,oldMeta,logs,get writes(){return writes;},setFault:f=>writeFault=f,setDenied:x=>denied=x,setTriggers:x=>triggers=x,setName:x=>name=x,setLock:x=>locked=x,setGuard:x=>guardOk=x,backup,ss,report,
    pre(){return ctx.preflightEksekusiPemulihanNovember2026();},execute(){return ctx.eksekusiPemulihanNovember2026Sandbox();},status(){return ctx.statusPemulihanNovember2026Sandbox();},post(){return ctx.validasiHasilPemulihanNovember2026Sandbox();},
    approve(){const x=this.pre();assert.equal(x.valid,true,JSON.stringify(x));prop.NOVEMBER_RECOVERY_V10_SANDBOX_CONFIRM=x.confirmation;return x;},rollback(){const x=this.status();prop.NOVEMBER_RECOVERY_V10_SANDBOX_CONFIRM=x.rollbackConfirmation;return ctx.rollbackPemulihanNovember2026Sandbox();}};
  return api;
}
test('self-test and non-writing preflight',()=>{const f=fixture();const t=f.ctx.ujiEksekusiPemulihanNovember2026Sandbox();assert.equal(t.gagal,0);assert.equal(t.lulus,10);assert.equal(f.pre().valid,true);assert.equal(f.writes,0);});
test('commit, post-validation, journal register and idempotency, rollback preserves rows',()=>{
  const f=fixture();f.approve();const e=f.execute();assert.equal(e.status,'COMMITTED',JSON.stringify(e));
  assert.equal(f.post().valid,true);assert.equal(f.post().statusBatch,'NRR Sandbox - Bukan Pembayaran');assert.equal(f.post().metrics.nominal,300);assert.equal(f.status().oldActive,0);assert.equal(f.status().newActive,1);
  const journal=f.sheets.NRR_Journal_202611_SANDBOX.rows;assert.equal(journal.find(r=>r[2]==='REGISTER')[10],'');
  assert.equal(f.execute().kode,'NRB_JOURNAL_ALREADY_EXISTS');
  assert.equal(f.rollback().status,'ROLLED_BACK');assert.equal(f.status().oldActive,1);assert.equal(f.status().newActive,0);
  assert.equal(f.prop[f.P],f.oldMeta);assert.equal(f.sheets.Rekap_Tunjangan_Bulanan.rows.length,3);assert.equal(f.rollback().status,'ALREADY_ROLLED_BACK');
});
test('requires explicit snapshot confirmation, rejects changed state',()=>{const f=fixture();assert.equal(f.execute().kode,'NRB_EXECUTE_CONFIRMATION_REQUIRED');assert.equal(f.writes,0);f.approve();f.prop.NOVEMBER_RECOVERY_V10_SANDBOX_CONFIRM+='x';assert.equal(f.execute().kode,'NRB_EXECUTE_CONFIRMATION_REQUIRED');assert.equal(f.writes,0);});
test('wrong target, triggers, auth, lock, authorization block before writes',()=>{
  const f=fixture();f.setName('Production');assert.equal(f.pre().kode,'NRB_TARGET_NAME_INVALID');f.setName('SANDBOX test');f.setTriggers([{}]);assert.equal(f.pre().kode,'NRB_TRIGGERS_PRESENT');f.setTriggers([]);f.prop.SPREADSHEET_ID='PROD_ID_123';assert.equal(f.pre().kode,'NRB_WRONG_BOUND_TARGET');f.prop.SPREADSHEET_ID=f.auth.spreadsheetId;f.setLock(true);assert.equal(f.pre().kode,'NRB_LOCK_BUSY');f.setLock(false);f.setDenied(true);assert.throws(()=>f.execute(),/DENIED/);assert.equal(f.writes,0);
});
test('backup mismatch blocks without writes',()=>{const f=fixture();f.backup.rows[1][14]=999;assert.equal(f.pre().kode,'NRB_BACKUP_CORE_MISMATCH');assert.equal(f.writes,0);});
test('fault after candidate append rolls back without deleting staged rows',()=>{const f=fixture();f.approve();f.setFault((n,row,col)=>n==='Rekap_Tunjangan_Bulanan'&&row===3&&col===1);const x=f.execute();assert.equal(x.status,'ROLLED_BACK',JSON.stringify(x));assert.equal(x.valid,false);assert.equal(f.status().oldActive,1);assert.equal(f.status().newActive,0);assert.equal(f.prop[f.P],f.oldMeta);});
test('fault after old deactivation rolls back',()=>{const f=fixture();f.approve();f.setFault((n,row,col)=>n==='Rekap_Tunjangan_Bulanan'&&row===2&&col===30);const x=f.execute();assert.equal(x.status,'ROLLED_BACK',JSON.stringify(x));assert.equal(f.status().oldActive,1);});
test('fault after new activation restores old metadata and flags',()=>{const f=fixture();f.approve();f.setFault((n,row,col)=>n==='Rekap_Tunjangan_Bulanan'&&row===3&&col===30);const x=f.execute();assert.equal(x.status,'ROLLED_BACK',JSON.stringify(x));assert.equal(f.prop[f.P],f.oldMeta);assert.equal(f.status().newActive,0);});
test('partial/unknown candidate mutation refuses rollback rather than overwrite',()=>{const f=fixture();f.approve();f.setFault((n,row,col)=>{if(n==='Rekap_Tunjangan_Bulanan'&&row===3&&col===1){f.sheets[n].rows[2][14]=999;return true;}return false;});const x=f.execute();assert.equal(x.status,'MANUAL_REVIEW_REQUIRED',JSON.stringify(x));assert.equal(f.sheets.Rekap_Tunjangan_Bulanan.rows[2][14],999);});
test('journal tampering blocks and preserves active state',()=>{const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');f.sheets.NRR_Journal_202611_SANDBOX.rows[2][8]=999;assert.equal(f.status().kode,'NRB_JOURNAL_INTEGRITY');assert.equal(f.sheets.Rekap_Tunjangan_Bulanan.rows[2][29],true);});
test('unrelated or workflow drift blocks manual rollback',()=>{const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');const c=f.status().rollbackConfirmation;f.prop.NOVEMBER_RECOVERY_V10_SANDBOX_CONFIRM=c;f.sheets.Rekap_Tunjangan_Bulanan.rows[2][15]='Dikunci Carik';assert.equal(f.ctx.rollbackPemulihanNovember2026Sandbox().kode,'NRB_ROW_DRIFT');assert.equal(f.sheets.Rekap_Tunjangan_Bulanan.rows[2][29],true);});
test('explicit rollback confirmation required',()=>{const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');assert.equal(f.ctx.rollbackPemulihanNovember2026Sandbox().kode,'NRB_ROLLBACK_CONFIRMATION_REQUIRED');assert.equal(f.status().newActive,1);});
test('registry/guard add only six governance entrypoints; baseline stays intact',()=>{const f=fixture();const c=f.ctx;vm.runInContext(fs.readFileSync(path.join(root,'FunctionRegistry.gs'),'utf8'),c);vm.runInContext(fs.readFileSync(path.join(root,'GuardKontrakPraDeploy3B1B3.gs'),'utf8'),c);assert.equal(c.validasiStrukturRegistryFungsi3B1B1_().valid,true);assert.equal(c.PORTAL_PREDEPLOY_BASELINE_TOTAL_3B1B3,206);assert.equal(c.PORTAL_PREDEPLOY_BASELINE_CHECKSUM_3B1B3,'24414c4797d36b0a4d0eba30b341260795a9a43b935aaa91fcc401609de33dc8');for(const n of [...src.matchAll(/^function (\w+)\(/gm)].map(x=>x[1]).filter(x=>!x.endsWith('_'))){assert.ok(c.PORTAL_FUNCTION_REGISTRY_3B1B1_.categories.governanceToolsExcludedFromBaseline.includes(n));assert.ok(c.PORTAL_PREDEPLOY_SELF_NAMES_3B1B3_.includes(n));}});

test('real RC2 projection and active-row validation detect a different report identity',()=>{
  const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');
  f.report[18]='OTHER';
  assert.equal(f.post().kode,'NRB_UNRELATED_DRIFT');
});
test('predeploy guard is fail closed and cannot be bypassed by prior approval',()=>{
  const f=fixture();f.approve();f.setGuard(false);assert.equal(f.execute().kode,'NRB_PREDEPLOY_GUARD_BLOCK');assert.equal(f.writes,0);
});
test('distinct production script interlock',()=>{
  const f=fixture();f.auth.productionScriptId=f.auth.scriptId;f.prop.NOVEMBER_RECOVERY_V10_SANDBOX_AUTH=JSON.stringify(f.auth);assert.equal(f.pre().kode,'NRB_TARGET_COLLISION');assert.equal(f.writes,0);
});
test('backup mismatch in report column ignored by Batch A core projection is blocked',()=>{
  const f=fixture();f.backup.reports[1][40]='changed';assert.equal(f.pre().kode,'NRB_BACKUP_CORE_MISMATCH');assert.equal(f.writes,0);
});
test('fault stage is bound to preflight confirmation',()=>{
  const f=fixture();f.approve();f.prop.NOVEMBER_RECOVERY_V10_SANDBOX_FAULT='AFTER_META';assert.equal(f.execute().kode,'NRB_EXECUTE_CONFIRMATION_REQUIRED');assert.equal(f.writes,0);
});
for(const stage of ['AFTER_STAGE','AFTER_OLD_INACTIVE','AFTER_META','AFTER_ACTIVATION']){
  test('sandbox fault drill '+stage+' restores original state',()=>{
    const f=fixture();f.prop.NOVEMBER_RECOVERY_V10_SANDBOX_FAULT=stage;f.approve();const x=f.execute();
    assert.equal(x.status,'ROLLED_BACK',JSON.stringify(x));assert.equal(x.kode,'NRB_INJECTED_'+stage);
    assert.equal(f.status().oldActive,1);assert.equal(f.status().newActive,0);assert.equal(f.prop[f.P],f.oldMeta);
  });
}
test('terminal status detects unexpected activation even with valid journal',()=>{
  const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');
  f.sheets.Rekap_Tunjangan_Bulanan.rows[1][29]=true;assert.equal(f.status().kode,'NRB_TERMINAL_STATE_DRIFT');
});
test('journal transition rejects skipped phase even when event hashes recomputed',()=>{
  const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');const rows=f.sheets.NRR_Journal_202611_SANDBOX.rows;
  rows[4][2]='COMMITTED';for(let i=4;i<rows.length;i++){rows[i][12]=rows[i-1][13];rows[i][13]='H:'+f.ctx.nrV10Hash_(rows[i].slice(0,13));}
  assert.equal(f.status().kode,'NRB_JOURNAL_TRANSITION');
});
test('manifest row pairs scale independently of total plan length',()=>{
  const f=fixture(),c=f.ctx;const old=Array(34).fill('x'.repeat(100)),candidate=old.slice(),reg={id:'SYN',awal:1,koreksi:0,selisih:1};
  const plan={old:Array.from({length:20},()=>old),candidate:Array.from({length:20},()=>candidate),register:Array.from({length:20},()=>reg)};
  assert.ok(JSON.stringify(plan).length>45000);
  assert.ok(JSON.stringify(c.nrbManifest_(plan)).length<45000);
  assert.ok(c.nrbEvent_(1,'SYN','REGISTER','maintainer:test@example.invalid',{old,candidate,register:reg},'GENESIS',reg)[5].length<45000);
});
test('quarantine is excluded from ordinary draft and approval transitions',()=>{
  const f=fixture();f.approve();assert.equal(f.execute().status,'COMMITTED');const status=f.status();assert.equal(status.newActive,1);
  const code=fs.readFileSync(path.join(root,'Kode.gs'),'utf8');
  assert.match(code,/statusAktif !== TUNJANGAN_STATUS\.DRAFT && statusAktif !== TUNJANGAN_STATUS\.DIKEMBALIKAN_LURAH/);
  assert.match(code,/allowedFrom: \[TUNJANGAN_STATUS\.DRAFT, TUNJANGAN_STATUS\.DIKEMBALIKAN_LURAH\]/);
  assert.match(code,/config\.allowedFrom\.indexOf\(statusLama\) === -1/);
  assert.equal(f.sheets.Rekap_Tunjangan_Bulanan.rows[2][15],'NRR Sandbox - Bukan Pembayaran');
});
