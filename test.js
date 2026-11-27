'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const {redact,demo,MAX_BYTES}=require('./core.js');
test('synthetic report preserves debugging context, removes bearer data',()=>{
 const r=redact(demo());assert.equal(r.tokens,2);assert.equal(r.fields,1);
 assert.ok(r.output.includes('timeout after 3000ms'));assert.ok(!r.output.includes('SYNTHETIC-DO-NOT-FUND'));assert.ok(!r.output.includes('eyJkZW1v'));
});
test('V3 base64url token with and without padding',()=>{
 for(const v of ['cashuAa-b_c0=','cashuAa-b_c0']){assert.equal(redact(v).output,'[REDACTED_CASHU_TOKEN_1]');}
});
test('V4, cashu URI and mixed-case percent escapes',()=>{
 for(const v of ['cashuBAQID','cashu:cashuBAQID==','cashu%3acashuBA%2fBB%3D','cashu%3AcashuBA%2FBB%3d']) assert.equal(redact(v).output,'[REDACTED_CASHU_TOKEN_1]');
});
test('preserves URL structure surrounding a token',()=>{
 assert.equal(redact('https://example.invalid/?token=cashuBAQID%3D&view=debug').output,'https://example.invalid/?token=[REDACTED_CASHU_TOKEN_1]&view=debug');
});
test('malformed candidates are removed without parsing',()=>assert.equal(redact('cashuAinvalid').tokens,1));
test('protocol words and cashubtc do not become false positive tokens',()=>{
 const s='Cashu wallet cashubtc cashuA cashuB NUT-00';assert.equal(redact(s).output,s);
});
test('multiple and repeated values are all removed',()=>{
 const r=redact('cashuBAA cashuBAA\n"cashuBAA"');assert.equal(r.tokens,3);assert.equal(r.output.includes('cashuBAA'),false);
});
test('quoted proof secret handles escaped quotes and backslashes',()=>{
 const s=JSON.stringify({amount:8,id:'0000000000000000',secret:'sensitive "value" \\ end',C:'synthetic'});
 const r=redact(s),j=JSON.parse(r.output);assert.equal(r.fields,1);assert.equal(j.amount,8);assert.equal(j.secret,'[REDACTED_FIELD_1]');
});
test('sensitive fields with whitespace, Unicode and multiline values',()=>{
 const r=redact('{"secret" : "비밀\\ntext", "witness":"x", "mnemonic":"fictional phrase"}');assert.equal(r.fields,3);assert.ok(!r.output.includes('비밀'));
});
test('redaction is idempotent',()=>{
 const a=redact(demo()).output,b=redact(a);assert.equal(b.output,a);assert.equal(b.changed,false);
});
test('HTML and script-like text is never evaluated by core',()=>{
 const s='<script>alert(1)</script> cashuBAA';assert.ok(redact(s).output.startsWith('<script>alert(1)</script>'));
});
test('limit uses UTF-8 bytes, not character count',()=>{
 assert.throws(()=>redact('한'.repeat(MAX_BYTES/3+1)),RangeError);assert.doesNotThrow(()=>redact('a'.repeat(MAX_BYTES)));
});
test('wrong type rejected without echoing input',()=>assert.throws(()=>redact({secret:'do-not-log'}),{message:'Input must be text.'}));
test('unknown forms are outside documented scope',()=>{
 for(const s of ['crawBabcdef','cashuCabcdef',"{'secret':'unsupported'}",'%63ashuBAA'])assert.equal(redact(s).changed,false);
});
test('1000 generated synthetic tokens leave no token material',()=>{
 for(let i=0;i<1000;i++){
  const payload=Buffer.from(JSON.stringify({demo:i,fiction:'not money'})).toString('base64url');
  for(const version of ['A','B']){const r=redact('prefix cashu'+version+payload+' suffix');assert.equal(r.output,'prefix [REDACTED_CASHU_TOKEN_1] suffix');}
 }
});
function cli(input,args=[]){return spawnSync(process.execPath,['cli.js',...args],{cwd:__dirname,input,encoding:'utf8'});}
test('CLI stdout contains sanitized text, stderr contains only counts',()=>{
 const r=cli(demo());assert.equal(r.status,0);assert.equal(r.stdout,redact(demo()).output);assert.ok(!r.stderr.includes('SYNTHETIC'));assert.ok(r.stderr.includes('2 serialized'));
});
test('check mode fails on matches without emitting any content',()=>{
 const r=cli(demo(),['--check']);assert.equal(r.status,1);assert.equal(r.stdout,'');assert.equal(cli('ordinary log',['--check']).status,0);
});
test('CLI rejects malformed UTF-8 and oversized inputs without partial output',()=>{
 for(const input of [Buffer.from([255,254,255]),Buffer.alloc(MAX_BYTES+1,65)]){
  const r=cli(input);assert.equal(r.status,2);assert.equal(r.stdout,'');
 }
});
test('missing file emits a fixed error, not a raw exception',()=>{
 const r=cli('', ['missing-secret-file-xyz']);assert.equal(r.status,2);assert.ok(!r.stderr.includes('missing-secret-file-xyz'));
});
test('web app uses value/textContent, forbids network, has no storage or telemetry',()=>{
 const js=fs.readFileSync(__dirname+'/app.js','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8');
 assert.ok(!/innerHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon/.test(js));assert.ok(html.includes("connect-src 'none'"));assert.ok(!/<script[^>]+src="https?:/.test(html));
});
