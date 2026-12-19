'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
test('HF4 preview renderer and backend snapshot',()=>{
  assert.equal(hash('web/renderer.js'),'9ef531eaba096621877170e5b3d4ef1b5338055b214953ec3bcf06648a34e3ae');
  assert.equal(hash('src-tauri/src/lib.rs'),'d73c56db023ff3cd0c833181e1118ddd486de1031fdb5c2ea8301e3072c1514f');
});
test('v0.7.2 Stable contains the final icon and all approved visual styles',()=>{
  for(const f of ['assets/icon.png','assets/icon.ico','assets/icon-master.png','src-tauri/icons/icon.ico','web/brand-icon.png','web/visual-preview-10.css','web/visual-preview-11.css','web/visual-preview-12.css']){
    assert.ok(fs.statSync(path.join(root,f)).size>0,`Missing: ${f}`);
  }
  assert.ok(fs.readFileSync(path.join(root,'web/index.html'),'utf8').includes('visual-preview-12.css'));
});
