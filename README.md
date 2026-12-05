# Thirdline — Frame Guide for Video Players

A Chrome extension that draws a composition grid (rule of thirds or golden ratio) over any video player — Twitch, YouTube, embedded players, or any `<video>` on a page.

*[Português abaixo](#português)*

## Features

- Grid follows the **actual picture**, not the player box: letterboxing (black bars) and `object-fit` cropping are taken into account.
- Works inside **cross-origin player iframes** (e.g. Twitch embeds on your own site), and on several players at once.
- Stays on top in **fullscreen**.
- Never blocks clicks: player controls keep working under the grid.
- Rule of thirds or golden ratio, color, opacity, thickness, dark outline for light backgrounds, and an optional center mark.
- Toggle with **Alt+Shift+G** (changeable at `chrome://extensions/shortcuts`); the toolbar icon shows `OFF` when the grid is hidden.
- English and Brazilian Portuguese UI. By default it follows the browser language (pt-BR → Portuguese, anything else → English); you can override it in the popup.

## Install (unpacked)

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the repository folder.
4. Reload any tab that was already open.

## Privacy

Thirdline collects nothing and makes no network requests. Settings are stored locally with `chrome.storage.local`. It runs on all sites only so it can find video players wherever they are.

---

## Português

Extensão do Chrome que desenha uma grade de composição (regra dos terços ou proporção áurea) sobre qualquer player de vídeo: Twitch, YouTube, players embutidos ou qualquer `<video>` da página.

### Recursos

- A grade segue a **imagem real**, não a caixa do player: considera faixas pretas e cortes de `object-fit`.
- Funciona dentro de **iframes de outro domínio** (como embeds da Twitch no seu site) e em vários players ao mesmo tempo.
- Continua visível em **tela cheia**.
- Não bloqueia cliques: os controles do player funcionam por baixo da grade.
- Regra dos terços ou proporção áurea, cor, opacidade, espessura, contorno escuro para fundos claros e marca central opcional.
- Liga/desliga com **Alt+Shift+G** (dá para mudar em `chrome://extensions/shortcuts`); o ícone mostra `OFF` quando a grade está oculta.
- Interface em português (BR) e inglês. Por padrão segue o idioma do navegador (pt-BR → português, qualquer outro → inglês); dá para escolher no popup.

### Instalação (sem compactação)

1. Baixe ou clone este repositório.
2. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta do repositório.
4. Recarregue as abas que já estavam abertas.

### Privacidade

O Thirdline não coleta nada e não faz requisições de rede. As configurações ficam salvas localmente com `chrome.storage.local`. Ele roda em todos os sites só para encontrar players de vídeo onde quer que estejam.

## License

[MIT](LICENSE)
