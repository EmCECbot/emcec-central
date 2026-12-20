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

  // Páginas de vendas (links de pagamento da Hotmart)
  CHECKOUT_EMCEC_ANUAL: "https://pay.hotmart.com/V70981078P?off=k2mlxdb5",   // EM CEC DIGITAL assinatura, plano anual (2113894)
  CHECKOUT_EMCEC_VITALICIO: "https://pay.hotmart.com/Q108879593K",          // EM CEC DIGITAL Vitalício (9205182)
  CHECKOUT_GASO_ANUAL: "https://pay.hotmart.com/T108933243J",               // Imersão em Gasometria 2.0 Assinatura (9240414)
  CHECKOUT_GASO_VITALICIO: "https://pay.hotmart.com/T108879679B",           // Imersão em Gasometria 2.0 Vitalício (9205238)

  CHECKOUT_DESMIST: "https://pay.hotmart.com/C108738652I",               // Desmistificando a Perfusão (9116542), R$ 97 ou 3x

  // E-books · Coleção Primeiros Passos na Perfusão (Hotmart 9248964, 9248980, 9248993; coleção dos 3 = 9249110)
  CHECKOUT_EBOOK_1: "https://pay.hotmart.com/B108946617P",      // 5 Passos para Você Ser Perfusionista, R$ 19,90
  CHECKOUT_EBOOK_2: "https://pay.hotmart.com/D108946641F",      // Guia de Estudo para o Centro Formador, R$ 19,90
  CHECKOUT_EBOOK_3: "https://pay.hotmart.com/E108946663F",      // Os 7 Atributos para Ser Perfusionista, R$ 19,90
  CHECKOUT_EBOOK_COMBO: "https://pay.hotmart.com/E108946837J",  // Combo dos 3 e-books, R$ 29,90

  // Relacionamento
  CANAL_WHATSAPP: "https://chat.whatsapp.com/GAtBVoVIITqAy8JQsTkxpp", // comunidade gratuita do EM CEC no WhatsApp (leads e público geral)
  EMAIL_CONTATO: "emcecpelobrasil@gmail.com",
  WHATS_SUPORTE: "5519998671311",

  // Versão da política de privacidade registrada junto de cada lead
  POLITICA_VERSAO: "2026-12-10"
};
