# Central de Páginas e Leads do EM CEC

## O que tem aqui
- `site/` — o que vai para o GitHub Pages
  - `index.html` — Central (lista os produtos)
  - `combo-vitalicio/` — página de vendas do Combo Vitalício (checkout Hotmart + "avise-me")
  - `mapa-gasometria/` — página de captura da isca
  - `obrigado/` — página de obrigado (entrega o PDF e convida para o Canal do WhatsApp)
  - `privacidade/` — política de privacidade (LGPD)
  - `materiais/mapa-da-gasometria.pdf` — a isca
  - `assets/config.js` — **o único arquivo que você edita**: pixels, checkout, endpoint, canal
- `apps-script/Codigo.gs` — código que grava os leads na planilha "Jarvis – Leads"

## Endereços depois de publicar (GitHub Pages com o domínio próprio)
- https://emcecpelobrasil.com.br/combo-vitalicio/
- https://emcecpelobrasil.com.br/mapa-gasometria/
- https://emcecpelobrasil.com.br/privacidade/

## Produto novo na Central
1. Copie a pasta `combo-vitalicio/` com um nome novo (ex.: `preparatorio-titulo/`) e troque o texto.
2. No `index.html`, acrescente uma linha na lista PRODUTOS.
3. No formulário, troque `value="combo-vitalicio"` pelo nome do produto e acrescente esse nome em `PRODUTOS_VALIDOS` no Apps Script.

## Pixels
Cole os IDs em `assets/config.js` (META_PIXEL_ID, GOOGLE_TAG_ID, GOOGLE_ADS_LEAD_LABEL, TIKTOK_PIXEL_ID). Eles só carregam depois que o visitante aceita os cookies. Eventos enviados: PageView, Lead (formulário) e InitiateCheckout (clique no botão de compra).

## UTMs
Use links com utm_source, utm_medium, utm_campaign, utm_content e utm_term. A página guarda a origem por 30 dias, grava junto do lead e repassa ao checkout da Hotmart (também como `src` e `sck`, que aparecem nos relatórios da Hotmart).

## Combo fora de promoção
Em `config.js`, `COMBO_ABERTO: false` esconde o preço e o botão de compra e deixa só o "avise-me".
