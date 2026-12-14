import {units,slots,Box} from './data'
import {Snowflake} from 'lucide-react'
const seq=(n:number)=>Array.from({length:n},(_,i)=>i)
const paints={
 metal:['#fcfdff','#f3f7fc','#e9eff8','#d4ddea'],
 side:['#b8c7db','#a8bad0','#94a8c3','#869db7'],
 steel:['#7187a3','#5f7893','#485b74'],
 black:['#53637b','#202d40','#0f1e31'],
 bevel:['#e4ecf5','#fff','#fff','#c5cfe1'],
 inner:['#24344f','#57708f','#bdcfe2'],
 glass:['#c0d6e9','#dae9f7','#f1f6fc','#b4c9e1'],
 handle:['#142338','#506379','#2c3b50','#142035'],
 top:['#fbfeff','#e9f1fb'],
 grille:['#29384b','#65758b','#cdd7e3']
}
export function Materials(){
 return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden><defs>
 {Object.entries(paints).map(([key,c])=><linearGradient id={key} key={key} x1="0" y1="0" x2={key==='handle'?'100%':key==='grille'?'0%':'60%'} y2={key==='handle'?'0%':'100%'}>{c.map((v,i)=><stop key={v+i} offset={i/(c.length-1)} stopColor={v}/>)}</linearGradient>)}
 <filter id="blur" x="-50%" y="-90%" width="210%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="soft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter>
 </defs></svg>
}
function Panel({big,w}:{big:boolean,w:number}){
 return <g transform={big?'translate(28 11) scale(1.4)':'translate('+(w-78)+' 8)'}>
 <rect width="68" height="21" rx="3" fill="#fff"/>
 <rect width="68" height="20" rx="2.5" fill="url(#black)"/>
 <rect x="3" y="3" width="36" height="14" rx="1" fill="#0b1627"/>
 <text x="20" y="14" letterSpacing=".5" textAnchor="middle" fontSize="11.5" fill="#63f5ff" fontFamily="monospace">−{big?80:20}°</text>
 <circle cx="45" cy="10" r="1.65" fill="#51f1b4"/>
 {[0,1,2,3].map(n=><rect key={n} x={51+n%2*7} y={5+Math.floor(n/2)*6} width="5" height="4" rx="1" fill={n===3?'#527bb2':'#93a6c0'}/>)}
 </g>
}
function Handle({big,small=false,y}:{big:boolean,small?:boolean,y:number}){
 const h=small?27:big?48:74
 return <g transform={'translate('+(big?-2:6)+' '+y+')'}>
 <rect x="3" y="3" width={big?17:10} height={h+4} fill="#465671" opacity=".45" filter="url(#soft)" rx="3"/>
 {[0,h-9].map(t=><g key={t}><rect x="0" y={t} width={big?17:11} height="10" fill="url(#black)" rx="2"/><rect x="4" y={t+2} width="10" height="6" fill="#364860" rx="1"/></g>)}
 <rect x={big?4:6} y={1} width={big?10:6} height={h} rx="2.5" fill="url(#handle)" stroke="#18263c" strokeWidth=".65"/>
 <path d={'M8 3v'+(h-5)} stroke="#8596aa" strokeWidth=".8"/>
 {big&&<><rect x="0" y="13" width="19" height="22" rx="3" fill="url(#steel)"/><circle cx="10" cy="24" r="4" fill="#192937" stroke="#a7bacd"/></>}
 </g>
}
type Props={index:number,angle:number,opened?:boolean,selected?:number,boxes?:Box[],onBox?:(b:Box)=>void,onSlot?:(n:number)=>void}
export default function Machine({index:i,angle,opened,selected=-1,boxes=[],onBox,onSlot}:Props){
 const big=i===6, color=units[i].color, split=i===5
 const height=[266,266,266,279,297,297,320][i], w=big?151:126
 const tilt=angle*Math.PI/180, c=Math.cos(tilt),d=Math.sin(tilt),side=(big?124:110)*d, depth=angle?(big?27:24)*c:0, rise=d*w*.219
 const x=-(side+w*c)/2,y=-height
 const top=big?47:35,bottom=height-(big?53:37)
 const inner=bottom-top-7
 const heights:number[]=slots(i).map((_,n)=>i===4&&n===4||i===5&&n===6?1.65:(i===4||i===5)&&n===0?.85:1)
 const total=heights.reduce((a,b)=>a+b)
 const ratio=inner/total
 const front='matrix('+[c,-d*.219,0,1,x+side,y].join(' ')+')'
 const sideview='matrix('+[1,side?depth/side:0,0,1,x,y-depth].join(' ')+')'
 const doorW=opened?0:w
 return <svg className={'machine'+(opened?' opened':'')} viewBox={opened?'-117 -358 362 396':'-99 -366 198 401'} xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">
 <g fill="#30496a" transform={'translate(0 '+(-depth*.55)+')'}>
 <path d={'M'+x+' '+(-depth/2)+' l'+side+' '+depth+' l'+(w*c+35)+' '+(-rise)+' l'+(30-side)+' '+(-depth)+'Z'} opacity=".22" filter="url(#blur)"/>
 <ellipse cx="3" cy="2" rx={(side+w*c)*.47} ry={angle?13:6} filter="url(#blur)" opacity=".38"/>
 </g>
 {side>0&&<g transform={sideview}>
 <rect x="4" y={height-3} width="9" height="10" rx="2" fill="url(#black)"/>
 <rect x="0" y="0" width={side+1} height={height} rx="2" fill="url(#side)" stroke="#8194b0" strokeWidth=".65"/>
 <path d={'M1 '+(height-7)+'h'+side} stroke="#71869f" strokeWidth="3"/>
 <rect width={side} y={top-6} height="6" fill={color}/><rect width={side} y={top-6} height="6" fill="#16385c" opacity=".23"/>
 <rect x={side*.86} y={top} width={side*.14} height={bottom-top} fill="#596d87"/>
 <rect x={side*.9} y={top} width={side*.10} height={bottom-top} fill="#c5d3e4"/>
 {seq(big?10:6).map(n=><rect key={n} x={side*.15} y={height-14-n*3.3} width={side*.62} height="1.65" rx=".7" fill="#526781"/>)}
 <path d={'M1 2v'+(height-11)} stroke="#dce9f7" opacity=".65"/>
 </g>}
 <path d={'M'+x+' '+(y-depth+1)+'l'+(w*c)+' '+(-rise)+' l'+side+' '+depth+' l'+(-w*c)+' '+rise+' Z'} fill="url(#top)" stroke="#a5b3c6" strokeWidth=".75" strokeLinejoin="round"/>
 <g transform={front}>
 {[7,w-19].map(a=><g key={a}>
 <rect x={a} y={height-1} width="12" height="9" rx="2" fill="url(#black)"/><rect x={a+2} y={height+2} width="3" height="5" rx="1" fill="#485d75"/>
 </g>)}
 <rect width={w} height={height} rx="2" fill="url(#metal)" stroke="#8fa1b7" strokeWidth=".7"/>
 <rect x=".7" y="1" width={w-1.4} height={height-6} rx="2" fill="none" stroke="#fff"/>
 <rect y={height-6} width={w} height="6" rx="1" fill="url(#steel)"/>
 {!big&&<Snowflake x="9" y="9" size="16" strokeWidth="2" color="#788fa9"/>}
 <Panel w={w} big={big}/>
 <rect y={top-6} width={w} height="6" fill={color}/>
 <rect y={bottom+2} x="1" width={w-2} height="1" fill="#a5b2c3"/>
 <rect x="9" y={bottom+7} width={w-18} height={height-bottom-18} rx="1.5" fill="#8494aa"/>
 {seq(big?10:6).map(n=><rect x="10" y={bottom+8+n*(big?3.32:2.94)} width={w-20} key={n} height={big?3.4:3} fill="url(#grille)"/>)}
 {[.24,.52,.77].map(a=><rect x={a*w} y={bottom+7} width="1.7" height={height-bottom-18} fill="#aab9ca" key={a}/>)}
 <rect y={top} width={w} height={bottom-top+1} fill="#46576a"/>
 {opened&&<>
 <rect x="3" y={top+2} width={w-6} height={bottom-top-4} fill="url(#inner)" stroke="#15253d" strokeWidth="2"/>
 <g transform={'translate('+(w+2)+' '+(top+1)+') skewY(13) scale(.66 1)'} className="insideDoor">
 {Array.from({length:big?3:split?2:1},(_,idx)=>{
 const offset=big?(bottom-top)*idx/3:idx*36
 const h=(big?(bottom-top)/3:split?idx?bottom-top-36:36:bottom-top)-1
 return <g key={idx} transform={'translate(0 '+offset+')'}>
 <rect width={w+4} height={h} fill="url(#side)" rx="2" stroke="#687e99"/>
 <rect x="3" width={w} height={h} fill="url(#metal)" rx="2" stroke="#97abc0"/>
 <rect x="8" y="5" width={w-10} height={h-10} fill="url(#glass)" rx="2" stroke="#394d67" strokeWidth="3"/>
 <rect x="15" y="10" width={w-24} height={h-20} fill="url(#bevel)" rx="4" stroke="#b2c0ce"/>
 <path d={'M'+(w+3)+' '+h*.34+'h5v'+h*.32+'h-5'} fill="url(#black)"/>
 {big&&<><rect x="26" y={h/2-8} width="52" height="16" fill="#e9e2ff" rx="3"/><text x="52" y={h/2+3} textAnchor="middle" fontWeight="bold" fontSize="9" fill="#5638ac">Porta {idx+1}</text></>}
 </g>})}
 </g>
 {slots(i).map((label,j)=>{
 const h=heights[j]*ratio, yy=top+3+heights.slice(0,j).reduce((a,b)=>a+b,0)*ratio
 const active=j===selected, list=boxes.filter(b=>b.slot===j)
 const openShelf=i===3||i===4&&!j||big
 return <g key={j} className="compartment" onClick={()=>onSlot?.(j)} transform={'translate(6 '+yy+')'}>
 <rect width={w-12} height={h-1} fill={active?'#80afff':openShelf?'url(#inner)':'url(#glass)'} rx="1.5" stroke={active?'#035ef9':'#43546e'} strokeWidth=".7"/>
 {openShelf&&<path d={'M2 '+(h-2)+'H'+(w-14)} stroke={big&&j%3===2?color:'#e5effb'} strokeWidth={big&&j%3===2?3:1.7}/>}
 {!openShelf&&<rect x="3" y="2" width={w-18} height="3" fill="url(#steel)" rx="1"/>}
 {list.slice(0,4).map((b,k)=><g key={b.id}><rect className="miniBox" onClick={e=>{e.stopPropagation();onBox?.(b)}} x={k*19+33} y={h-14} width="17" height="11" fill={b.color}/><path d={'M'+(k*19+33)+' '+(h-11)+'h17'} stroke="#fff" opacity=".7"/></g>)}
 <rect x="4" y={h/2-5} width={big?23:16} height="10" rx="1" fill={active?'#1068ef':'#fff'}/>
 <text x={big?15:12} y={h/2+2.4} fontSize="7" fontWeight="700" textAnchor="middle" fill={active?'white':'#1b3759'}>{big?(1+Math.floor(j/3))+'.'+(j%3+1):j===0&&i>=4?i===4?'N':'P':i>=4?j:j+1}</text>
 </g>})}
 {selected>=0&&(()=>{const j=selected,H=heights[j]*ratio,yy=top+3+(heights.slice(0,j).reduce((a,b)=>a+b,0))*ratio
 return <g key={j} transform={'translate(6 '+yy+')'} pointerEvents="none"><g className="pullout">
 <path d={'M0 0 l39 19 h'+(w-12)+'l-39 -19Z'} fill="#6b87a4" stroke="#314967"/>
 {boxes.filter(b=>b.slot===j).slice(0,4).map((b,k)=><path key={b.id} className="miniBox" onClick={()=>onBox?.(b)} pointerEvents="auto" d={'M'+(6+k*24)+' 1h22l30 15h-22Z'} fill={b.color} stroke="#fff" strokeWidth="1"/>)}
 <path d={'M0 0l39 19v'+(H-2)+'L0 '+(H-2)+'Z'} fill="url(#side)" stroke="#466384" strokeWidth=".6"/>
 <rect x="39" y="19" width={w-12} height={H-2} fill="url(#glass)" stroke="#1868ed" strokeWidth="1.5" rx="1"/>
 <rect x={39+(w-12)/2-15} y="22" width="30" height="4" fill="url(#steel)" rx="1.5"/>
 <text x="46" y={19+H/2+2} fontSize="7" fill="#1456b5" fontWeight="bold">{slots(i)[j]}</text>
 </g></g>})()}
 </>}
 {!opened&&<g>
 {(big?seq(3).map(n=>[top+(bottom-top)*n/3,top+(bottom-top)*(n+1)/3]):split?[[top,top+36],[top+36,bottom]]:[[top,bottom]]).map(([a,b],k)=><g key={k}>
 <rect x=".5" y={a+1} width={doorW-1} height={b-a-2} rx="2" fill="url(#metal)" stroke="#9cacc1" strokeWidth=".8"/>
 <path d={'M2 '+(b-3)+'V'+(a+3)+'H'+(w-2)} stroke="white" strokeWidth="1.8" fill="none"/>
 <path d={'M'+(w-2)+' '+(a+3)+'V'+(b-2)+'H2'} stroke="#b2bfd0" strokeWidth="1.6" fill="none"/>
 {[a+7,b-14].map(n=><rect x={w-2} y={n} key={n} width="3" height="8" fill="url(#steel)" rx=".8"/>)}
 <Handle big={big} y={split&&!k?a+4:(a+b)/2-(big?25:37)} small={split&&!k}/>
 </g>)}
 {big&&<><rect x="97" y={top+17} width="40" height="24" rx="1" fill="white" stroke="#adbdd0"/>
 <rect x="97" y={top+17} width="40" height="6" fill="#ffc447"/><path d={'M101 '+(top+27)+'h31m-31 4h29m-29 4h22'} stroke="#8794a1" strokeWidth="2"/>
 {[top+12,bottom-36].map(v=><rect x={w-9} y={v} width="11" height="20" rx="2" fill="url(#steel)" key={v}/>)}</>}
 <g transform={'translate('+(w-46)+' '+(bottom-27)+')'}>
 <rect width="36" height="15" fill="#fafcff" stroke="#aab9cc" strokeWidth=".7" rx="1.7"/>
 <rect width="5" height="15" rx="1" fill={color}/>
 <text x="9" y="10.7" fontSize="9" fontWeight="bold" fill="#485970">F0{i+1}</text></g>
 </g>}
 </g></svg>
}

