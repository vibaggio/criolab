// Somente dados públicos do projeto Supabase. Mantenha chaves administrativas fora do navegador.
export const projectUrl: string = import.meta.env.VITE_SUPABASE_URL || ''
export const publicKey: string = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
