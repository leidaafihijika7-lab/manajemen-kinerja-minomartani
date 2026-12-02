// NRR Batch B v1.0 RC1: isolated sandbox execution and compensating rollback.
// NOT a production recovery or payment endpoint. Never deploy this tooling.
var NRR_B_VERSION_='NRR-B-v1.0-RC1';
var NRR_B_AUTH_='NOVEMBER_RECOVERY_V10_SANDBOX_AUTH';
var NRR_B_CONFIRM_='NOVEMBER_RECOVERY_V10_SANDBOX_CONFIRM';
var NRR_B_META_='TUNJANGAN_CUTOFF_META_2026-11';
var NRR_B_JOURNAL_='NRR_Journal_202611_SANDBOX';
var NRR_B_HEADERS_=['seq','transaksi','event','waktu_utc','aktor','payload_json','id_user','nominal_awal_sistem','nominal_koreksi_sistem','selisih_sistem','realisasi_eksternal','status_rekonsiliasi','hash_sebelumnya','hash_event'];
var NRR_B_FIELDS_=['jumlahLaporanDisetujui','poinProd','poinTU','persenProd','persenTU','maxProd','maxTU','rpProd','rpTU','rpTotal'];

function nrbNeed_(ok,code){nrV10Require_(ok,code);}
function nrbEq_(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function nrbPack_(r){return r.map(function(v){return v instanceof Date?{date:v.getTime()}:v;});}
function nrbUnpack_(r){return r.map(function(v){return v&&typeof v==='object'&&Object.keys(v).length===1&&typeof v.date==='number'?new Date(v.date):v;});}
function nrbSafeRow_(r){
  nrbNeed_(r.length===34&&r.every(function(v){
    return (typeof v==='string'&&!/^[\s]*[=]/.test(v))||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v))||(v instanceof Date&&Number.isFinite(v.getTime()));
  }),'NRB_CELL_UNSAFE');
}
function nrbEnv_(actor){
  var p=PropertiesService.getScriptProperties(),auth;
  try{auth=JSON.parse(p.getProperty(NRR_B_AUTH_)||'null');}catch(e){nrbNeed_(false,'NRB_AUTH_INVALID');}
  nrbNeed_(auth&&auth.mode==='SANDBOX_ONLY'&&auth.acknowledge==='NO_DEPLOY_NO_PAYMENT_EXCLUSIVE_SANDBOX','NRB_SANDBOX_AUTH_REQUIRED');
  ['spreadsheetId','scriptId','backupSpreadsheetId','productionSpreadsheetId'].forEach(function(k){nrbNeed_(typeof auth[k]==='string'&&/^[A-Za-z0-9_-]{10,}$/.test(auth[k]),'NRB_AUTH_ID_INVALID');});
  nrbNeed_(auth.spreadsheetId!==auth.productionSpreadsheetId&&auth.backupSpreadsheetId!==auth.productionSpreadsheetId&&auth.backupSpreadsheetId!==auth.spreadsheetId,'NRB_TARGET_COLLISION');
  var ss=SpreadsheetApp.getActiveSpreadsheet();
  nrbNeed_(ss&&ss.getId()===auth.spreadsheetId&&p.getProperty('SPREADSHEET_ID')===auth.spreadsheetId&&ScriptApp.getScriptId()===auth.scriptId&&getSS_().getId()===auth.spreadsheetId,'NRB_WRONG_BOUND_TARGET');
  nrbNeed_(/^SANDBOX\b/.test(ss.getName())&&!/\bBACKUP\b/i.test(ss.getName()),'NRB_TARGET_NAME_INVALID');
  nrbNeed_(ScriptApp.getProjectTriggers().length===0,'NRB_TRIGGERS_PRESENT');
  nrbNeed_(Utilities.formatDate(new Date(),ss.getSpreadsheetTimeZone(),'Z')==='+0700'&&Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'Z')==='+0700','NRB_TIMEZONE');
  return {actor:'maintainer:'+actor.email,ss:ss,p:p,auth:auth};
}
function nrbSheet_(env){var s=env.ss.getSheetByName('Rekap_Tunjangan_Bulanan');nrbNeed_(!!s&&s.getLastColumn()===34,'NRB_REKAP_SCHEMA');return s;}
function nrbNoFormulas_(sh,row,count){
  nrbNeed_(sh.getRange(row,1,count,34).getFormulas().every(function(r){return r.every(function(f){return f==='';});}),'NRB_FORMULA_PRESENT');
}
function nrbOtherProps_(env){
  var a=env.auth;return [a.spreadsheetId,a.scriptId,a.backupSpreadsheetId,a.productionSpreadsheetId,a.acknowledge];
}
function nrbPreflight_(env){
  nrbNeed_(!env.ss.getSheetByName(NRR_B_JOURNAL_),'NRB_JOURNAL_ALREADY_EXISTS');
  var sh=nrbSheet_(env),s=nrV10Snapshot_(env.ss),fingerprint=nrV10SnapshotHash_(s);
  var v=nrV10Preview_();
  nrbNeed_(v.valid===true&&v.dataDiubah===false&&v.siapEksekusi===false,'NRB_BATCH_A_NOT_VALID');
  nrbNeed_(v.cutoff.metaSesuai===false&&v.cutoff.validasiResmi&&v.cutoff.inputSesuai&&v.cutoff.inputOktoberSesuai,'NRB_EXPECTED_HISTORICAL_STATE_REQUIRED');
  nrbNeed_(fingerprint===nrV10SnapshotHash_(nrV10Snapshot_(env.ss)),'NRB_SNAPSHOT_DRIFT');
  var C=SHEET_COLUMNS.REKAP_TUNJANGAN_BULANAN,old=[];
  s.rows.slice(1).forEach(function(r,i){
    if(String(r[C.BATCH_ID])===v.batch.november.id){
      nrbNeed_(r[C.IS_ACTIVE]===true&&r[C.STATUS_REKAP]===TUNJANGAN_STATUS.DRAFT,'NRB_OLD_BATCH_NOT_PURE_DRAFT');
      nrbSafeRow_(r);old.push({index:i+1,row:r});
    }
  });
  nrbNeed_(old.length===v.corrected.length&&old.length>0&&old.every(function(x,i){return x.index===old[0].index+i;}),'NRB_BATCH_NOT_CONTIGUOUS');
  nrbNoFormulas_(sh,old[0].index+1,old.length);
  nrbNeed_(sh.getMaxRows()>=s.rows.length+old.length,'NRB_ADD_EMPTY_ROWS_IN_SANDBOX');
  // A separate native Sheets copy must already exist. Compare core snapshot
  // (not a full Drive backup attestation, and not a backup of script properties).
  var backup=SpreadsheetApp.openById(env.auth.backupSpreadsheetId);
  nrbNeed_(backup.getId()===env.auth.backupSpreadsheetId&&/^SANDBOX\b/.test(backup.getName())&&/\bBACKUP\b/i.test(backup.getName()),'NRB_BACKUP_NAME_INVALID');
  nrbNeed_(nrV10SnapshotHash_(nrV10Snapshot_(backup))===fingerprint,'NRB_BACKUP_CORE_MISMATCH');
  nrbNeed_(fingerprint===nrV10SnapshotHash_(nrV10Snapshot_(env.ss)),'NRB_SNAPSHOT_DRIFT');
  var digest=nrV10Hash_([NRR_B_VERSION_,nrbOtherProps_(env),fingerprint,v.batch.november.id]);
  return {snap:s,old:old,preview:v,hash:fingerprint,confirm:'NRR_SANDBOX_EXECUTE:'+digest};
}
function nrbPlan_(env,pre,id,now){
  var C=SHEET_COLUMNS.REKAP_TUNJANGAN_BULANAN,items=Object.create(null),reg=[],after=[];
  pre.preview.corrected.forEach(function(x){nrbNeed_(!items[x.idUser],'NRB_DUPLICATE_CANDIDATE');items[x.idUser]=x;});
  nrbNeed_(!pre.snap.rows.slice(1).some(function(r){return String(r[C.BATCH_ID])===id;}),'NRB_BATCH_ID_COLLISION');
  var d=nrV10Diagnostics_(pre.snap.config),w=d.window;
  pre.old.forEach(function(o){
    var r=o.row.slice(),key=normalizeId_(r[C.ID_USER]),x=items[key];
    nrbNeed_(x&&x.jabatan===String(r[C.JABATAN]),'NRB_CANDIDATE_IDENTITY');
    delete items[key];
    NRR_B_FIELDS_.forEach(function(f,i){r[5+i]=nrV10Num_(x[f]);});
    r[C.STATUS_REKAP]=TUNJANGAN_STATUS.DRAFT;
    for(var j=16;j<=27;j++)r[j]='';
    r[C.CATATAN_CARIK]='NRR SANDBOX ONLY - BUKAN DOKUMEN PENCAIRAN';
    r[C.DIBUAT_OLEH]='NRR SANDBOX';r[C.DIBUAT_PADA]=now;
    r[C.BATCH_ID]=id;r[C.IS_ACTIVE]=false;
    r[C.LABEL_PEMBAYARAN]=w.labelPembayaran;
    r[C.TANGGAL_MULAI_PERIODE]=new Date(w.start.getTime());
    r[C.TANGGAL_AKHIR_PERIODE]=new Date(w.tanggalAkhirPeriode+'T00:00:00+07:00');
    r[C.TANGGAL_CUTOFF]=new Date(d.novMs);
    nrbSafeRow_(r);after.push(nrbPack_(r));
    reg.push({id:key,awal:o.row[C.RP_TOTAL],koreksi:x.rpTotal,selisih:Number(o.row[C.RP_TOTAL])-x.rpTotal});
  });
  nrbNeed_(!Object.keys(items).length,'NRB_CANDIDATE_IDENTITY');
  var meta=JSON.stringify({periode:NR_V10_PERIOD_,tanggalMulaiPeriode:w.tanggalMulaiPeriode,tanggalAkhirPeriode:w.tanggalAkhirPeriode,tanggalCutoff:w.tanggalCutoff,jamCutoff:w.jamCutoff,labelPembayaran:w.labelPembayaran});
  nrbNeed_(typeof pre.snap.config[NRR_B_META_]==='string'&&pre.snap.config[NRR_B_META_]!==meta,'NRB_META_INVALID');
  return {version:NRR_B_VERSION_,scope:'SANDBOX_ONLY',target:env.auth.spreadsheetId,script:env.auth.scriptId,backup:env.auth.backupSpreadsheetId,tx:id,
    baseHash:pre.hash,baseLength:pre.snap.rows.length,oldStart:pre.old[0].index+1,old:pre.old.map(function(x){return nrbPack_(x.row);}),
    candidate:after,oldMeta:pre.snap.config[NRR_B_META_],newMeta:meta,oldBatch:pre.preview.batch.november.id,register:reg,
    correctedRowsHash:nrV10RowHash_(pre.preview.corrected),asOf:nrV10Time_(pre.old[0].row[C.DIBUAT_PADA])};
}
function nrbEvent_(seq,tx,event,actor,payload,prev,reg){
  var row=[seq,tx,event,'T:'+new Date().toISOString(),actor,JSON.stringify(payload||{}),
    reg?'ID:'+reg.id:'',reg?reg.awal:'',reg?reg.koreksi:'',reg?reg.selisih:'','',reg?'BELUM_DIVERIFIKASI':'',prev];
  nrbNeed_(row[5].length<45000,'NRB_JOURNAL_PAYLOAD_TOO_LARGE');
  row.push('H:'+nrV10Hash_(row));return row;
}
function nrbJournal_(env){
  var sh=env.ss.getSheetByName(NRR_B_JOURNAL_);
  nrbNeed_(sh&&sh.getLastColumn()===NRR_B_HEADERS_.length&&sh.getLastRow()>1,'NRB_JOURNAL_INCOMPLETE');
  var rows=sh.getRange(1,1,sh.getLastRow(),NRR_B_HEADERS_.length).getValues();
  nrbNeed_(nrbEq_(rows[0],NRR_B_HEADERS_),'NRB_JOURNAL_HEADER');
  var prev='GENESIS',tx=rows[1][1];
  rows.slice(1).forEach(function(r,i){
    nrbNeed_(r[0]===i+1&&r[1]===tx&&r[12]===prev&&r[13]==='H:'+nrV10Hash_(r.slice(0,13)),'NRB_JOURNAL_INTEGRITY');
    prev=r[13];
  });
  nrbNeed_(rows[1][2]==='PREPARED','NRB_JOURNAL_INCOMPLETE');
  var plan=JSON.parse(rows[1][5]);
  nrbNeed_(plan.tx===tx&&plan.version===NRR_B_VERSION_&&plan.scope==='SANDBOX_ONLY'&&plan.target===env.auth.spreadsheetId&&plan.script===env.auth.scriptId&&plan.backup===env.auth.backupSpreadsheetId,'NRB_JOURNAL_TARGET');
  nrbNeed_(Array.isArray(plan.old)&&plan.old.length>0&&plan.old.length===plan.candidate.length&&plan.register.length===plan.old.length,'NRB_JOURNAL_PLAN');
  nrbNeed_(rows.length>=plan.register.length+3,'NRB_JOURNAL_INCOMPLETE');
  plan.register.forEach(function(x,i){
    var r=rows[i+2];nrbNeed_(r[2]==='REGISTER'&&nrbEq_(r.slice(6,12),['ID:'+x.id,x.awal,x.koreksi,x.selisih,'','BELUM_DIVERIFIKASI']),'NRB_REGISTER_INTEGRITY');
  });
  nrbNeed_(rows[plan.register.length+2][2]==='READY','NRB_JOURNAL_INCOMPLETE');
  var phase=rows[rows.length-1][2];
  return {sh:sh,plan:plan,phase:phase,seq:rows.length-1,prev:prev};
}
function nrbInitJournal_(env,plan){
  var rows=[NRR_B_HEADERS_],prev='GENESIS';
  function add(type,payload,reg){var r=nrbEvent_(rows.length,plan.tx,type,env.actor,payload,prev,reg);prev=r[13];rows.push(r);}
  add('PREPARED',plan);plan.register.forEach(function(r){add('REGISTER',{},r);});add('READY',{backupVerified:true});
  nrbNeed_(!env.ss.getSheetByName(NRR_B_JOURNAL_),'NRB_JOURNAL_ALREADY_EXISTS');
  var sh=env.ss.insertSheet(NRR_B_JOURNAL_);
  sh.getRange(1,1,rows.length,NRR_B_HEADERS_.length).setValues(rows);
  SpreadsheetApp.flush();
  var j=nrbJournal_(env);nrbNeed_(j.phase==='READY'&&nrbEq_(j.plan,plan),'NRB_JOURNAL_VERIFY');return j;
}
function nrbAppend_(env,type,payload){
  var j=nrbJournal_(env),row=nrbEvent_(j.seq+1,j.plan.tx,type,env.actor,payload,j.prev);
  j.sh.getRange(j.seq+2,1,1,NRR_B_HEADERS_.length).setValues([row]);SpreadsheetApp.flush();
  var next=nrbJournal_(env);nrbNeed_(next.prev===row[13]&&next.phase===type,'NRB_EVENT_VERIFY');return next;
}
// Inspect the actual state, not merely the last event (writes may fail after applying).
// Only the planned rows, flags and one metadata property may differ from the original.
function nrbInspect_(env,plan){
  var s=nrV10Snapshot_(env.ss),C=SHEET_COLUMNS.REKAP_TUNJANGAN_BULANAN,sh=nrbSheet_(env);
  nrbNeed_(s.rows.length>=plan.baseLength&&s.rows.length<=plan.baseLength+plan.candidate.length,'NRB_UNEXPECTED_ROW_COUNT');
  var count=s.rows.length-plan.baseLength,oldFlags=[],newFlags=[],restored=s.rows.slice(0,plan.baseLength).map(function(r){return r.slice();});
  nrbNoFormulas_(sh,plan.oldStart,plan.old.length);
  if(count)nrbNoFormulas_(sh,plan.baseLength+1,count);
  function checkRow(actual,packed,flags){
    var want=nrbUnpack_(packed),copy=actual.slice(),flag=copy[C.IS_ACTIVE];
    nrbNeed_(typeof flag==='boolean','NRB_FLAG_INVALID');
    flags.push(flag);copy[C.IS_ACTIVE]=want[C.IS_ACTIVE];
    nrbNeed_(nrbEq_(nrbPack_(copy),packed),'NRB_ROW_DRIFT');
  }
  plan.old.forEach(function(r,i){var index=plan.oldStart-1+i;checkRow(s.rows[index],r,oldFlags);restored[index]=nrbUnpack_(r);});
  for(var i=0;i<count;i++)checkRow(s.rows[plan.baseLength+i],plan.candidate[i],newFlags);
  var current=s.config[NRR_B_META_];
  nrbNeed_(current===plan.oldMeta||current===plan.newMeta,'NRB_META_DRIFT');
  var cfg=Object.assign({},s.config);cfg[NRR_B_META_]=plan.oldMeta;
  nrbNeed_(nrV10SnapshotHash_(Object.assign({},s,{rows:restored,config:cfg}))===plan.baseHash,'NRB_UNRELATED_DRIFT');
  return {snap:s,count:count,oldFlags:oldFlags,newFlags:newFlags,meta:current};
}
function nrbFlags_(env,start,count,flag){
  if(count)nrbSheet_(env).getRange(start,SHEET_COLUMNS.REKAP_TUNJANGAN_BULANAN.IS_ACTIVE+1,count,1).setValues(Array.from({length:count},function(){return [flag];}));
  SpreadsheetApp.flush();
}
function nrbMeta_(env,raw){env.p.setProperty(NRR_B_META_,raw);invalidasiRuntimeCutoffTunjangan_();}
function nrbPost_(env,plan){
  var a=nrbInspect_(env,plan);
  nrbNeed_(a.count===plan.candidate.length&&a.oldFlags.every(function(x){return !x;})&&a.newFlags.every(function(x){return x;})&&a.meta===plan.newMeta,'NRB_POST_STATE');
  var d=nrV10Diagnostics_(a.snap.config),baseline=nrV10Baseline_(a.snap.config),batch=nrV10Active_(a.snap.rows,NR_V10_PERIOD_);
  nrbNeed_(d.metadata.valid&&batch.batchId===plan.tx&&batch.status===TUNJANGAN_STATUS.DRAFT&&!batch.financialRecorded&&nrV10RowHash_(batch.items)===plan.correctedRowsHash,'NRB_POST_BATCH');
  var projection=nrV10Project_({employees:a.snap.employees,reports:a.snap.reports,reportCounts:nrV10ReportCounts_(a.snap.reports),master:bangunMasterTarifV03_(a.snap.master,env.ss.getId())},d.window,nrV10Context_(a.snap.config,NR_V10_PERIOD_,d.window),plan.asOf);
  nrbNeed_(projection.afterSnapshot===0&&nrV10Compare_(batch.items,projection.items).match&&nrV10IdHash_(projection.evidence)===baseline.correctedIdHash&&nrV10RowHash_(projection.items)===baseline.correctedRowsHash,'NRB_POST_RECONSTRUCTION');
  nrbNeed_(nrV10SnapshotHash_(a.snap)===nrV10SnapshotHash_(nrV10Snapshot_(env.ss)),'NRB_POST_DRIFT');
  return {valid:true,total:batch.items.length};
}
function nrbRollbackInternal_(env){
  var j=nrbJournal_(env),plan=j.plan;
  if(j.phase==='ROLLED_BACK'){
    var done=nrbInspect_(env,plan);
    nrbNeed_(done.oldFlags.every(Boolean)&&done.newFlags.every(function(x){return !x;})&&done.meta===plan.oldMeta,'NRB_ROLLBACK_STATE');
    return {status:'ALREADY_ROLLED_BACK',valid:true,tx:plan.tx};
  }
  var a=nrbInspect_(env,plan);
  nrbAppend_(env,'ROLLBACK_STARTED',{});
  // Disable correction before restoring original; never delete rows.
  nrbFlags_(env,plan.baseLength+1,a.count,false);
  a=nrbInspect_(env,plan);nrbNeed_(a.newFlags.every(function(x){return !x;}),'NRB_ROLLBACK_NEW_ACTIVE');
  nrbFlags_(env,plan.oldStart,plan.old.length,true);
  nrbMeta_(env,plan.oldMeta);
  a=nrbInspect_(env,plan);
  nrbNeed_(a.oldFlags.every(Boolean)&&a.newFlags.every(function(x){return !x;})&&a.meta===plan.oldMeta,'NRB_ROLLBACK_STATE');
  nrbAppend_(env,'ROLLED_BACK',{historicalRowsPreserved:true});
  return {status:'ROLLED_BACK',valid:true,tx:plan.tx,dataSandboxDiubah:true,pembayaranDicatat:false};
}
function nrbExecute_(env){
  var pre=nrbPreflight_(env);
  nrbNeed_(env.p.getProperty(NRR_B_CONFIRM_)===pre.confirm,'NRB_EXECUTE_CONFIRMATION_REQUIRED');
  var plan=nrbPlan_(env,pre,buatBatchIdTunjangan_(NR_V10_PERIOD_),new Date());
  nrbNeed_(nrV10SnapshotHash_(nrV10Snapshot_(env.ss))===plan.baseHash,'NRB_SNAPSHOT_DRIFT');
  // Durable journal plus verified independent core backup before touching rekap/meta.
  nrbInitJournal_(env,plan);
  try{
    var a=nrbInspect_(env,plan);nrbNeed_(!a.count&&a.oldFlags.every(Boolean)&&a.meta===plan.oldMeta,'NRB_PRE_WRITE_STATE');
    nrbSheet_(env).getRange(plan.baseLength+1,1,plan.candidate.length,34).setValues(plan.candidate.map(nrbUnpack_));
    SpreadsheetApp.flush();
    a=nrbInspect_(env,plan);nrbNeed_(a.count===plan.candidate.length&&a.newFlags.every(function(x){return !x;})&&a.oldFlags.every(Boolean),'NRB_STAGE_VERIFY');
    nrbAppend_(env,'CANDIDATE_STAGED',{});
    nrbFlags_(env,plan.oldStart,plan.old.length,false);
    a=nrbInspect_(env,plan);nrbNeed_(a.oldFlags.every(function(x){return !x;})&&a.newFlags.every(function(x){return !x;}),'NRB_OLD_DEACTIVATION');
    nrbAppend_(env,'OLD_INACTIVE',{});
    nrbMeta_(env,plan.newMeta);nrbAppend_(env,'META_SYNC',{});
    a=nrbInspect_(env,plan);nrbNeed_(a.meta===plan.newMeta&&a.oldFlags.every(function(x){return !x;})&&a.newFlags.every(function(x){return !x;}),'NRB_PRE_ACTIVATION');
    nrbFlags_(env,plan.baseLength+1,plan.candidate.length,true);
    nrbAppend_(env,'CANDIDATE_ACTIVE',{});
    nrbPost_(env,plan);
    nrbAppend_(env,'COMMITTED',{postValidation:true,pembayaranDicatat:false});
    return {status:'COMMITTED',valid:true,tx:plan.tx,dataSandboxDiubah:true,pembayaranDicatat:false,produksiDiizinkan:false};
  }catch(e){
    var original=e&&e.nrCode||'NRB_WRITE_OR_RUNTIME_ERROR';
    try{
      var j=nrbJournal_(env);
      if(j.phase==='COMMITTED'){nrbPost_(env,j.plan);return {status:'COMMITTED',valid:true,tx:plan.tx,pembayaranDicatat:false,produksiDiizinkan:false};}
      var rb=nrbRollbackInternal_(env);rb.valid=false;rb.kode=original;return rb;
    }catch(rollbackError){
      // A partial/ambiguous state is never overwritten. Preserve journal for manual review.
      try{nrbAppend_(env,'ROLLBACK_BLOCKED',{code:rollbackError.nrCode||'NRB_ROLLBACK_ERROR'});}catch(ignore){}
      return {status:'MANUAL_REVIEW_REQUIRED',valid:false,tx:plan.tx,kode:original,rollbackCode:rollbackError.nrCode||'NRB_ROLLBACK_ERROR',dataSandboxDiubah:null,pembayaranDicatat:false,produksiDiizinkan:false};
    }
  }
}
function nrbRun_(kind){
  var actor=pastikanMaintainerPortal3B0_('NRR_B_'+kind),lock=LockService.getScriptLock(),acquired=false,result;
  try{
    acquired=lock.tryLock(10000);nrbNeed_(acquired,'NRB_LOCK_BUSY');
    var env=nrbEnv_(actor);
    if(kind==='PREFLIGHT'){
      var pre=nrbPreflight_(env);result={valid:true,status:'PREFLIGHT_OK',confirmation:pre.confirm,metrics:pre.preview.metrics,dataSandboxDiubah:false,produksiDiizinkan:false};
    }else if(kind==='EXECUTE'){result=nrbExecute_(env);}
    else{
      var j=nrbJournal_(env),p=j.plan;
      if(kind==='ROLLBACK'){
        nrbNeed_(env.p.getProperty(NRR_B_CONFIRM_)==='NRR_SANDBOX_ROLLBACK:'+p.tx,'NRB_ROLLBACK_CONFIRMATION_REQUIRED');
        result=nrbRollbackInternal_(env);
      }else if(kind==='POST'){
        nrbNeed_(j.phase==='COMMITTED','NRB_NOT_COMMITTED');result=nrbPost_(env,p);result.status='POST_VALIDATION_OK';result.dataSandboxDiubah=false;
      }else{
        var a=nrbInspect_(env,p);result={valid:true,status:j.phase,tx:p.tx,oldActive:a.oldFlags.filter(Boolean).length,newActive:a.newFlags.filter(Boolean).length,newRows:a.count,metaCorrected:a.meta===p.newMeta,rollbackConfirmation:'NRR_SANDBOX_ROLLBACK:'+p.tx,dataSandboxDiubah:false};
      }
    }
  }catch(e){result={valid:false,status:'STOP',kode:e.nrCode||'NRB_RUNTIME_CHECK_JOURNAL',dataSandboxDiubah:kind==='EXECUTE'||kind==='ROLLBACK'?null:false};}
  finally{if(acquired)lock.releaseLock();}
  result.produksiDiizinkan=false;result.pembayaranDicatat=false;Logger.log(JSON.stringify(result));return result;
}
function preflightEksekusiPemulihanNovember2026(){return nrbRun_('PREFLIGHT');}
function eksekusiPemulihanNovember2026Sandbox(){return nrbRun_('EXECUTE');}
function statusPemulihanNovember2026Sandbox(){return nrbRun_('STATUS');}
function validasiHasilPemulihanNovember2026Sandbox(){return nrbRun_('POST');}
function rollbackPemulihanNovember2026Sandbox(){return nrbRun_('ROLLBACK');}
function nrbSelfTest_(){
  var a=[],check=function(n,v){a.push({name:n,lulus:!!v});};
  var r=Array(34).fill('');r[20]=new Date('2026-12-01T00:00:00Z');r[29]=true;
  check('typed date roundtrip',nrbEq_(nrbPack_(nrbUnpack_(nrbPack_(r))),nrbPack_(r)));
  try{nrbSafeRow_(r);check('valid row',true);}catch(e){check('valid row',false);}
  r[2]='=1+1';try{nrbSafeRow_(r);check('formula blocked',false);}catch(e){check('formula blocked',true);}
  var row=nrbEvent_(1,'SYN','REGISTER','maintainer:test@example.invalid',{},'GENESIS',{id:'SYN-A',awal:100,koreksi:60,selisih:40});
  check('register no assumed actual',row[10]===''&&row[11]==='BELUM_DIVERIFIKASI');
  check('hash chain',row[13]==='H:'+nrV10Hash_(row.slice(0,13)));
  row[8]=61;check('tamper detected',row[13]!=='H:'+nrV10Hash_(row.slice(0,13)));
  return {version:NRR_B_VERSION_,lulus:a.filter(function(x){return x.lulus;}).length,gagal:a.filter(function(x){return !x.lulus;}).length,checks:a,dataSandboxDiubah:false};
}
function ujiEksekusiPemulihanNovember2026Sandbox(){
  pastikanMaintainerPortal3B0_('NRR_B_SELFTEST');var r=nrbSelfTest_();Logger.log(JSON.stringify(r));return r;
}
