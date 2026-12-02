import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('..', import.meta.url));
test('重新导出题库保留图片与缺图说明', () => {
const temp=mkdtempSync(path.join(tmpdir(),'ruankao-export-'));
try {
 const app=path.join(temp,'app');const source=path.join(temp,'ruankao_architect_bank/bank');
 mkdirSync(path.join(app,'scripts'),{recursive:true});mkdirSync(path.join(app,'data'));mkdirSync(source,{recursive:true});
 copyFileSync(root+'/scripts/export_app_data.mjs',app+'/scripts/export_app_data.mjs');copyFileSync(root+'/data/question-images.json',app+'/data/question-images.json');
 const bank=JSON.parse(readFileSync(root+'/data/bank.json'));
 writeFileSync(source+'/manifest.json',JSON.stringify(bank.manifest));
 for(const [group,file] of [['choices','choice'],['cases','case'],['essays','essay']]){
  const records=bank[group].map(q=>({...q,source_type:q.sourceType,question_no:q.questionNo,source_file:q.sourceFile,sub_questions:q.subQuestions,writing_points:q.writingPoints}));
  writeFileSync(source+'/'+file+'.jsonl',records.map(q=>JSON.stringify(q)).join('\n'));
 }
 execFileSync(process.execPath,[app+'/scripts/export_app_data.mjs']);
 const result=JSON.parse(readFileSync(app+'/data/bank.json'));
 for(const group of ['choices','cases','essays'])assert.deepEqual(result[group],bank[group]);
} finally {rmSync(temp,{recursive:true,force:true});}

});
