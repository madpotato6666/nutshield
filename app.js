'use strict';
const el = id => document.getElementById(id);
let readEpoch=0;
function resetOutput(message='Input changed. Run redaction again.') {
  el('result').value='';el('copy').disabled=true;el('download').disabled=true;el('status').textContent=message;
}
el('source').addEventListener('input',()=>{readEpoch++;resetOutput();});
el('demo').addEventListener('click',()=>{readEpoch++;el('source').value=NutShield.demo();resetOutput('Synthetic demo loaded. No real funds or signatures.');});
el('clear').addEventListener('click',()=>{readEpoch++;el('source').value='';el('file').value='';resetOutput('Both panes cleared.');});
el('redact').addEventListener('click',()=>{
  try {
    const r=NutShield.redact(el('source').value);el('result').value=r.output;
    el('copy').disabled=!r.output;el('download').disabled=!r.output;
    el('status').textContent=`${r.tokens} token(s) and ${r.fields} quoted field(s) redacted. Review other data before sharing.`;
  }catch(_){resetOutput('Input exceeds the 2 MiB limit. No result produced.');}
});
el('file').addEventListener('change',async()=>{
  const f=el('file').files[0];if(!f)return;
  const epoch=++readEpoch;
  el('source').value='';resetOutput('Reading text file…');
  try{
    if(f.size>NutShield.MAX_BYTES)throw Error('size');
    const content=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
    if(epoch!==readEpoch)return;
    el('source').value=content;resetOutput('File loaded. Run redaction.');
  }catch(_){if(epoch===readEpoch)resetOutput('File is too large, unreadable, or not valid UTF-8.');}
});
el('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(el('result').value);el('status').textContent='Redacted copy copied. Review it before sending.';}
  catch(_){el('result').focus();el('result').select();el('status').textContent='Clipboard unavailable. Selected the result for manual copying.';}
});
el('download').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([el('result').value],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='redacted.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
