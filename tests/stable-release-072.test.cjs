'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
test('HF4 preview renderer and backend snapshot',()=>{
  assert.equal(hash('web/renderer.js'),'1fa43e87875ff44c2aa23a388c89508b34e2ef6b1964f19b51ce39d143e0bc97');
  assert.equal(hash('src-tauri/src/lib.rs'),'a814e2bfe75b9149b23537346dac17bf389aa93b726ceeb2c4e12bbcb7665765');
});
test('v0.7.2 Stable contains the final icon and all approved visual styles',()=>{
  for(const f of ['assets/icon.png','assets/icon.ico','assets/icon-master.png','src-tauri/icons/icon.ico','web/brand-icon.png','web/visual-preview-10.css','web/visual-preview-11.css','web/visual-preview-12.css']){
    assert.ok(fs.statSync(path.join(root,f)).size>0,`Missing: ${f}`);
  }
  assert.ok(fs.readFileSync(path.join(root,'web/index.html'),'utf8').includes('visual-preview-12.css'));
});
