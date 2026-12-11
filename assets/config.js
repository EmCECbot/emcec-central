/* =========================================================
   CENTRAL EM CEC – CONFIGURAÇÃO ÚNICA
   Tudo o que muda de tempos em tempos fica aqui.
   Deixe "" (vazio) para desligar um item.
   ========================================================= */
window.EMCEC = {
  // URL do App da Web do Apps Script (termina em /exec)
  LEADS_ENDPOINT: "https://script.google.com/macros/s/AKfycbzJvg3jmlqTAUVJ-ufa64bKceRxfFAnPJoyfdFygs8BpoAqzXS1ArVkjxrW6pQDV63F/exec",

  // Pixels e tags (só carregam depois que o visitante aceita os cookies)
  META_PIXEL_ID: "1130946961055152", // Pixel Professor Élio (mesmo da Hotmart)
  GOOGLE_TAG_ID: "",        // GA4 "G-XXXXXXX" ou Google Ads "AW-XXXXXXX"
  GOOGLE_ADS_LEAD_LABEL: "",// rótulo da conversão de lead no Google Ads, ex.: "AW-XXXX/abcDEF"
  TIKTOK_PIXEL_ID: "",      // ex.: "C1ABCDEF..."

  // Combo Vitalício (Hotmart ID 9207045)
  COMBO_ABERTO: true,       // false = esconde o botão de compra e mostra só o "avise-me"
  CHECKOUT_COMBO: "https://pay.hotmart.com/V108882355J", // Página de pagamento da Hotmart (Hotlink principal)

  // Relacionamento
  CANAL_WHATSAPP: "https://chat.whatsapp.com/GAtBVoVIITqAy8JQsTkxpp", // comunidade gratuita do EM CEC no WhatsApp (leads e público geral)
  EMAIL_CONTATO: "emcecpelobrasil@gmail.com",
  WHATS_SUPORTE: "5519998671311",

  // Versão da política de privacidade registrada junto de cada lead
  POLITICA_VERSAO: "2026-12-10"
};
