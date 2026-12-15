const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'../backend/Code.gs'),'utf8');
let email='admin@mail.jkes.tc.edu.tw',created=[];
const data={
 Books:[['id','grade','title','theme','status'],['G4-01','4','測試書目','主題','active']],
 Materials:[['id','bookId','name','type','fileId','status']],
 Teachers:[['email','name','role','status'],[email,'管理者','admin','active'],['teacher@mail.jkes.tc.edu.tw','教師','teacher','active']],
 Submissions:[['id','created','year','grade','class','bookId','title','fileId','teacher','status','preview','consent','notes','reviewedBy','reviewedAt']],
 Audit:[['time','actor','action','target','detail']],
 Settings:[['key','value'],['academicYear','115'],['上傳上限MB','8']]
};
function sheet(n){const a=data[n];return {
 getLastRow:()=>a.length,getRange:(r,c,rs,cs)=>({getDisplayValues:()=>a.slice(r-1,r-1+rs).map(x=>x.slice(c-1,c-1+cs)),setValue:v=>{a[r-1][c-1]=String(v)}}),
 getDataRange:()=>({getDisplayValues:()=>a.map(x=>x.map(String))}),appendRow:r=>a.push(r.map(String))
}}
const folder={getFoldersByName:()=>({hasNext:()=>false}),createFolder:()=>folder,createFile:blob=>{created.push(blob);return {getId:()=>'file-test-id'}}};
const ctx=vm.createContext({
 CONFIG:{sheetId:'test',workFolderId:'folder',domain:'mail.jkes.tc.edu.tw'},
 Session:{getActiveUser:()=>({getEmail:()=>email})},
 SpreadsheetApp:{openById:()=>({getSheetByName:sheet})},
 DriveApp:{getFolderById:()=>folder},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 Utilities:{formatDate:()=> '2026-12-15 18:00:00',getUuid:()=> '12345678-abcd-1234-abcd-123456789012',base64Decode:s=>[...Buffer.from(s,'base64')].map(n=>n>127?n-256:n),newBlob:(bytes,type,name)=>({bytes,type,name})},
 console
});
vm.runInContext(code,ctx);
email='outsider@example.com';assert.throws(()=>ctx.bootstrap());
email='teacher@mail.jkes.tc.edu.tw';assert.equal(ctx.bootstrap().user.role,'teacher');assert.throws(()=>ctx.saveTeacher({}));
assert.throws(()=>ctx.uploadSubmission({consent:true,bookId:'G4-01',year:'115',class:'301',title:'測試',pdf:'AAAA'}));
const pdf=Buffer.from('%PDF-1.4\n%%EOF').toString('base64');
const result=ctx.uploadSubmission({consent:true,bookId:'G4-01',year:'115',class:'401',title:'測試',pdf});
assert.equal(result.status,'pending');assert.equal(created.length,1);assert.equal(data.Submissions.length,2);
assert.throws(()=>ctx.reviewSubmission(result.id,'approved'));
email='admin@mail.jkes.tc.edu.tw';ctx.reviewSubmission(result.id,'approved');assert.equal(data.Submissions[1][9],'approved');
email='teacher@mail.jkes.tc.edu.tw';ctx.withdrawSubmission(result.id);assert.equal(data.Submissions[1][9],'withdrawn');
console.log('Authorization, validation, upload, review and withdrawal passed (mock services).');
