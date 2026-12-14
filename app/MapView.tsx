import {useState,useRef,useEffect} from 'react'
import {Box,PanelsTopLeft,Minus,Plus,RotateCcw,RotateCw,Scan,Maximize,Minimize,MousePointerClick,CloudCheck,ChevronLeft,Pencil,Package,ChevronRight,Grid2X2,Box as Cube} from 'lucide-react'
import {Data,units,slots,temp,position} from './data'
import Machine from './Machine'
export type Place={unit:number,slot:number,box:string,sample:string,empty?:number}
export const home={unit:-1,slot:-1,box:'',sample:''}
export type Form='box'|'sample'|'rename'|'help'|'editBox'|'editSample'|'deleteBox'|'deleteSample'|''
export function Dot({color}:{color:string}){return <i className="dot" style={{background:color}}/>}
export function Toggle({flat,setFlat}:{flat:boolean,setFlat:(b:boolean)=>void}){
 return <div className="toggle"><button className={!flat?'on':''} onClick={()=>setFlat(false)}><Box/>3D</button><button className={flat?'on':''} onClick={()=>setFlat(true)}><Grid2X2/>2D</button></div>
}
export function Overview({data,go,flat,setFlat,ready}:{data:Data,go:(p:Place)=>void,flat:boolean,setFlat:(v:boolean)=>void,ready:boolean}){
 const [filter,F]=useState(-1),[zoom,Z]=useState(1),[angle,A]=useState(22),[full,B]=useState(false)
 const [pan,P]=useState([0,0]),[mobile,M]=useState(false)
 const drag=useRef<{x:number,y:number,px:number,py:number,moved:boolean}|null>(null)
 useEffect(()=>{const mq=window.matchMedia('(max-width: 850px)');const update=()=>M(mq.matches);update();mq.addEventListener('change',update);const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')B(false)};window.addEventListener('keydown',escape);return()=>{mq.removeEventListener('change',update);window.removeEventListener('keydown',escape)}},[])
 function reset(){Z(1);P([0,0]);A(22)}
 function changeZoom(v:number){Z(Math.max(.65,Math.min(2.5,Math.round(v*100)/100)))}
 return <section className={'scene '+(full?'full':'')+(flat?' flat':'')}>
 <div className="floor"/>
 <div className="mapHead">
 <div><h1>Mapa de freezers</h1>
 <div className="filters">{['Todos','−20 °C','−80 °C'].map((s,n)=><button key={n} onClick={()=>{F(n-1);reset()}} className={filter===n-1?'active':''}>{s}<span>{[7,6,1][n]}</span></button>)}</div>
 </div>
 <div className="viewActions"><Toggle flat={flat} setFlat={v=>{setFlat(v);reset()}}/><button className="icon panel" title={full?'Sair da tela cheia':'Tela cheia'} onClick={()=>B(!full)}>{full?<Minimize/>:<Maximize/>}</button></div>
 </div>
 <div className="viewport" key={filter} onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,px:pan[0],py:pan[1],moved:false}}}
 onPointerMove={e=>{const t=drag.current;if(!t||!e.buttons||(mobile&&e.pointerType==='touch'&&zoom===1))return
 const dx=e.clientX-t.x,dy=e.clientY-t.y
 if(Math.abs(dx)+Math.abs(dy)>5){t.moved=true;e.currentTarget.setPointerCapture(e.pointerId); P([t.px+dx,t.py+dy])}}}
 onClickCapture={e=>{if(drag.current?.moved&&e.detail){e.preventDefault();e.stopPropagation()}}}
 style={{touchAction:mobile&&zoom===1?'pan-y':'none'}}>
 <div className={'lineup count'+filter} style={{transform:'translate('+pan[0]+'px,'+pan[1]+'px) scale('+zoom+')'}}>
 {units.map((u,i)=>(filter===-1||(filter===1)===(i===6))&&<button key={i} className="freezer" aria-label={'Abrir '+data.names[i]+' '+temp(i)} onClick={()=>go({...home,unit:i})}>
 <Machine angle={flat?0:angle} index={i}/>
 <span className="plate"><strong><Dot color={u.color}/>{data.names[i]}</strong><span>{temp(i)}</span></span>
 </button>)}
 </div>
 </div>
 <footer><span className="hint"><MousePointerClick/>Clique em um freezer para abrir</span>
 <div className="dock panel">
 <button className="icon" disabled={zoom<=.65} onClick={()=>changeZoom(zoom-.15)} title="Diminuir zoom"><Minus/></button>
 <button onClick={reset} className="percent" title="Restaurar visualização">{Math.round(zoom*100)}%</button>
 <button className="icon" disabled={zoom>=2.5} onClick={()=>changeZoom(zoom+.15)} title="Aumentar zoom"><Plus/></button>
 {!flat&&<><i/><button className="icon" title="Girar à esquerda" disabled={angle<=0} onClick={()=>A(Math.max(0,angle-11))}><RotateCcw/></button>
 <button className="icon" title="Girar à direita" disabled={angle>=55} onClick={()=>A(Math.min(55,angle+11))}><RotateCw/></button></>}
 <i/><button className="icon" title="Centralizar e restaurar" onClick={reset}><Scan/></button></div>
 <span className="sync">{ready&&<><CloudCheck/>Inventário carregado</>}</span></footer>
 </section>
}
type DetailProps={data:Data,p:Place,go:(p:Place)=>void,open:(f:Form)=>void,flat:boolean,setFlat:(b:boolean)=>void}
export function Detail({data,p,go,open,flat,setFlat}:DetailProps){
 const {unit:u,slot:j}=p
 const b=data.boxes.find(v=>v.id===p.box)
 const boxes=data.boxes.filter(v=>v.unit===u), samples=data.samples.filter(v=>v.box===p.box), s=samples.find(v=>v.id===p.sample)
 const slot=(n:number)=>go({...home,unit:u,slot:n})
 const list=boxes.filter(v=>v.slot===j)
 const [scale,S]=useState(1)
 const focusTube=useRef<HTMLButtonElement>(null)
 useEffect(()=>{if(s)focusTube.current?.scrollIntoView({block:'nearest',inline:'nearest'})},[p.sample])
 const occupied=new Map(samples.map(s=>[s.pos,s]))
 return <section className="detail scene" key={p.box}>
 <div className="floor"/>
 <div className="crumbs"><button onClick={()=>go(home)}><ChevronLeft/>Mapa</button>
 <ChevronRight/><button onClick={()=>slot(-1)}>{data.names[u]}</button>
 {j>=0&&<><ChevronRight/><button onClick={()=>slot(j)}>{slots(u)[j]}</button></>}
 {b&&<><ChevronRight/><strong>{b.name}</strong></>}
 </div>
 <div className="workspace">
 <div className="model">
 <Toggle flat={flat} setFlat={setFlat}/>
 {!b?<div className="openModel" key={u}><Machine index={u} opened angle={flat?0:24} selected={j} boxes={boxes} onBox={v=>go({...home,unit:u,slot:v.slot,box:v.id})} onSlot={n=>slot(j===n?-1:n)}/></div>:
 <div className="trayWindow"><div style={{transform:'scale('+scale+')'}} className="traySizer"><div className={'tray '+(flat?'front':'')} style={{'--label':b.color} as React.CSSProperties}>
 <div className="lid"><strong>{b.name}</strong><span>{samples.length} / {b.rows*b.cols}</span></div>
 <div className="trayGrid" style={{gridTemplateColumns:'20px repeat('+b.cols+',minmax(26px,1fr))'}}>
 <i/>{Array.from({length:b.cols},(_,c)=><span key={c}>{c+1}</span>)}
 {Array.from({length:b.rows},(_,r)=>[<span key={'row'+r}>{String.fromCharCode(r+65)}</span>, ...Array.from({length:b.cols},(_,c)=>{
 const i=r*b.cols+c,am=occupied.get(i),pos=position(i,b.cols)
 return <button key={pos} ref={am&&s===am?focusTube:undefined} aria-label={pos+' · '+(am?am.name:'Livre')} title={pos+' · '+(am?am.name:'Livre')} className={'well '+(am?'filled ':'')+(am&&s===am?'chosen':'')} onClick={()=>{if(am){go({...p,sample:am.id})}else{go({...p,sample:'',empty:i});open('sample')}}}>
 {am?<span style={{background:am.color}}>{(am.code||am.name).slice(0,3)}</span>:<Plus/>}</button>})])}
 </div></div></div></div>}
 {b&&<div className="caseZoom dock panel"><button className="icon" title="Diminuir" onClick={()=>S(Math.max(.6,scale-.15))}><Minus/></button><button className="percent" onClick={()=>S(1)}>{Math.round(scale*100)}%</button><button className="icon" title="Aumentar" onClick={()=>S(Math.min(2,scale+.15))}><Plus/></button></div>}
 </div>
 <aside className="panel" key={p.box+p.slot+p.sample}>
 {j<0?<><div className="asideHead"><span className="badge"><Dot color={units[u].color}/>{temp(u)}</span><button className="icon" title="Renomear freezer" onClick={()=>open('rename')}><Pencil/></button></div><h2>{data.names[u]}</h2><p>{[ '4 gavetas','4 gavetas','4 gavetas','5 compartimentos','Nicho superior e 6 gavetas','Porta superior e 6 gavetas','3 portas com 3 níveis cada'][u]}</p>
 <div className="rows">{slots(u).map((t,n)=>{const k=boxes.filter(v=>v.slot===n).length;return <button key={n} onClick={()=>slot(n)}><span>{t}{(u===4&&n===4||u===5&&n===6)&&<small>Maior</small>}</span><em>{k===1?'1 caixa':k+' caixas'}</em><ChevronRight/></button>})}</div>
 </>:!b?<><button className="back" onClick={()=>slot(-1)}><ChevronLeft/>{data.names[u]}</button><h2>{slots(u)[j]}</h2>
 {list.length?<div className="rows">{list.map(c=><button key={c.id} onClick={()=>go({...p,box:c.id})}><Cube color={c.color}/><span>{c.name}<small>{c.rows} × {c.cols}</small></span><ChevronRight/></button>)}</div>:<div className="empty"><Package/>Nenhuma caixa cadastrada</div>}
 <button className="primary wide" onClick={()=>open('box')}><Plus/>Adicionar caixa</button></>:<>
 <button className="back" onClick={()=>s?go({...p,sample:''}):slot(j)}><ChevronLeft/>{s?b.name:slots(u)[j]}</button>
 {s?<><h2><Dot color={s.color}/>{s.name}</h2><p>Posição <b>{position(s.pos,b.cols)}</b> · {b.name}</p>
 <dl><dt>Código</dt><dd>{s.code||'Sem código'}</dd><dt>Observações</dt><dd>{s.note||'Sem observações'}</dd></dl>
 <button className="primary wide" onClick={()=>open('editSample')}><Pencil/>Editar ou mover</button><button className="danger wide" onClick={()=>open('deleteSample')}>Excluir amostra</button></>:
 <><h2><Dot color={b.color}/>{b.name}</h2><p>{samples.length} de {b.rows*b.cols} posições ocupadas</p>
 <div className="rows">{samples.sort((a,b)=>a.pos-b.pos).map(a=><button key={a.id} onClick={()=>go({...p,sample:a.id})}><Dot color={a.color}/><span>{a.name}</span><em>{position(a.pos,b.cols)}</em><ChevronRight/></button>)}</div>
 <button className="primary wide" disabled={samples.length===b.rows*b.cols} onClick={()=>open('sample')}><Plus/>Adicionar amostra</button>
 <button className="secondary wide" onClick={()=>open('editBox')}><Pencil/>Editar ou mover caixa</button>
 {!samples.length&&<button className="danger wide" onClick={()=>open('deleteBox')}>Excluir caixa vazia</button>}</>}
 </>}
 </aside>
 </div></section>
}

