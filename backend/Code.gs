/** Reading Life teacher application. All callable operations require a verified user. */
const TABLES = {
  Books:['id','grade','title','theme','status'],
  Materials:['id','bookId','name','type','fileId','status'],
  Teachers:['email','name','role','status'],
  Submissions:['id','created','year','grade','class','bookId','title','fileId','teacher','status','preview','consent','notes','reviewedBy','reviewedAt'],
  Audit:['time','actor','action','target','detail'],
  Settings:['key','value']
};
function doGet(e) {
  const params=e.parameter||{};
  if(params.action==='pageView')return pageViewResponse_(params.callback);
  const t=HtmlService.createTemplateFromFile('App');
  t.initial=JSON.stringify({view:String((e.parameter||{}).view||'home'),book:String((e.parameter||{}).book||'')}).replace(/</g,'\\u003c');
  return t.evaluate().setTitle('建功國小｜閱讀生命教師專區').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function db_(){return SpreadsheetApp.openById(CONFIG.sheetId);}
function sheet_(name){if(!TABLES[name])throw Error('資料表錯誤');const s=db_().getSheetByName(name);if(!s)throw Error('缺少資料表 '+name);return s;}
function rows_(name){
  const s=sheet_(name), n=s.getLastRow();
  if(n<2)return [];
  return s.getRange(2,1,n-1,TABLES[name].length).getDisplayValues().filter(r=>r[0]).map(r=>Object.fromEntries(TABLES[name].map((k,i)=>[k,r[i]||''])));
}
function append_(name,obj){
  const s=sheet_(name);
  // Prefix formula-like text to avoid interpreting user input as a formula.
  s.appendRow(TABLES[name].map(k=>safeCell_(obj[k]??'')));
}
function safeCell_(v){return typeof v==='string' && /^[=+\-@\t\r]/.test(v) ? "'"+v : v;}
function update_(name,key,val,patch){
  const s=sheet_(name), all=s.getDataRange().getDisplayValues(), head=TABLES[name];
  const col=head.indexOf(key), i=all.findIndex((r,j)=>j>0&&r[col]===String(val));
  if(i<1)throw Error('找不到資料');
  Object.keys(patch).forEach(k=>{const c=head.indexOf(k);if(c<0)throw Error('欄位錯誤');s.getRange(i+1,c+1).setValue(safeCell_(patch[k]));});
}
function stamp_(){return Utilities.formatDate(new Date(),'Asia/Taipei','yyyy-MM-dd HH:mm:ss');}
function audit_(who,action,target,detail){append_('Audit',{time:stamp_(),actor:who.email,action,target,detail:detail||''});}
function auth_(admin){
  const email=String(Session.getActiveUser().getEmail()||'').toLowerCase();
  if(!email || !email.endsWith('@'+CONFIG.domain))throw Error('無法驗證學校帳號。請使用已授權的校內教師帳號登入。');
  const u=rows_('Teachers').find(x=>x.email.toLowerCase()===email&&x.status==='active'&&['teacher','admin'].includes(x.role));
  if(!u || (admin&&u.role!=='admin'))throw Error('此帳號尚未取得所需權限，請洽教務處。');
  return u;
}
function setting_(key,def){return rows_('Settings').find(x=>x.key===key)?.value||def;}
function bootstrap(){
  const u=auth_(false);
  const books=rows_('Books').filter(b=>b.status==='active');
  const ids=new Set(books.map(b=>b.id));
  const materials=rows_('Materials').filter(m=>m.status==='active'&&ids.has(m.bookId)).map(m=>({id:m.id,bookId:m.bookId,name:m.name,type:m.type,url:'https://drive.google.com/open?id='+encodeURIComponent(m.fileId)}));
  const submissions=rows_('Submissions').filter(s=>s.status==='approved'||s.teacher===u.email||u.role==='admin').map(s=>({...s,fileId:undefined,url:'https://drive.google.com/open?id='+encodeURIComponent(s.fileId)}));
  return {user:u,books,adminBooks:u.role==='admin'?rows_('Books'):[],materials,submissions,year:setting_('academicYear','115'),limitMB:Math.min(8,Math.max(1,Number(setting_('上傳上限MB','8'))||8)),teachers:u.role==='admin'?rows_('Teachers'):[]};
}
function text_(v,max,label,required=true){
  const s=String(v||'').trim();
  if((required&&!s)||s.length>max||/[\u0000-\u0008]/.test(s))throw Error(label+'格式或長度不正確');
  return s;
}
function uploadSubmission(p){
  const u=auth_(false);
  if(!p||p.consent!==true)throw Error('請先確認作品可供校內教學使用');
  const book=rows_('Books').find(b=>b.id===p.bookId&&b.status==='active');
  if(!book)throw Error('請選擇有效書目');
  const year=text_(p.year,3,'學年度'), cls=text_(p.class,3,'班級'), title=text_(p.title,80,'作品名稱');
  if(!/^\d{3}$/.test(year)||Number(year)<100||Number(year)>200)throw Error('學年度格式錯誤');
  if(!/^[1-6]\d{2}$/.test(cls)||Number(cls[0])!==Number(book.grade))throw Error('班級須為三碼且與書目年級一致');
  const notes=text_(p.notes,500,'說明',false);
  const b64=String(p.pdf||''), limit=Math.min(8,Math.max(1,Number(setting_('上傳上限MB','8'))||8))*1024*1024;
  if(b64.length>Math.ceil(limit/3)*4+4||!/^[-A-Za-z0-9+/=]+$/.test(b64))throw Error('PDF 大小超過限制或格式錯誤');
  const bytes=Utilities.base64Decode(b64);
  if(bytes.length>limit||bytes.length<8||String.fromCharCode(...bytes.slice(0,5).map(x=>x&255))!=='%PDF-')throw Error('請上傳有效的 PDF');
  const preview=String(p.preview||'');
  if(preview && (preview.length>30000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(preview)))throw Error('預覽圖格式錯誤');
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  let file;
  try {
    const root=DriveApp.getFolderById(CONFIG.workFolderId);
    const yf=folder_(root,year+'學年度'), gf=folder_(yf,'G'+book.grade);
    const id=Utilities.getUuid(), filename=year+'-'+cls+'-'+book.title.replace(/[\\/:*?"<>|]/g,'_')+'-'+id.slice(0,8)+'.pdf';
    file=gf.createFile(Utilities.newBlob(bytes,'application/pdf',filename));
    const entry={id,created:stamp_(),year,grade:book.grade,class:cls,bookId:book.id,title,fileId:file.getId(),teacher:u.email,status:'pending',preview,consent:'yes',notes,reviewedBy:'',reviewedAt:''};
    append_('Submissions',entry);
    audit_(u,'upload',id,'PDF');
    return {id,status:'pending'};
  } catch(e) {
    // If the sheet record was not written, retain the file for recovery and log its ID.
    if(file)console.error('Upload requires reconciliation: '+file.getId());
    throw e;
  } finally {lock.releaseLock();}
}
function folder_(parent,name){const it=parent.getFoldersByName(name);return it.hasNext()?it.next():parent.createFolder(name);}
function reviewSubmission(id,status){
  const u=auth_(true);
  if(!['approved','returned','withdrawn'].includes(status))throw Error('狀態錯誤');
  update_('Submissions','id',id,{status,reviewedBy:u.email,reviewedAt:stamp_()});
  audit_(u,'review',id,status);return true;
}
function withdrawSubmission(id){
  const u=auth_(false), s=rows_('Submissions').find(x=>x.id===id);
  if(!s || s.teacher!==u.email)throw Error('僅能撤回自己的投稿');
  update_('Submissions','id',id,{status:'withdrawn',reviewedBy:u.email,reviewedAt:stamp_()});
  audit_(u,'withdraw',id,'');return true;
}
function saveBook(p){
  const u=auth_(true), title=text_(p.title,100,'書名'), theme=text_(p.theme,100,'主題',false), grade=Number(p.grade);
  if(!Number.isInteger(grade)||grade<1||grade>6)throw Error('年級錯誤');
  const status=p.status==='inactive'?'inactive':'active';
  const id=p.id?text_(p.id,40,'編號'):'B-'+Utilities.getUuid().slice(0,12);
  const obj={id,grade,title,theme,status};
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{if(p.id)update_('Books','id',id,obj);else append_('Books',obj);audit_(u,'book',id,title);}finally{lock.releaseLock();}
  return id;
}
function addMaterial(p){
  const u=auth_(true), name=text_(p.name,150,'教材名稱'), bookId=text_(p.bookId,40,'書目');
  if(!rows_('Books').some(b=>b.id===bookId&&b.status==='active'))throw Error('書目不存在');
  if(!['教案','簡報','學習單','參考答案','影片','延伸資料'].includes(p.type))throw Error('教材類型錯誤');
  const raw=text_(p.fileId,300,'Drive 連結');
  const match=raw.match(/^[A-Za-z0-9_-]{15,}$/)||raw.match(/\/d\/([A-Za-z0-9_-]{15,})/)||raw.match(/[?&]id=([A-Za-z0-9_-]{15,})/);
  if(!match)throw Error('請輸入 Drive 檔案連結或 ID');
  const fileId=match[1]||match[0];DriveApp.getFileById(fileId).getName();
  const id='M-'+Utilities.getUuid().slice(0,12);
  append_('Materials',{id,bookId,name,type:p.type,fileId,status:'active'});
  audit_(u,'material-add',id,name);return id;
}
function archiveMaterial(id){const u=auth_(true);update_('Materials','id',id,{status:'inactive'});audit_(u,'material-archive',id,'');return true;}
function saveTeacher(p){
  const u=auth_(true), email=text_(p.email,150,'電子郵件').toLowerCase(), name=text_(p.name,60,'姓名');
  if(!/^[^\s@]+@[^\s@]+$/.test(email)||!email.endsWith('@'+CONFIG.domain))throw Error('請輸入校內帳號');
  if(!['teacher','admin'].includes(p.role)||!['active','inactive'].includes(p.status))throw Error('角色或狀態錯誤');
  if(email===u.email&&(p.role!=='admin'||p.status!=='active'))throw Error('不可停用或降級目前管理者');
  const obj={email,name,role:p.role,status:p.status};
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{if(rows_('Teachers').some(t=>t.email===email))update_('Teachers','email',email,obj);else append_('Teachers',obj);audit_(u,'teacher',email,p.role+'/'+p.status);}finally{lock.releaseLock();}
  return true;
}

function pageViewResponse_(callback){
  if(callback!=='readingLifeCount')return ContentService.createTextOutput('/* invalid callback */').setMimeType(ContentService.MimeType.JAVASCRIPT);
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  let count;
  try{
    const props=PropertiesService.getScriptProperties();
    count=(Number(props.getProperty('publicPageViews'))||0)+1;
    props.setProperty('publicPageViews',String(count));
  }finally{lock.releaseLock();}
  return ContentService.createTextOutput('readingLifeCount('+JSON.stringify({count})+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}
