import {createRoot} from 'react-dom/client'
import {useEffect,useState} from 'react'
import {LockKeyhole,Mail,ShieldCheck} from 'lucide-react'
import {client,inventory,type Snapshot} from './access'
import {Materials} from './Machine'
import Machine from './Machine'
import Page from './page'
import './globals.css'
import './login.css'

const base=import.meta.env.BASE_URL
function App(){
  const [account,setAccount]=useState<string|null>(null)
  const [snapshot,show]=useState<Snapshot|null>(null)
  const [message,notify]=useState('')
  const [busy,wait]=useState(false)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    if(!client)return
    const hash=new URLSearchParams(window.location.hash.slice(1))
    if(hash.has('error')||hash.has('error_code'))notify('O link não é válido ou expirou. Solicite outro link.')
    const {data:{subscription}}=client.auth.onAuthStateChange((_event,session)=>{
      setAccount(session?.user.id??null)
      if(!session)show(null)
    })
    return ()=>subscription.unsubscribe()
  },[])
  useEffect(()=>{
    if(!account)return
    let cancelled=false
    notify('')
    inventory().then(x=>{if(!cancelled)show(x)}).catch(e=>{if(!cancelled)notify(e.message)})
    return ()=>{cancelled=true}
  },[account,attempt])
  async function logout(){
    show(null)
    setAccount(null)
    notify('')
    try{await client?.auth.signOut({scope:'local'})}finally{window.location.replace(base)}
  }
  async function emailLogin(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault()
    if(!client||busy)return
    const email=String(new FormData(e.currentTarget).get('email')).trim()
    wait(true)
    try{
      const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:new URL(base,window.location.origin).href}})
      notify(error && (error.status===0 || error.code==='unexpected_failure' || error.code==='email_address_not_authorized' || (error.status??0)>=500) ? 'Não foi possível enviar o link. Verifique com o administrador se o endereço está autorizado e o e-mail está configurado.' :error?.status===429?'Aguarde um pouco antes de solicitar outro link.':'Se o e-mail estiver autorizado, você receberá um link para entrar. Confira também o spam.')
    }catch{notify('Confira a conexão e tente novamente.')}
    finally{wait(false)}
  }
  if(account&&snapshot)return <Page key={account} start={snapshot} logout={logout}/>
  return <main className="authScene">
    <Materials/>
    <section className="authCard">
      <div className="authImage" aria-hidden="true">
        <div className="floor"/>
        {[0,4,6].map(i=><Machine key={i} index={i} angle={23}/>)}
      </div>
      <div className="authInfo">
        <div className="brand"><img src={base+'favicon.svg'} alt=""/>CrioLab</div>
        <h1>Inventário de freezers</h1>
        <p>Localize caixas e amostras no mapa do laboratório.</p>
        {!client?<div className="closed"><LockKeyhole/><div><strong>Acesso em configuração</strong><p>O inventário estará disponível para a equipe após a conexão com o banco de dados.</p></div></div>:
          account?<div className="check"><p role="status">{message||'Conferindo seu acesso…'}</p>
            {message&&<button className="secondary" onClick={()=>retry(a=>a+1)}>Tentar novamente</button>}
            <button className="secondary" onClick={logout}>Sair</button></div>:
          <form onSubmit={emailLogin}>
            <label>E-mail do laboratório<input type="email" required autoComplete="email" name="email" placeholder="seu@email.com"/></label>
            <button className="primary wide" disabled={busy}><Mail/>{busy?'Enviando…':'Receber link de acesso'}</button>
            <p role="status">{message}</p>
          </form>}
        <small><ShieldCheck/>Acesso exclusivo para pessoas autorizadas</small>
      </div>
    </section>
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
