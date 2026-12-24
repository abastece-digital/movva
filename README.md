# Movva
App de desafios de um minuto contados pela câmera. Tudo em `site/` é publicado em https://movva.oizz.app cerca de um minuto depois de entrar na branch `main`.

- `site/` páginas e código do app, sem etapa de build
- `servidor/docker-compose.yml` o projeto `movva` na VPS
- Banco, cadastro e treinador de IA ficam no projeto `movva` do Supabase

Nenhuma senha ou chave secreta fica aqui. A chave do Supabase em `nuvem.js` é a pública, feita para ficar no navegador.
