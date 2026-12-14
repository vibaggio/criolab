# CrioLab

Interface web para localizar caixas e amostras no mapa de freezers. React, TypeScript, Vite e Supabase Auth. Repositório público da interface, sem registros do laboratório.

## Desenvolvimento

Com Node.js 24.15 ou mais recente da série 24, rode npm ci e npm run dev. Use npm run build e npm test para verificar a distribuição para /criolab/. A página inicial permanece em modo de configuração quando as variáveis públicas estão ausentes.

## Publicação

No GitHub Pages selecione GitHub Actions como origem. As variáveis do repositório VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY identificam o projeto e a chave publicável do Supabase. Não configure credenciais administrativas, senhas ou chaves privadas aqui. Somente uma chave publicável iniciada por sb_publishable_ é aceita. Execute novamente o fluxo após configurar as variáveis.

O login envia um link de acesso para uma conta já existente. A sessão fica em memória nesta aba. Recarregar a página exige um novo acesso. A API precisa validar o vínculo ativo com a equipe e o papel de cada pessoa no servidor. O histórico é visível para perfis autorizados. As alterações concorrentes são verificadas por revisão.

Evite incluir nomes reais dos equipamentos, exportações ou backups em qualquer arquivo deste repositório.
