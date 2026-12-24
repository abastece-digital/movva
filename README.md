# Movva
App de desafios de um minuto contados pela câmera. Tudo em `site/` é publicado em https://movva.oizz.app cerca de um minuto depois de entrar na branch `main`.

- `site/` páginas e código do app, sem etapa de build
- `servidor/docker-compose.yml` o projeto `movva` na VPS
- Banco, cadastro e treinador de IA ficam no projeto `movva` do Supabase

As falas em `site/voz/` são gravadas com Kokoro-82M (Apache 2.0, mulher) e Piper pt_BR (vozes CC0, homem) por `servidor/voz.py`, a partir das frases de `site/voz.js`.

Nenhuma senha ou chave secreta fica aqui. A chave do Supabase em `nuvem.js` é a pública, feita para ficar no navegador.
