import {createClient} from '@supabase/supabase-js'
import {projectUrl,publicKey} from './config'
import {valid,type Data} from './data'

export type Role='viewer'|'intern'|'researcher'|'admin'
export type Snapshot={role:Role,revision:number,data:Data}
export type EventRow={revision:number,actor:string,action:string,resource:string,label:string,at_time:string}
const available=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projectUrl)&&publicKey.startsWith('sb_publishable_')
export const client=available?createClient(projectUrl,publicKey,{
  auth:{persistSession:false,detectSessionInUrl:true,autoRefreshToken:true,storageKey:'criolab-session'}
}):null

export async function inventory() {
  if (!client) throw Error('Configuração pendente.')
  const {data,error}=await client.rpc('crio_inventory')
  if(error||!data||!valid(data.data)||!['admin','researcher','intern','viewer'].includes(data.role))
    throw Error(error?.code==='42501'?'Sua conta não tem acesso ao laboratório.':'Falha ao consultar o inventário. Tente novamente.')
  return data as Snapshot
}
export async function history(){
  const {data,error}=await client!.rpc('crio_history')
  if(error)throw Error('Falha ao carregar o histórico.')
  return data as EventRow[]
}
export async function change(expected:number,operation:string,item:unknown) {
  const {data,error}=await client!.rpc('crio_write',{expected,operation,item})
  if(error?.code==='PT409')return null
  if(error)throw Error(error.code==='42501'?'Sem autorização para essa alteração.':error.code==='23505'?'A posição ou identificador já está em uso.':'Não foi possível salvar. Confira os dados e a conexão.')
  if(!data||!valid(data.data))throw Error('Confira a gravação antes de repetir a ação.')
  return data as Snapshot
}
