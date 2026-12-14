# CrioLab

Interface web para localizar caixas e amostras no mapa de freezers. React, TypeScript, Vite e Supabase Auth. Repositório público da interface, sem registros do laboratório.

## Desenvolvimento

Com Node.js 24.15 ou mais recente da série 24, rode npm ci e npm run dev. Use npm run build e npm test para verificar a distribuição para /criolab/. A configuração padrão usa o projeto hospedado. Use variáveis locais para apontar o desenvolvimento a um ambiente de ensaio.

## Publicação

No GitHub Pages selecione GitHub Actions como origem. As variáveis do repositório VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY podem substituir o endereço e a chave publicável definidos em app/config.ts. Não configure credenciais administrativas, senhas ou chaves privadas aqui. Somente uma chave publicável iniciada por sb_publishable_ é aceita. Execute novamente o fluxo após configurar as variáveis.

O login envia um link para o e-mail autorizado. No primeiro acesso, o banco verifica a lista de permissões e vincula o perfil somente após a confirmação do endereço. Em Inventário, a opção Equipe permite que administradores autorizem, alterem ou revoguem acessos. A sessão fica em memória nesta aba. Recarregar a página exige um novo acesso. A API precisa validar o vínculo ativo com a equipe e o papel de cada pessoa no servidor. O histórico é visível para perfis autorizados. As alterações concorrentes são verificadas por revisão.

Evite incluir nomes reais dos equipamentos, exportações ou backups em qualquer arquivo deste repositório.
