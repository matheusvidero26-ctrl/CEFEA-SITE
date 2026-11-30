# Site institucional — Igreja CEFEA (Imirim, SP)

Site de uma página, rápido e responsivo, com o **YouTube do Portal CEFEA atualizado sozinho**.

## Como o YouTube atualiza sozinho
- `api/youtube.js` é uma função gratuita da Vercel que lê o canal **@portalcefea2077** (ID `UChJIBHyT4nEAMNiDdTDIaAQ`) a cada 2 minutos, **sem chave de API**:
  - pega os **últimos vídeos** pelo feed público do canal;
  - verifica se há **live acontecendo agora** (ou agendada).
- O site consulta essa função ao abrir e de 2 em 2 minutos:
  - **Live acontecendo** → aparece o selo "AO VIVO AGORA", o botão do topo vira "Ao vivo agora" e o player já abre a live.
  - **Live agendada** → mostra "Em breve" com o horário.
  - **Sem live** → mostra o **último culto** e a lista dos anteriores.
- Se a função falhar, o site usa a playlist automática de uploads do canal, que sempre mostra o vídeo mais novo.

## Publicar (5 minutos)
1. Crie uma conta em https://vercel.com (pode entrar com o GitHub).
2. Suba esta pasta para um repositório no GitHub e importe na Vercel — ou rode `npx vercel` dentro da pasta.
3. Pronto: o site fica em `https://SEU-PROJETO.vercel.app`. Para usar um domínio próprio (ex.: `igrejacefea.com.br`), adicione em *Settings → Domains*.

> Hospedagens só de HTML (Hostinger, GitHub Pages) não rodam a pasta `api/`. Nesse caso o site continua funcionando, mostrando a playlist do canal (sempre atualizada), mas sem o aviso automático de "ao vivo".

## O que editar
Tudo fica no começo do `<script>` do `index.html`:
- `AGENDA` — dias e horários dos cultos (montados a partir das transmissões do canal; confirme com a igreja).
- `LINK_CADASTRO`: link da ficha de membro. Hoje aponta para a demonstração do sistema de membros; troque pelo endereço real (`https://SEU-SISTEMA/cadastro`) antes de divulgar o site.
- `EVENTO` — datas e horários do **AVIVA CEFEA**. Durante o período, o topo do site vira o destaque do avivamento (cartaz em `img/aviva-cefea.jpg`) e a agenda mostra a programação dia a dia. Depois de 6/12 o site volta sozinho ao normal. Para um próximo evento, troque as datas, os horários e o cartaz.
- `RESERVA` — vídeos de reserva (só usados se tudo falhar).
