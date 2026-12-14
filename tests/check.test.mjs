import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {initial,valid,slots,position} from '../app/data.ts'
test('Mapa inicial sem dados de inventário',()=>{
 assert(valid(initial))
 assert.equal(initial.names.flatMap((_,i)=>slots(i)).length,40)
 assert.equal(initial.samples.length+initial.boxes.length,0)
 assert.equal(position(30,9),'D4')
})
test('Caminhos da publicação e dependências locais',()=>{
 const html=readFileSync('dist/index.html','utf8')
 const assets=[...html.matchAll(/(?:href|src)="([^"]+)"/g)]
 assert(assets.length>=3)
 for(const [,path] of assets){
   assert(path.startsWith('/criolab/'))
   readFileSync('dist/'+path.slice('/criolab/'.length))
 }
 for(const file of readdirSync('dist/assets')){
   const text=readFileSync('dist/assets/'+file,'utf8')
   assert(!text.includes('/api/inventory'))
   assert(!/sb[_]secret_[A-Za-z0-9_-]{20}/.test(text))
 }
})
