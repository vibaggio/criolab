import {useEffect,useRef,useState} from 'react'
import {Users,X} from 'lucide-react'
import {client,type Role} from './access'

const titles={admin:'Administrador',researcher:'Pesquisador',intern:'Estagiário',viewer:'Visitante'}
type Member={email:string,role:Role}

export default function Team(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [members,setMembers]=useState<Member[]>([])
  const [busy,wait]=useState(false)
  const [error,notify]=useState('')
  const [me,setMe]=useState('')
  const [email,setEmail]=useState('')
  const [role,setRole]=useState<Role>('viewer')
  useEffect(()=>{client?.auth.getSession().then(({data})=>setMe(data.session?.user.email?.toLowerCase()||''))},[])
  async function refresh(){
    const result=await client!.rpc('crio_team')
    if(result.error)throw Error('Não foi possível consultar a equipe.')
    setMembers(result.data as Member[])
  }
  async function open(){
    setMembers([]);notify('');setEmail('');setRole('viewer')
    dialog.current?.showModal()
    wait(true)
    try{await refresh()}catch{notify('Não foi possível consultar a equipe.')}finally{wait(false)}
  }
  async function change(address:string,assignment:Role|'revoke'){
    if(busy)return
    if(address===me){notify('Seu próprio perfil não pode ser alterado aqui.');return}
    if(assignment==='revoke'&&!confirm('Remover o acesso de '+address+'?'))return
    if(assignment==='admin'&&!confirm('Permitir que '+address+' gerencie acessos e os freezers?'))return
    wait(true);notify('')
    try{
      const result=await client!.rpc('crio_set_access',{address,assignment})
      if(result.error)throw Error()
      setEmail('');setRole('viewer')
      await refresh()
    }catch{notify('Não foi possível atualizar o acesso. Confira o endereço e o seu perfil.')}
    finally{wait(false)}
  }
  return <>
    <button className="secondary" onClick={open}><Users/>Equipe</button>
    <dialog ref={dialog} aria-label="Equipe do laboratório">
      <form onSubmit={e=>{e.preventDefault();change(email.trim().toLowerCase(),role)}}>
        <div className="asideHead"><h2>Equipe do laboratório</h2><button className="icon" title="Fechar" type="button" onClick={()=>dialog.current?.close()}><X/></button></div>
        <p>Autorize o e-mail e compartilhe o endereço do site com a pessoa. Ela solicita o próprio link de acesso.</p>
        <label>E-mail<input type="email" autoComplete="off" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>Perfil<select value={role} onChange={e=>setRole(e.target.value as Role)}>
          {Object.entries(titles).map(([key,title])=><option key={key} value={key}>{title}</option>)}
        </select></label>
        <button className="primary wide" disabled={busy||!me}>Salvar acesso</button>
        <p role="status">{error}</p>
        {members.map(m=><div className="teamRow" key={m.email}>
          <span>{m.email}<small>{titles[m.role]}{m.email===me?' · Você':''}</small></span>
          {m.email!==me&&<>
            <button type="button" disabled={busy} onClick={()=>{setEmail(m.email);setRole(m.role)}}>Editar</button>
            <button type="button" className="danger" disabled={busy} onClick={()=>change(m.email,'revoke')}>Remover</button>
          </>}
        </div>)}
      </form>
    </dialog>
  </>
}

