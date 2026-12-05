# Thirdline — textos para a Chrome Web Store

Tudo aqui é para copiar e colar no Developer Dashboard. Os campos seguem a ordem das abas do painel.

Pacote: `dist/thirdline-1.3.1.zip`
Imagens: `store/images/`

---

## Aba "Store listing" (Página na loja)

### Idioma padrão
English. Depois adicione **Português (Brasil)** como idioma extra e cole a versão PT.

### Descrição — English

```
Thirdline draws a composition grid over any video player, so you can study framing while you watch.

Use it on Twitch, YouTube, embedded players or any <video> on a page — including several players at once, like multi-stream pages.

FEATURES
• Rule of thirds or golden ratio grid
• Follows the real picture, not the player box: letterboxing and black bars are ignored, so the lines land where they should
• Works inside embedded players (iframes) and keeps working in fullscreen
• Never gets in the way: clicks pass through the grid to the player controls
• Choose color, opacity and thickness, add a dark outline for bright scenes, and show a center mark
• Toggle with Alt+Shift+G (change it at chrome://extensions/shortcuts)
• English and Brazilian Portuguese

PRIVACY
Thirdline collects no data and makes no network requests. Your settings are stored locally in your browser.

Source code: https://github.com/felipefalkiner/thirdline
```

### Descrição — Português (Brasil)

```
O Thirdline desenha uma grade de composição sobre qualquer player de vídeo, para você estudar o enquadramento enquanto assiste.

Funciona na Twitch, no YouTube, em players embutidos ou em qualquer <video> da página — inclusive em vários players ao mesmo tempo, como páginas de multi-stream.

RECURSOS
• Grade da regra dos terços ou da proporção áurea
• Segue a imagem real, não a caixa do player: faixas pretas são ignoradas, então as linhas caem no lugar certo
• Funciona dentro de players embutidos (iframes) e continua em tela cheia
• Não atrapalha: os cliques passam pela grade até os controles do player
• Escolha cor, opacidade e espessura, adicione contorno escuro para cenas claras e mostre uma marca central
• Liga/desliga com Alt+Shift+G (dá para mudar em chrome://extensions/shortcuts)
• Português (Brasil) e inglês

PRIVACIDADE
O Thirdline não coleta nenhum dado e não faz requisições de rede. Suas configurações ficam salvas só no seu navegador.

Código-fonte: https://github.com/felipefalkiner/thirdline
```

### Categoria
**Arte e design** (seção "Estilo de vida"). Alternativa: **Ferramentas** (seção "Produtividade"), mais concorrida.

### Vídeo promocional (URL do YouTube)
Opcional, pode ficar vazio.

### Imagens
| Campo | Arquivo (EN) | Arquivo (PT) |
|---|---|---|
| Ícone da loja 128×128 | `icons/icon128.png` | — |
| Capturas de tela 1280×800 (envie as 3, nesta ordem) | `screenshot-1-en.png`, `screenshot-2-en.png`, `screenshot-3-en.png` | `screenshot-1-pt.png`, `screenshot-2-pt.png`, `screenshot-3-pt.png` |
| Bloco promocional pequeno 440×280 | `promo-small-440x280-en.png` | `promo-small-440x280-pt.png` |

As capturas usam uma cena desenhada por nós (sem imagens de terceiros), e a grade nelas foi desenhada pelo `content.js` real da extensão.

### Links opcionais
- Página inicial / site: `https://github.com/felipefalkiner/thirdline`
- Suporte: `https://github.com/felipefalkiner/thirdline/issues`

---

## Aba "Privacy" (Práticas de privacidade)

### Finalidade única (Single purpose)

```
Thirdline overlays a composition grid (rule of thirds or golden ratio) on top of video players so users can check the framing of what they are watching.
```

### Justificativa — permissão `storage`

```
Used only to save the user's grid preferences (on/off, grid type, color, opacity, thickness, outline, center mark and UI language) locally with chrome.storage.local.
```

### Justificativa — acesso a sites (host permission / content script em <all_urls>)

```
The grid must be drawn over video players wherever they appear: Twitch, YouTube, news sites, personal pages and players embedded in cross-origin iframes (for example player.twitch.tv inside another site). The content script only looks for <video> elements and draws a transparent, click-through overlay on top of them. It does not read, collect, modify or transmit page content, and it makes no network requests.
```

### Código remoto (Remote code)
**No, I am not using remote code.** Todo o JavaScript está dentro do pacote.

### Uso de dados (Data usage)
- Não marque nenhum tipo de dado: a extensão não coleta nada.
- Marque as três declarações (não vende dados a terceiros, não usa para fins não relacionados, não usa para crédito/empréstimo).

### Política de privacidade
Só é obrigatória se a extensão coletar dados, e ela não coleta. Se o painel pedir mesmo assim, use:
`https://github.com/felipefalkiner/thirdline#privacy`

---

## Aba "Distribution" (Distribuição)

- **Visibilidade:** comece como **Unlisted (Não listada)** para testar com amigos pelo link; depois mude para Public.
- **Regiões:** todas.
- **Pagamento:** grátis.
