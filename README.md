# Trilhas Consenza

Plataforma comunitária para organização de trilhas, eventos e caronas para os moradores do Condomínio Consenza.

## Tecnologias

- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (Vanilla)
- **Backend**: Supabase (Auth, Database)
- **Hospedagem**: Vercel

## Como Rodar Localmente

Como o projeto é composto por arquivos estáticos, você pode simplesmente abrir o `index.html` no seu navegador ou usar um servidor local como o Live Server do VS Code.

## Implantação (Vercel)

Este projeto está pronto para ser implantado na Vercel.

1.  Instale a Vercel CLI: `npm i -g vercel` (opcional)
2.  Execute `vercel` na raiz do projeto ou conecte seu repositório GitHub ao painel da Vercel.

### Configuração do Supabase

Atualmente, as chaves do Supabase estão configuradas no arquivo `js/supabase.js`. Para ambientes de produção, recomenda-se que estas chaves sejam mantidas como o `ANON_KEY`, que é seguro para exposição pública no frontend.

## Estrutura do Projeto

- `index.html`: Página principal (Pública)
- `admin.html`: Painel administrativo
- `js/`: Lógica do frontend e integração com Supabase
- `css/`: Estilos da aplicação
- `assets/`: Imagens e ícones
- `migration_fase*.sql`: Scripts de banco de dados para o Supabase
