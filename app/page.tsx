import Team from './Team'
import {inventory,change,history,type EventRow,type Snapshot} from './access'
import {LogOut} from 'lucide-react'
import {useState,useEffect,useRef} from 'react'
import {Box as Cube,Archive,Search,Plus,CircleHelp,X,TestTubeDiagonal,ChevronRight,Download,Package,Check,ChevronDown,Map as MapIcon} from 'lucide-react'
import {Box,Sample,Data,slots,position,colors,norm,temp,valid} from './data'
import {Overview,Detail,Dot,Place,Form,home} from './MapView'
import {Materials} from './Machine'
const location=(d:Data,b:Box,s?:Sample)=>[d.names[b.unit],slots(b.unit)[b.slot],...(s?[b.name,position(s.pos,b.cols)]:[])].join(' › ')
function matches(d:Data,q:string){
 const str=norm(q)
 const boxes=new Map(d.boxes.map(b=>[b.id,b]))
 return [...d.samples.map(s=>({b:boxes.get(s.box)!,s})),...d.boxes.map(b=>({b,s:undefined}))].filter(({b,s})=>norm([s?.name,s?.code,b.name,location(d,b,s)].join(' ')).includes(str))
}
function download(d:Data){
 const cells=[['Freezer','Temperatura','Local','Caixa','Linhas','Colunas','Posição','Amostra','Código','Observações'],...matches(d,'').map(({b,s})=>[d.names[b.unit],temp(b.unit),slots(b.unit)[b.slot],b.name,b.rows,b.cols,s?position(s.pos,b.cols):'',s?.name??'',s?.code??'',s?.note??''])]
 const csv=cells.map(row=>row.map(x=>'"'+String(x).replace(/^([=+@\-\t\r])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='CrioLab-inventario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Results({d,q,go,filter=0,limit=500}:{d:Data,q:string,go:(p:Place)=>void,filter?:number,limit?:number}){
 const list=matches(d,q).filter(({s})=>!filter||Boolean(s)===(filter===2))
 const [max,more]=useState(limit)
 return <div className="rows results">{list.slice(0,max).map(({b,s})=><button key={s?.id||b.id} onClick={()=>go({unit:b.unit,slot:b.slot,box:b.id,sample:s?.id||''})}>
 {s?<TestTubeDiagonal color={s.color}/>:<Cube color={b.color}/>}<span>{s?.name||b.name}{s?.code&&<em> · {s.code}</em>}<small>{location(d,b,s)}</small></span><ChevronRight/></button>)}
 {list.length>max&&<button onClick={()=>more(max+500)}>Mostrar mais</button>}
 {!list.length&&<div className="empty"><Search/>{q?'Nenhum resultado para essa busca.':'Nenhum registro encontrado.'}</div>}</div>
}
function Editor({d,p,f,close,save,busy}:{d:Data,p:Place,f:Form,close:()=>void,save:(data:Data,p:Place)=>void,busy:boolean}){
 const oldBox=d.boxes.find(b=>b.id===p.box),oldSample=d.samples.find(s=>s.id===p.sample)
 const eb=f==='editBox',es=f==='editSample',box=f==='box'||eb,rename=f==='rename',del=f.startsWith('delete'),help=f==='help'
 const original=eb?oldBox:es?oldSample:null
 const [u,U]=useState(Math.max(0,p.unit)),[j,J]=useState(Math.max(0,p.slot))
 const [color,C]=useState(original?.color??colors[0])
 const [rows,R]=useState(eb?oldBox!.rows:9),[cols,L]=useState(eb?oldBox!.cols:9)
 const [id,I]=useState(p.box||d.boxes.find(b=>b.unit===u&&b.slot===j)?.id||d.boxes[0]?.id||'')
 const target=d.boxes.find(b=>b.id===id)
 const taken=new Set(d.samples.filter(s=>s.box===id&&(!es||s.id!==p.sample)).map(s=>s.pos))
 const positions=target?Array.from({length:target.rows*target.cols},(_,i)=>i).filter(v=>!taken.has(v)):[]
 const [pos,T]=useState(es?oldSample?.pos:p.empty)
 const active=positions.includes(pos!)?pos!:positions[0]
 const ref=useRef<HTMLDialogElement>(null)
 const locked=eb&&d.samples.some(s=>s.box===p.box)
 useEffect(()=>{const m=ref.current!;m.showModal();return()=>m.close()},[])
 function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 if(busy)return
 const fd=new FormData(e.currentTarget)
 const value=(key:string)=>String(fd.get(key)||'').trim()
 const name=value('name')
 if(del){if(f==='deleteSample')save({...d,samples:d.samples.filter(s=>s.id!==p.sample)},{...p,sample:''})
 else if(!d.samples.some(s=>s.box===p.box))save({...d,boxes:d.boxes.filter(b=>b.id!==p.box)},{...p,box:''})
 return}
 if(!name)return
 if(rename)save({...d,names:d.names.map((v,i)=>i===u?name:v)},p)
 else if(box){
 const b={id:eb?p.box:crypto.randomUUID(),name,color,unit:u,slot:j,rows,cols}
 save({...d,boxes:eb?d.boxes.map(v=>v.id===p.box?b:v):[...d.boxes,b]},{unit:u,slot:j,box:b.id,sample:''})
 }else if(target&&active!==undefined){
 const s={name,color,id:es?p.sample:crypto.randomUUID(),box:id,pos:active,code:value('code'),note:value('note')}
 save({...d,samples:es?d.samples.map(v=>v.id===p.sample?s:v):[...d.samples,s]},{unit:target.unit,slot:target.slot,box:id,sample:s.id})
 }
 }
 const title={rename:'Renomear freezer',editBox:'Editar caixa',editSample:'Editar amostra',box:'Adicionar caixa',sample:'Adicionar amostra',deleteBox:'Excluir caixa',deleteSample:'Excluir amostra',help:'Como usar o CrioLab','':''}[f]
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();if(!busy)close()}} onClick={e=>{if(e.target===ref.current&&!busy)close()}}>
 <form onSubmit={submit}>
 <div className="asideHead"><h2>{title}</h2><button className="icon" type="button" title="Fechar" disabled={busy} onClick={close}><X/></button></div>
 {help?<div className="help"><h3>Explore o mapa</h3><p>Selecione um freezer para abrir a porta. Escolha uma divisão no desenho ou na lista. Os níveis são numerados de cima para baixo.</p><h3>Cadastre uma caixa</h3><p>Em Adicionar, escolha Caixa e informe o local e o tamanho da grade. Para trocar o nome de um freezer, abra-o e use o lápis.</p><h3>Localize uma amostra</h3><p>Toque em um espaço livre para registrar uma amostra. Busque por nome ou código e selecione o resultado para destacar o tubo. Em Inventário, exporte os registros em CSV.</p><p>As temperaturas identificam os equipamentos e não indicam leituras de sensores.</p></div>:<>
 {del?<p>Excluir “{f==='deleteSample'?oldSample?.name:oldBox?.name}” do inventário? Essa ação é permanente.</p>:<>
 <label>Nome<input autoFocus name="name" required pattern=".*\S.*" maxLength={rename?40:80} defaultValue={rename?d.names[u]:original?.name} placeholder={box?'Nome da caixa':rename?'Nome do freezer':'Nome da amostra'}/></label>
 {box?<><label>Freezer<select value={u} onChange={e=>{U(+e.target.value);J(0)}}>{d.names.map((v,k)=><option key={k} value={k}>{v} · {temp(k)}</option>)}</select></label>
 <label>Local<select value={j} onChange={e=>J(+e.target.value)}>{slots(u).map((v,n)=><option value={n} key={n}>{v}</option>)}</select></label>
 <div className="pair"><label>Linhas<input type="number" disabled={locked} min="1" max="16" required value={rows||''} onChange={e=>R(+e.target.value)}/></label><label>Colunas<input type="number" min="1" max="24" disabled={locked} required value={cols||''} onChange={e=>L(+e.target.value)}/></label></div>
 {locked&&<small>A grade fica fixa enquanto houver amostras na caixa.</small>}</>:!rename&&<>
 <label>Código (opcional)<input name="code" maxLength={80} defaultValue={es?oldSample!.code:''}/></label>
 <label>Caixa<select value={id} onChange={e=>{I(e.target.value);T(undefined)}}>{d.boxes.map(b=><option value={b.id} key={b.id}>{b.name} · {location(d,b)}</option>)}</select></label>
 <label>Posição<select value={active??''} onChange={e=>T(+e.target.value)} disabled={!positions.length}>{positions.length?positions.map(v=><option key={v} value={v}>{position(v,target!.cols)}</option>):<option value="">Caixa cheia</option>}</select></label>
 <label>Observações (opcional)<textarea name="note" defaultValue={es?oldSample!.note:''} maxLength={500}/></label></>}
 {!rename&&<div className="colorLabel">Cor da {box?'caixa':'tampa'}<div className="colors">{colors.map((v,k)=><button title={['Azul','Verde-água','Laranja','Rosa','Roxo','Verde','Vermelho','Cinza'][k]} key={v} type="button" onClick={()=>C(v)} style={{background:v}}>{color===v&&<Check/>}</button>)}</div></div>}
 </>}
 <div className="buttons"><button type="button" disabled={busy} className="secondary" onClick={close}>Cancelar</button><button className={'primary '+(del?'red':'')} disabled={busy||(!del&&!rename&&!box&&!positions.length)}>{busy?'Salvando…':del?'Excluir':'Salvar'}</button></div></>}
 </form></dialog>
}
export default function Page({start,logout}:{start:Snapshot,logout:()=>void}){
 const [role,applyRole]=useState(start.role)
 const [events,setEvents]=useState<EventRow[]|null>(null)
 const canReview=role==='admin'||role==='researcher'
 async function review(){
   if(events){setEvents(null);return}
   try{setEvents(await history())}catch{T('Não foi possível carregar o histórico.')}
 }

 const [d,D]=useState<Data>(start.data),[rev,R]=useState(start.revision),[busy,W]=useState(false),[error,E]=useState(''),[toast,T]=useState('')
 const [p,P]=useState<Place>(home),[f,F]=useState<Form>(''),[inv,V]=useState(false),[q,Q]=useState(''),[filter,H]=useState(0)
 const [flat,A]=useState(false),[pop,O]=useState(''),search=useRef<HTMLInputElement>(null)
 const file=useRef<HTMLInputElement>(null)
 async function backup(){
   try{
    const snapshot=await inventory()
    if(!valid(snapshot.data))throw Error()
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}))
    a.download='CrioLab-backup-'+new Date().toISOString().slice(0,10)+'-v'+snapshot.revision+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1500)
   } catch{T('Não foi possível gerar a cópia. Confira a conexão.')}
 }
 async function restore(e:React.ChangeEvent<HTMLInputElement>){
   const item=e.target.files?.[0]
   e.target.value=''
   if(!item||rev!==0||busy||role!=='admin')return
   try{
    if(item.size>12*1024*1024)throw Error()
    const data=JSON.parse((await item.text()).replace(/^\uFEFF/,'')).data as Data
    if(!valid(data))throw Error()
    if(confirm('Importar os nomes dos 7 freezers, '+data.boxes.length+' caixas e '+data.samples.length+' amostras para este banco novo?'))await save(data,home,true)
   }catch{T('Arquivo incompatível. Selecione o JSON original do CrioLab.')}
 }
 async function read(){
 try{const res=await inventory();go(home);applyRole(res.role);D(res.data);R(res.revision);E('')}
 catch{E('Não foi possível atualizar o inventário.')}
 }
 useEffect(()=>{function keys(e:KeyboardEvent){
 if(e.key==='Escape')O('')
 if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)){e.preventDefault();search.current?.focus()}
 }window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys)},[])
 useEffect(()=>{if(toast){const a=setTimeout(()=>T(''),2800);return()=>clearTimeout(a)}},[toast])
 function go(v:Place){setEvents(null);P(v);V(false);O('');Q('');F('');H(0)}
 function open(v:Form){O('');
 if(v!=='help'&&(role==='viewer'||(v==='rename'&&role!=='admin')||(v.startsWith('delete')&&!canReview))) {T('Seu perfil não permite essa ação.');return}
 if(rev<0&&v!=='help'){T('Aguarde o carregamento do inventário.');return}F(v)}
 async function save(data:Data,next:Place,importing=false){
 if(busy)return
 W(true)
 try{
 const item=importing?data:f==='rename'?{unit:p.unit,name:data.names[p.unit]}:
 f==='deleteSample'?{id:p.sample}:f==='deleteBox'?{id:p.box}:
 f==='box'||f==='editBox'?data.boxes.find(v=>v.id===next.box):data.samples.find(v=>v.id===next.sample)
 const result=await change(rev,importing?'import':f,item)
 if(!result){go(home);R(-1);await read();T('Inventário alterado em outra janela. Confira os dados e repita a edição.');return}
 R(result.revision);D(result.data);applyRole(result.role);go(next);T(f.startsWith('delete')?'Registro excluído.':'Alterações salvas.')
 }catch(err){T(err instanceof Error?err.message:'Erro ao salvar.')}finally{W(false)}
 }
 return <main data-access={role} onPointerDown={e=>{if(!(e.target as Element).closest('.popoverParent'))O('')}}>
 <Materials/>
 <header><button className="brand" onClick={()=>go(home)}><img src={import.meta.env.BASE_URL+"favicon.svg"} alt=""/>CrioLab</button>
 <nav><button className={!inv?'current':''} onClick={()=>go(home)}><MapIcon/>Mapa</button><button className={inv?'current':''} onClick={()=>{go(home);V(true)}}><Archive/>Inventário</button></nav>
 <div className={'search popoverParent '+(pop==='search'?'focus':'')}><Search/><input ref={search} value={q} onChange={e=>{Q(e.target.value);O('search')}} placeholder="Buscar amostra ou caixa..." onFocus={()=>O('search')} onClick={()=>O('search')} onKeyDown={e=>{if(e.key==='Escape')search.current?.blur();if(e.key==='Enter'){go(home);Q(q);V(true);search.current?.blur()}}}/>
 {q||pop==='search'?<button className="icon" title="Limpar busca" onClick={()=>{Q('');O('')}}><X/></button>:<kbd>/</kbd>}
 {pop==='search'&&!inv&&q.trim()&&<div className="dropdown panel"><Results d={d} q={q} go={go} limit={8}/></div>}</div>
 <button className="mobileSearch icon" title="Buscar" onClick={()=>{O('search');requestAnimationFrame(()=>search.current?.focus())}}><Search/></button>
 <div className="popoverParent"><button className="primary add" onClick={()=>O(pop==='add'?'':'add')} title="Adicionar"><Plus/><span>Adicionar</span><ChevronDown/></button>
 {pop==='add'&&<div className="dropdown panel addList"><button onClick={()=>open('box')}><Cube/>Caixa</button><button onClick={()=>{if(!d.boxes.length){T('Cadastre uma caixa para guardar a primeira amostra.');open('box')}else open('sample')}}><TestTubeDiagonal/>Amostra</button></div>}</div>
 <button className="icon helpButton" onClick={()=>open('help')} title="Ajuda"><CircleHelp/></button>
 <button className="icon signout" title="Sair" aria-label="Sair" onClick={logout}><LogOut/></button></header>
 {error&&<div className="warning">{error}<button onClick={read}>Tentar novamente</button></div>}
 {inv?<section className="inventory"><div className="asideHead"><h1>Inventário</h1><button className="secondary" onClick={()=>download(d)}><Download/>Exportar CSV</button></div>
 <div className="backup"><button className="secondary" disabled={rev<0||busy} onClick={backup}>Baixar backup JSON</button>
 <button className="secondary" disabled={busy} onClick={async()=>{await read();V(true)}}>Atualizar</button>
 {role==='admin'&&<Team/>}
 {canReview&&<button className="secondary" onClick={review}>{events?'Fechar histórico':'Histórico'}</button>}
 {role==='admin'&&rev===0&&<><input hidden type="file" accept=".json,.txt,application/json" ref={file} onChange={restore}/><button className="secondary" disabled={busy} onClick={()=>file.current?.click()}>Importar backup JSON</button></>}</div>
 {events&&<section className="panel"><h2 style={{marginTop:12}}>Alterações recentes</h2>
 {!events.length&&<p>Nenhuma alteração registrada.</p>}
 {events.map(a=><p key={a.revision} style={{padding:'10px 0',overflowWrap:'anywhere'}}>
 <b>{({INSERT:'Inclusão',UPDATE:'Edição',DELETE:'Exclusão'} as Record<string,string>)[a.action]}</b> · {({boxes:'Caixa',samples:'Amostra',freezers:'Freezer'} as Record<string,string>)[a.resource]} · {a.label}
 <small>{new Date(a.at_time).toLocaleString('pt-BR')} · Usuário {a.actor||'Sistema'}</small></p>)}</section>}
 <div className="filters">{['Todos','Caixas','Amostras'].map((v,i)=><button key={v} className={filter===i?'active':''} onClick={()=>H(i)}>{v}<span>{[d.boxes.length+d.samples.length,d.boxes.length,d.samples.length][i]}</span></button>)}</div>
 {!d.boxes.length?<div className="empty panel"><Package/><h2>Nenhuma caixa cadastrada</h2><p>Adicione a primeira caixa para começar a organizar as amostras.</p><button className="primary" onClick={()=>open('box')}><Plus/>Adicionar caixa</button></div>:<div className="panel"><Results d={d} q={q} filter={filter} go={go}/></div>}</section>:
 p.unit<0?<Overview flat={flat} setFlat={A} data={d} go={go} ready={rev>=0}/>:<Detail flat={flat} setFlat={A} data={d} go={go} p={p} open={open}/>}
 {f&&<Editor d={d} p={p} f={f} close={()=>F('')} busy={busy} save={save}/>}
 {toast&&<div popover="manual" ref={el=>{if(el&&!el.matches(':popover-open'))el.showPopover()}} className="toast" role="status">{toast}</div>}
 </main>
}

