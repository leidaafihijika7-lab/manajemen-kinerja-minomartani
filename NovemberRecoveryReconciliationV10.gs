// November Recovery & Reconciliation v1.0 RC1 — Batch A (read-only).
// Tooling maintainer; tidak mengubah data, cache persisten, status, atau cut-off.
// Data audit/baseline keuangan hanya dari lingkungan privat, bukan source code.
var NOVEMBER_RECOVERY_V10_VERSION_ = 'NRR-v1.0-RC1';
var NR_V10_PERIOD_ = '2026-11';
var NR_V10_PREVIOUS_ = '2026-10';
var NR_V10_BASELINE_KEY_ = 'NOVEMBER_RECOVERY_V10_BASELINE';

function nrV10Require_(ok, code) {
  if (!ok) throw new Error(code);
}
function nrV10Num_(v) {
  nrV10Require_(v !== '' && v != null && Number.isFinite(Number(v)) && Number(v) >= 0, 'ANGKA_TIDAK_VALID');
  return Number(v);
}
function nrV10Equal_(a,b) { return Math.abs(a-b) < 0.000001; }
function nrV10Time_(v) {
  var d = parseTanggal(v);
  nrV10Require_(d instanceof Date && Number.isFinite(d.getTime()) && d.getTime() > 0, 'WAKTU_TIDAK_VALID');
  return d.getTime();
}
function nrV10Read_(ss,name,width) {
  var sh=ss.getSheetByName(name);
  nrV10Require_(!!sh && sh.getLastRow()>1 && sh.getLastColumn()>=width,'SHEET_TIDAK_LENGKAP_'+name);
  return sh.getRange(1,1,sh.getLastRow(),width).getValues();
}
function nrV10Active_(rows,period) {
  var C=SHEET_COLUMNS.REKAP_TUNJANGAN_BULANAN, selected=[], ids=Object.create(null);
  rows.slice(1).forEach(function(r) {
    if (periodeKeyTunjangan_(r[C.PERIODE],false)!==period) return;
    var flag=String(r[C.IS_ACTIVE]).toLowerCase().trim();
    // Legacy blank is accepted by normal UI, but ambiguous for recovery.
    nrV10Require_(['true','false','1','0'].indexOf(flag)>=0,'FLAG_BATCH_AMBIGU_'+period);
    if(flag==='true'||flag==='1') selected.push(r);
  });
  nrV10Require_(selected.length>0,'BATCH_TIDAK_DITEMUKAN_'+period);
  var first=selected[0], bid=String(first[C.BATCH_ID]||'').trim(), status=String(first[C.STATUS_REKAP]||'');
  nrV10Require_(!!bid && !!status,'BATCH_METADATA_KOSONG');
  var start=formatTanggalISO_(first[C.TANGGAL_MULAI_PERIODE]), end=formatTanggalISO_(first[C.TANGGAL_AKHIR_PERIODE]);
  var cut=nrV10Time_(first[C.TANGGAL_CUTOFF]), made=nrV10Time_(first[C.DIBUAT_PADA]);
  nrV10Require_(!!start && !!end && start!=='1970-01-01' && end===formatTanggalISO_(new Date(cut)), 'BATCH_RENTANG_INVALID');
  var window=buildDateRangeMeta_(period,start,end,Utilities.formatDate(new Date(cut),'GMT+7','HH:mm:ss'));
  nrV10Require_(window.start.getTime()<=cut && window.endInclusive.getTime()-cut>=0 && window.endInclusive.getTime()-cut<1000,'BATCH_RENTANG_INVALID');
  var financialRecorded=false;
  var items=selected.map(function(r) {
    var id=normalizeId_(r[C.ID_USER]);
    nrV10Require_(!!id && !ids[id],'ID_PEGAWAI_BATCH_DUPLIKAT_ATAU_KOSONG');
    ids[id]=true;
    nrV10Require_(String(r[C.BATCH_ID])===bid && String(r[C.STATUS_REKAP])===status &&
      formatTanggalISO_(r[C.TANGGAL_MULAI_PERIODE])===start && formatTanggalISO_(r[C.TANGGAL_AKHIR_PERIODE])===end &&
      nrV10Time_(r[C.TANGGAL_CUTOFF])===cut && nrV10Time_(r[C.DIBUAT_PADA])===made,'BATCH_METADATA_TIDAK_SERAGAM');
    if (r[C.DICAIRKAN_PADA] || r[C.NOMOR_BUKTI_CAIR]) financialRecorded=true;
    return {idUser:id,jabatan:String(r[C.JABATAN]||''),jumlahLaporanDisetujui:nrV10Num_(r[C.JUMLAH_LAPORAN_DISETUJUI]),
      poinProd:nrV10Num_(r[C.POIN_PROD]),poinTU:nrV10Num_(r[C.POIN_TU]),maxProd:nrV10Num_(r[C.MAX_PROD]),maxTU:nrV10Num_(r[C.MAX_TU]),
      persenProd:nrV10Num_(r[C.PERSEN_PROD]),persenTU:nrV10Num_(r[C.PERSEN_TU]),rpProd:nrV10Num_(r[C.RP_PROD]),rpTU:nrV10Num_(r[C.RP_TU]),rpTotal:nrV10Num_(r[C.RP_TOTAL])};
  });
  return {period:period,batchId:bid,status:status,window:window,made:made,financialRecorded:financialRecorded,items:items};
}
// Mirror kalkulator asli pada snapshot segar; helper getPegawaiDataCached_ dan
// getRowsBatchAktifTunjangan_ sengaja dihindari karena efek tulis cache/header.
function nrV10Project_(input,window,context,asOf) {
  var P=SHEET_COLUMNS.DATA_PEGAWAI,C=SHEET_COLUMNS.REKAP_KINERJA,map=Object.create(null), employeeIds=Object.create(null);
  function add(id,nama,jabatan) {
    if(kelasPegawaiTunjanganCgtV02_(id,nama,jabatan)!=='TUNJANGAN') return null;
    var tariff=resolveTarifDariMasterV03_(input.master,jabatan);
    var item={idUser:id,jabatan:jabatan,jumlahLaporanDisetujui:0,poinProd:0,poinTU:0,maxProd:nrV10Num_(tariff.maxProd),maxTU:nrV10Num_(tariff.maxTU),prodCount:0,tuCount:0};
    map[id]=item;return item;
  }
  input.employees.slice(1).forEach(function(r) {
    var id=normalizeId_(r[P.ID]);if(!id)return;
    nrV10Require_(!employeeIds[id],'ID_PEGAWAI_DUPLIKAT');employeeIds[id]=true;
    add(id,String(r[P.NAMA]||''),String(r[P.JABATAN]||''));
  });
  var ids=Object.create(null), evidence=[], afterSnapshot=0, late=0, rawPoints=0;
  input.reports.slice(1).forEach(function(r,i) {
    if(!r[C.TANGGAL_LAPORAN] && !r[C.ID_LAPORAN])return;
    var ms=nrV10Time_(r[C.TANGGAL_LAPORAN]);
    if(ms<window.start.getTime()||ms>=window.end.getTime())return;
    var id=normalizeId_(r[C.ID_USER]);
    if(!isStatusApproved_(r[C.STATUS_REVIEW]))return;
    var item=map[id];
    if(!item) {
      nrV10Require_(!!id,'ID_USER_LAPORAN_KOSONG');
      item=add(id,String(r[C.NAMA]||''),String(r[C.JABATAN]||''));
      if(!item)return;
    }
    var policy=evaluasiKebijakanCutoffImbalan3C4_(r,context);
    nrV10Require_(policy && policy.metadata && !policy.metadata.masalah &&
      String(policy.alasan||'').indexOf('EVALUASI_GAGAL')!==0,'EVALUASI_CUTOFF_GAGAL');
    if(policy.tanpaImbalan){late++;return;}
    var rid=String(r[C.ID_LAPORAN]||'').trim();
    nrV10Require_(!!rid && !ids[rid],'ID_LAPORAN_DUPLIKAT_ATAU_KOSONG');
    ids[rid]=true;
    var review=nrV10Time_(r[C.WAKTU_REVIEW_ADMIN]);
    // Snapshot audit tidak bisa merekonstruksi status sebelumnya jika diubah sesudah generate.
    if(review>asOf||ms>asOf)afterSnapshot++;
    var point=nrV10Num_(r[C.POIN_FINAL]);
    var kategori=String(r[C.KATEGORI]||'');
    var prod=isKategoriProduktivitas_(kategori),tu=kategori.indexOf(KATEGORI_LAP.TU)!==-1;
    nrV10Require_(prod||tu,'KATEGORI_LAPORAN_TIDAK_DIKENAL');
    item.jumlahLaporanDisetujui++;rawPoints+=point;
    if(isLurah_(item.jabatan)){if(prod)item.prodCount++;else item.tuCount++;}
    else if(prod)item.poinProd+=point;else item.poinTU+=point;
    evidence.push({idLaporan:rid,idUser:id,baris:i+2,waktuLapor:ms,waktuReview:review,poin:point});
  });
  var items=Object.keys(map).sort().map(function(id) {
    var o=map[id], lurah=isLurah_(o.jabatan);
    o.persenProd=Math.min(100,lurah?o.prodCount*10:o.poinProd);
    o.persenTU=Math.min(100,lurah?o.tuCount*25:o.poinTU);
    o.rpProd=o.persenProd/100*o.maxProd;o.rpTU=o.persenTU/100*o.maxTU;o.rpTotal=o.rpProd+o.rpTU;
    return o;
  });
  return {items:items,evidence:evidence,rawPoints:rawPoints,afterSnapshot:afterSnapshot,late:late};
}
function nrV10Totals_(items) {
  return items.reduce(function(t,r){t.pegawai++;t.laporan+=r.jumlahLaporanDisetujui;t.poin+=r.poinProd+r.poinTU;t.nominal+=r.rpTotal;return t;},{pegawai:0,laporan:0,poin:0,nominal:0});
}
function nrV10Compare_(oldItems,newItems) {
  var fields=['jumlahLaporanDisetujui','poinProd','poinTU','maxProd','maxTU','persenProd','persenTU','rpProd','rpTU','rpTotal'];
  var lookup=Object.create(null), changes=[], missing=[];
  newItems.forEach(function(r){lookup[r.idUser]=r;});
  oldItems.forEach(function(o){
    var n=lookup[o.idUser];if(!n){missing.push(o.idUser);return;}
    delete lookup[o.idUser];
    var diff=fields.filter(function(k){return !nrV10Equal_(o[k],n[k]);});
    if(o.jabatan!==n.jabatan)diff.push('jabatan');
    if(diff.length)changes.push({idUser:o.idUser,fields:diff,awal:o,koreksi:n,selisih:o.rpTotal-n.rpTotal});
  });
  return {match:!missing.length&&!Object.keys(lookup).length&&!changes.length,missing:missing,added:Object.keys(lookup),changes:changes};
}
function nrV10Intersection_(a,b) {
  var index=Object.create(null);a.forEach(function(r){index[r.idLaporan]=true;});
  return b.filter(function(r){return !!index[r.idLaporan];});
}
function nrV10Check_(checks,key,ok,actual,expected) {
  checks.push({key:key,lulus:!!ok,aktual:actual,harapan:expected});
}
function nrV10Assess_(data,baseline) {
  var checks=[],a=data.novBatch,o=data.octBatch,old=data.novOriginal,oct=data.octOriginal,n=data.corrected;
  var before=nrV10Totals_(a.items),after=nrV10Totals_(n.items),over=nrV10Intersection_(oct.evidence,old.evidence);
  var correctedOverlap=nrV10Intersection_(oct.evidence,n.evidence);
  var cmp=nrV10Compare_(a.items,old.items),cmpOct=nrV10Compare_(o.items,oct.items),diff=nrV10Compare_(a.items,n.items);
  nrV10Check_(checks,'BATCH_NOVEMBER_DRAFT',a.status===TUNJANGAN_STATUS.DRAFT&&!a.financialRecorded,a.status,'Draft tanpa bukti cair pada portal');
  nrV10Check_(checks,'REKONSTRUKSI_NOVEMBER',cmp.match,cmp.changes.length,'0 perubahan / identitas sama');
  nrV10Check_(checks,'REKONSTRUKSI_OKTOBER',cmpOct.match,cmpOct.changes.length,'0 perubahan / identitas sama');
  nrV10Check_(checks,'WAKTU_REVIEW_SNAPSHOT',old.afterSnapshot+oct.afterSnapshot+n.afterSnapshot===0,old.afterSnapshot+oct.afterSnapshot+n.afterSnapshot,0);
  nrV10Check_(checks,'CAKUPAN_PEGAWAI',!diff.missing.length&&!diff.added.length,diff.missing.length+diff.added.length,0);
  nrV10Check_(checks,'TARIF_TIDAK_BERUBAH',diff.changes.every(function(x){return x.fields.indexOf('maxProd')<0&&x.fields.indexOf('maxTU')<0&&x.fields.indexOf('jabatan')<0;}),diff.changes.filter(function(x){return x.fields.indexOf('maxProd')>=0||x.fields.indexOf('maxTU')>=0||x.fields.indexOf('jabatan')>=0;}).length,0);
  nrV10Check_(checks,'TANPA_OVERLAP_KOREKSI',!correctedOverlap.length,correctedOverlap.length,0);
  nrV10Check_(checks,'JEDA_INPUT_DAN_PRESISI',data.boundaryCount===0,data.boundaryCount,0);
  nrV10Check_(checks,'CUT_OFF_BATCH_OKTOBER_RESMI',data.octMatchesOfficial,data.octMatchesOfficial,true);
  nrV10Check_(checks,'IDENTITAS_KOREKSI_SUBSET',n.evidence.every(function(x){return old.evidence.some(function(y){return y.idLaporan===x.idLaporan;});}),n.evidence.length,'subset dari batch awal');
  var removed=old.evidence.filter(function(x){return !n.evidence.some(function(y){return y.idLaporan===x.idLaporan;});});
  nrV10Check_(checks,'SELISIH_HANYA_OVERLAP',removed.length===over.length&&removed.every(function(x){return over.some(function(y){return y.idLaporan===x.idLaporan;});}),removed.length,over.length);
  var metrics={pegawai:after.pegawai,laporanAwal:before.laporan,laporanKoreksi:after.laporan,overlap:over.length,poinAwal:before.poin,poinKoreksi:after.poin,nominalAwal:before.nominal,nominalKoreksi:after.nominal,selisih:before.nominal-after.nominal,
    pegawaiSelisihLaporan:diff.changes.filter(function(x){return x.fields.indexOf('jumlahLaporanDisetujui')>=0;}).length,
    pegawaiSelisihNominal:diff.changes.filter(function(x){return !nrV10Equal_(x.selisih,0);}).length};
  nrV10Check_(checks,'BASELINE_PRIVAT_TERSEDIA',!!baseline,!!baseline,true);
  Object.keys(metrics).forEach(function(k){
    var v=baseline&&baseline[k];nrV10Check_(checks,'BASELINE_'+k,typeof v==='number'&&Number.isFinite(v)&&nrV10Equal_(metrics[k],v),metrics[k],v==null?null:v);
  });
  ['novBatchId','octBatchId'].forEach(function(k){
    var actual=k==='novBatchId'?a.batchId:o.batchId;
    nrV10Check_(checks,'BASELINE_'+k,!!baseline&&typeof baseline[k]==='string'&&baseline[k]===actual,'identitas batch diperiksa','cocok dengan baseline privat');
  });
  return {version:NOVEMBER_RECOVERY_V10_VERSION_,valid:checks.every(function(c){return c.lulus;}),checks:checks,metrics:metrics,
    before:before,after:after,overlap:over,correctedOverlap:correctedOverlap.length,changes:diff.changes,corrected:n.items,removed:removed,
    dataDiubah:false,siapEksekusi:false};
}
function nrV10Baseline_() {
  var raw=PropertiesService.getScriptProperties().getProperty(NR_V10_BASELINE_KEY_);
  if(!raw)return null;
  var parsed=JSON.parse(raw);nrV10Require_(parsed&&typeof parsed==='object'&&!Array.isArray(parsed),'BASELINE_FORMAT_INVALID');
  return parsed;
}
function nrV10Diagnostics_() {
  var oct=bacaTutupPeriodeLaporan_(NR_V10_PREVIOUS_),nov=bacaTutupPeriodeLaporan_(NR_V10_PERIOD_);
  nrV10Require_(oct&&nov&&String(oct.status).toUpperCase()==='DITUTUP'&&String(nov.status).toUpperCase()==='DITUTUP','PENUTUPAN_RESMI_TIDAK_LENGKAP');
  var expectedOct=new Date('2026-10-26T23:00:00+07:00').getTime(), expectedNov=new Date('2026-11-23T23:00:00+07:00').getTime();
  nrV10Require_(oct.cutoffDate.getTime()===expectedOct&&nov.cutoffDate.getTime()===expectedNov&&expectedNov<Date.now(),'PENUTUPAN_RESMI_BERUBAH');
  var window=buildDateRangeMeta_(NR_V10_PERIOD_,'2026-10-27','2026-11-23','23:00:00');
  nrV10Require_(window.start.getTime()===new Date('2026-10-27T00:00:00+07:00').getTime()&&window.endInclusive.getTime()===expectedNov+999,'ZONA_WAKTU_ATAU_PRESISI_TIDAK_SESUAI');
  var props=PropertiesService.getScriptProperties();
  var rawLock=props.getProperty(inputLaporanCutoffLockPropertyKey_(NR_V10_PERIOD_));
  var inputLock=rawLock?parseInputLaporanCutoffLock_(JSON.parse(rawLock)):null;
  var stored=ambilCutoffTunjanganPeriodeTersimpanSaja_(NR_V10_PERIOD_);
  return {window:window,octMs:expectedOct,novMs:expectedNov,
    metadata:{periode:NR_V10_PERIOD_,mulai:window.tanggalMulaiPeriode,akhir:window.tanggalAkhirPeriode,jam:window.jamCutoff,
      tutupOktober:oct.tanggalTutup,tutupNovember:nov.tanggalTutup,
      cutoffTersimpan:stored?stored.tanggalCutoff:null,mulaiTersimpan:stored?stored.tanggalMulaiPeriode:null,
      cutoffInput:inputLock?inputLock.tanggalCutoff:null,bukaKembaliInput:inputLock?inputLock.bukaKembali:null,
      metaSesuai:!!stored&&stored.start.getTime()===window.start.getTime()&&stored.end.getTime()===window.end.getTime(),
      inputSesuai:!!inputLock&&inputLock.cutoffDate.getTime()===expectedNov&&inputLock.bukaKembaliDate.getTime()===new Date('2026-11-24T00:00:00+07:00').getTime()}};
}
function nrV10Preview_() {
  var diag=nrV10Diagnostics_(),ss=getSS_(),t=new Date('2026-11-23T23:00:00+07:00');
  nrV10Require_(Utilities.formatDate(t,ss.getSpreadsheetTimeZone(),'Z')==='+0700'&&Utilities.formatDate(t,Session.getScriptTimeZone(),'Z')==='+0700','ZONA_WAKTU_BUKAN_WIB');
  var rows=nrV10Read_(ss,'Rekap_Tunjangan_Bulanan',34);
  var nov=nrV10Active_(rows,NR_V10_PERIOD_),oct=nrV10Active_(rows,NR_V10_PREVIOUS_);
  var employees=nrV10Read_(ss,'Data_Pegawai',4),reports=nrV10Read_(ss,'Rekap_Kinerja',71);
  var input={employees:employees,reports:reports,master:getMasterTunjanganMap_()};
  var nctx=konteksCutoffDraftTarifV03_(NR_V10_PERIOD_,diag.window);
  var oldctx=konteksCutoffDraftTarifV03_(NR_V10_PERIOD_,nov.window);
  var octctx=konteksCutoffDraftTarifV03_(NR_V10_PREVIOUS_,oct.window);
  var C=SHEET_COLUMNS.REKAP_KINERJA,boundary=0;
  reports.slice(1).forEach(function(r){
    if(!r[C.TANGGAL_LAPORAN])return;
    var ms=nrV10Time_(r[C.TANGGAL_LAPORAN]);
    // Dashboard resmi mulai segera setelah cut-off lama, form mulai tengah malam.
    if((ms>diag.octMs&&ms<diag.window.start.getTime())||(ms>diag.novMs&&ms<diag.window.end.getTime()))boundary++;
  });
  var out=nrV10Assess_({novBatch:nov,octBatch:oct,
    novOriginal:nrV10Project_(input,nov.window,oldctx,nov.made),
    octOriginal:nrV10Project_(input,oct.window,octctx,oct.made),
    corrected:nrV10Project_(input,diag.window,nctx,nov.made),
    boundaryCount:boundary,octMatchesOfficial:oct.window.endInclusive.getTime()===diag.octMs+999},nrV10Baseline_());
  out.cutoff=diag.metadata;
  out.batch={november:{id:nov.batchId,status:nov.status},oktober:{id:oct.batchId,status:oct.status}};
  return out;
}
function nrV10Run_(kind) {
  // Guard di luar try; penolakan tidak membaca data ataupun baseline.
  pastikanMaintainerPortal3B0_('NRR_V10_'+kind);
  try {
    if(kind==='DIAGNOSTIK'){
      var d=nrV10Diagnostics_().metadata;Logger.log(JSON.stringify(d));return d;
    }
    var out=nrV10Preview_();
    // Editor GAS hanya menampilkan log. Jangan log nama, ID, bukti atau rahasia.
    Logger.log(JSON.stringify({version:out.version,valid:out.valid,metrics:out.metrics,checks:out.checks,cutoff:out.cutoff,dataDiubah:false,siapEksekusi:false}));
    if(kind==='OVERLAP')return {valid:out.valid,total:out.overlap.length,overlap:out.overlap,dataDiubah:false,siapEksekusi:false};
    if(kind==='VALIDASI')return {valid:out.valid,checks:out.checks,metrics:out.metrics,dataDiubah:false,siapEksekusi:false};
    return out;
  } catch(e) {
    // Fail closed; kode saja supaya error tarif/identitas tidak membocorkan data.
    var msg=String(e&&e.message||'');
    var code=/^[A-Z0-9_]+$/.test(msg)?msg:'PREVIEW_GAGAL_PERIKSA_KONFIGURASI';
    var result={valid:false,kode:code,dataDiubah:false,siapEksekusi:false};
    Logger.log(JSON.stringify(result));return result;
  }
}
function previewPemulihanNovember2026(){return nrV10Run_('PREVIEW');}
function validasiPemulihanNovember2026(){return nrV10Run_('VALIDASI');}
function auditOverlapOktoberNovember2026(){return nrV10Run_('OVERLAP');}
function diagnostikCutoffNovember2026(){return nrV10Run_('DIAGNOSTIK');}
function ujiNovemberRecoveryV10(){
  pastikanMaintainerPortal3B0_('NRR_V10_SELFTEST');
  var result=nrV10SelfTest_();Logger.log(JSON.stringify(result));return result;
}
// Fixture sintetis; bukan data keuangan nyata.
function nrV10SelfTest_() {
  var checks=[];
  function check(name,ok){checks.push({name:name,lulus:!!ok});}
  function item(id,num,p,t,maxp,maxt) {
    return {idUser:id,jabatan:'Staf contoh',jumlahLaporanDisetujui:num,poinProd:p,poinTU:t,maxProd:maxp,maxTU:maxt,persenProd:Math.min(100,p),persenTU:Math.min(100,t),rpProd:Math.min(100,p)/100*maxp,rpTU:Math.min(100,t)/100*maxt,rpTotal:Math.min(100,p)/100*maxp+Math.min(100,t)/100*maxt};
  }
  var old=[item('A',2,40,20,1000,500)],next=[item('A',1,20,20,1000,500)];
  var both=[{idLaporan:'SYN-1'}],keep=[{idLaporan:'SYN-2'}];
  var projection=function(items,evidence){return {items:items,evidence:evidence,afterSnapshot:0};};
  var data={novBatch:{items:old,status:TUNJANGAN_STATUS.DRAFT,batchId:'SYN-N'},octBatch:{items:next,batchId:'SYN-O'},
    novOriginal:projection(old,both.concat(keep)),octOriginal:projection(next,both),corrected:projection(next,keep),boundaryCount:0,octMatchesOfficial:true};
  var baseline={pegawai:1,laporanAwal:2,laporanKoreksi:1,overlap:1,poinAwal:60,poinKoreksi:40,nominalAwal:500,nominalKoreksi:300,selisih:200,pegawaiSelisihLaporan:1,pegawaiSelisihNominal:1,novBatchId:'SYN-N',octBatchId:'SYN-O'};
  var out=nrV10Assess_(data,baseline);
  check('fixture cocok',out.valid);check('tidak siap eksekusi',out.siapEksekusi===false&&out.dataDiubah===false);
  check('selisih',out.metrics.selisih===200);check('irisan',out.overlap.length===1&&out.correctedOverlap===0);
  check('baseline hilang',!nrV10Assess_(data,null).valid);
  check('baseline salah',!nrV10Assess_(data,Object.assign({},baseline,{nominalKoreksi:999})).valid);
  check('batch id salah',!nrV10Assess_(data,Object.assign({},baseline,{novBatchId:'OTHER'})).valid);
  check('batas waktu ambigu',!nrV10Assess_(Object.assign({},data,{boundaryCount:1}),baseline).valid);
  check('cutoff Oktober berbeda',!nrV10Assess_(Object.assign({},data,{octMatchesOfficial:false}),baseline).valid);
  check('overlap tidak hilang',!nrV10Assess_(Object.assign({},data,{corrected:projection(next,both)}),baseline).valid);
  check('review setelah snapshot',!nrV10Assess_(Object.assign({},data,{corrected:Object.assign({},data.corrected,{afterSnapshot:1})}),baseline).valid);
  check('tarif berubah',!nrV10Assess_(Object.assign({},data,{corrected:projection([item('A',1,20,20,2000,500)],keep)}),baseline).valid);
  check('sudah cair',!nrV10Assess_(Object.assign({},data,{novBatch:Object.assign({},data.novBatch,{financialRecorded:true})}),baseline).valid);
  check('pegawai hilang',!nrV10Assess_(Object.assign({},data,{corrected:projection([],keep)}),baseline).valid);
  check('nilai nol sah',nrV10Num_(0)===0);try{nrV10Num_('');check('angka kosong ditolak',false);}catch(e){check('angka kosong ditolak',true);}
  check('capaian dibatasi',item('A',2,110,120,1000,500).rpTotal===1500);
  return {version:NOVEMBER_RECOVERY_V10_VERSION_,lulus:checks.filter(function(c){return c.lulus;}).length,gagal:checks.filter(function(c){return !c.lulus;}).length,checks:checks,dataDiubah:false};
}
