export const units=[
 {name:'Freezer 01',color:'#2879f5',slots:4},
 {name:'Freezer 02',color:'#00b6a2',slots:4},
 {name:'Freezer 03',color:'#f6932b',slots:4},
 {name:'Freezer 04',color:'#e75883',slots:5},
 {name:'Freezer 05',color:'#09a6d7',slots:7},
 {name:'Freezer 06',color:'#5bb446',slots:7},
 {name:'Ultrafreezer',color:'#8354e9',slots:9},
]
export const temp=(u:number)=>u===6?'−80 °C':'−20 °C'
export const slots=(u:number)=>Array.from({length:units[u].slots},(_,i)=>{
 if(u===6)return 'Porta '+(1+Math.floor(i/3))+' · Nível '+(i%3+1)
 if(u===3)return 'Compartimento '+(i+1)
 if(u>3&&i===0)return u===4?'Nicho superior':'Porta superior'
 return 'Gaveta '+(u<3?i+1:i)
})
export const colors=['#4795ff','#24c7ad','#ffa430','#ef6e99','#9769e8','#9ccc54','#f85e45','#90aec9']
export type Box={id:string,name:string,unit:number,slot:number,rows:number,cols:number,color:string}
export type Sample={id:string,name:string,code:string,note:string,box:string,pos:number,color:string}
export type Data={names:string[],boxes:Box[],samples:Sample[]}
export const initial:Data={names:units.map(x=>x.name),boxes:[],samples:[]}
export const position=(i:number,cols:number)=>String.fromCharCode(65+Math.floor(i/cols))+(1+i%cols)
export const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export const within=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max
export function valid(data:Data) {
 const str=(v:string,n=80)=>typeof v==='string'&&v.length<=n
 const name=(v:string,n=80)=>str(v,n)&&v.trim().length>0
 const {names,boxes,samples}=data
 if(!Array.isArray(names)||!Array.isArray(boxes)||!Array.isArray(samples)||names.length!==7||!names.every(v=>name(v,40)))return false
 const byId=new Map(boxes.map(b=>[b.id,b]))
 if(byId.size!==boxes.length||new Set(samples.map(s=>s.id)).size!==samples.length||new Set(samples.map(s=>s.box+'_'+s.pos)).size!==samples.length)return false
 return boxes.every(b=>name(b.id)&&name(b.name)&&within(b.unit,7)&&within(b.slot,units[b.unit].slots)&&colors.includes(b.color)&&within(b.rows-1,16)&&within(b.cols-1,24))&&samples.every(s=>{
 const b=byId.get(s.box)
 return b&&name(s.name)&&name(s.id)&&str(s.code)&&str(s.note,500)&&colors.includes(s.color)&&within(s.pos,b.rows*b.cols)
 })
}
