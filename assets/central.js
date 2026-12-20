/* Central EM CEC – UTMs, consentimento de cookies, pixels e envio de leads */
(function () {
  var C = window.EMCEC || {};
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var inicio = Date.now();

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- UTMs: guarda a última origem por 30 dias ---------- */
  var q = new URLSearchParams(location.search);
  if (UTM.some(function (k) { return q.get(k); })) {
    var u = { t: Date.now() };
    UTM.forEach(function (k) { u[k] = (q.get(k) || "").slice(0, 150); });
    gravar("emcec_utm", JSON.stringify(u));
  }
  function utms() {
    try {
      var u = JSON.parse(ler("emcec_utm") || "{}");
      if (u.t && Date.now() - u.t > 30 * 864e5) return {};
      return u;
    } catch (e) { return {}; }
  }

  /* ---------- Links para o checkout com as UTMs ---------- */
  function montarCheckout() {
    /* data-checkout vazio = Combo (respeita COMBO_ABERTO); data-checkout="CHAVE" = link em config.js */
    document.querySelectorAll("[data-checkout]").forEach(function (a) {
      var chave = a.getAttribute("data-checkout");
      var base = chave ? C[chave] : C.CHECKOUT_COMBO;
      if (!base || (!chave && !C.COMBO_ABERTO)) { a.hidden = true; return; }
      var url = new URL(base);
      var u = utms();
      UTM.forEach(function (k) { if (u[k]) url.searchParams.set(k, u[k]); });
      /* src e sck sempre preenchidos: sobrescrevem qualquer padrão da Hotmart (ex.: src=teste) */
      var pagina = (location.pathname.split("/").filter(Boolean)[0] || "central").slice(0, 60);
      url.searchParams.set("src", (u.utm_source || "site").slice(0, 60));
      url.searchParams.set("sck", (u.utm_campaign || pagina).slice(0, 60));
      a.href = url.toString();
      a.addEventListener("click", function () { evento("InitiateCheckout"); });
    });
    var comboOn = !!(C.CHECKOUT_COMBO && C.COMBO_ABERTO);
    document.querySelectorAll("[data-se-fechado]").forEach(function (el) { el.hidden = comboOn; });
    document.querySelectorAll("[data-se-aberto]").forEach(function (el) { el.hidden = !comboOn; });
  }

  /* ---------- Pixels (desde a abertura, até a pessoa recusar) ---------- */
  var pixelsOn = false;
  function carregarScript(src) {
    var s = document.createElement("script"); s.async = true; s.src = src;
    document.head.appendChild(s);
  }
  function ligarPixels() {
    if (pixelsOn) return; pixelsOn = true;
    if (C.META_PIXEL_ID) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", C.META_PIXEL_ID); fbq("track", "PageView");
      compra();
    }
    if (C.GOOGLE_TAG_ID) {
      carregarScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GOOGLE_TAG_ID));
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag("js", new Date()); gtag("config", C.GOOGLE_TAG_ID);
    }
    if (C.TIKTOK_PIXEL_ID) {
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
        ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } };
        for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
        ttq.load = function (e) { var s = d.createElement("script"); s.async = true; s.src = "https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=" + e + "&lib=" + t; d.head.appendChild(s) };
        ttq.load(C.TIKTOK_PIXEL_ID); ttq.page(); }(window, document, "ttq");
    }
  }
  function evento(nome) {
    if (!pixelsOn) return;
    try { if (window.fbq) fbq("track", nome); } catch (e) {}
    try {
      if (window.gtag) {
        if (nome === "Lead") {
          gtag("event", "generate_lead");
          if (C.GOOGLE_ADS_LEAD_LABEL) gtag("event", "conversion", { send_to: C.GOOGLE_ADS_LEAD_LABEL });
        } else gtag("event", "begin_checkout");
      }
    } catch (e) {}
    try { if (window.ttq) ttq.track(nome === "Lead" ? "SubmitForm" : "InitiateCheckout"); } catch (e) {}
  }
  window.emcecEvento = evento;

  /* ---------- Compra (páginas de boas-vindas) ----------
     A página define window.EMCEC_COMPRA = {produto, valor, moeda}. O Purchase sai uma vez por produto
     neste navegador, só com o aceite de cookies (o mesmo dos outros eventos). */
  function compra() {
    var c = window.EMCEC_COMPRA;
    if (!c || !window.fbq) return;
    var chave = "emcec_compra_" + c.produto;
    if (ler(chave)) return;
    var dados = { currency: c.moeda || "BRL", content_name: c.produto, content_type: "product" };
    if (c.valor) dados.value = c.valor;
    try { fbq("track", "Purchase", dados, { eventID: chave + "_" + new Date().toISOString().slice(0, 10) }); gravar(chave, Date.now()); } catch (e) {}
  }

  function recusar() {
    pixelsOn = false;
    try { if (window.fbq) fbq("consent", "revoke"); } catch (e) {}
    try { if (window.gtag) gtag("consent", "update", { analytics_storage: "denied", ad_storage: "denied" }); } catch (e) {}
    try { if (window.ttq && ttq.disableCookie) ttq.disableCookie(); } catch (e) {}
  }

  /* ---------- Banner de cookies ---------- */
  function banner() {
    var temPixel = C.META_PIXEL_ID || C.GOOGLE_TAG_ID || C.TIKTOK_PIXEL_ID;
    var escolha = ler("emcec_cookies");
    if (escolha === "sim") { ligarPixels(); return; }
    if (escolha === "nao" || !temPixel) return;
    /* Sem escolha ainda: a medição começa ao abrir a página (decisão do Elio, 20/12/2026);
       o aviso continua e "Só os essenciais" desliga tudo na hora e nas próximas visitas. */
    ligarPixels();
    var b = document.createElement("div");
    b.className = "cookies"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Cookies");
    b.innerHTML = '<p>Usamos cookies de medição (Meta, Google e TikTok) para entender de onde vêm as visitas e melhorar os anúncios. Se preferir, clique em “Só os essenciais” e a medição é desligada. <a href="' + raiz() + 'privacidade/">Política de privacidade</a></p>' +
      '<div><button type="button" class="btn sec" data-c="nao">Só os essenciais</button><button type="button" class="btn" data-c="sim">Aceitar</button></div>';
    b.addEventListener("click", function (ev) {
      var v = ev.target.getAttribute && ev.target.getAttribute("data-c");
      if (!v) return;
      gravar("emcec_cookies", v); b.remove();
      if (v === "sim") ligarPixels();
      else recusar();
    });
    document.body.appendChild(b);
  }
  function raiz() { return document.documentElement.getAttribute("data-raiz") || "./"; }

  /* ---------- Formulários de lead ---------- */
  function ligarFormularios() {
    document.querySelectorAll("form[data-lead]").forEach(function (f) {
      var whats = f.querySelector("[name=whatsapp]");
      var cw = f.querySelector("[name=consent_whatsapp]");
      if (whats && cw) whats.addEventListener("input", function () { cw.closest(".check").hidden = !whats.value.trim(); });
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var msg = f.querySelector(".msg");
        var btn = f.querySelector("button[type=submit]");
        if (!f.reportValidity()) return;
        if (!C.LEADS_ENDPOINT) { msg.textContent = "Formulário ainda não conectado à planilha (falta a URL do Apps Script em config.js)."; return; }
        var d = new URLSearchParams();
        new FormData(f).forEach(function (v, k) { d.append(k, v); });
        d.set("consent_email", f.querySelector("[name=consent_email]").checked ? "sim" : "nao");
        if (cw) d.set("consent_whatsapp", cw.checked ? "sim" : "nao");
        d.set("pagina", location.href.split("?")[0]);
        d.set("politica", C.POLITICA_VERSAO);
        d.set("tempo_ms", String(Date.now() - inicio));
        var u = utms(); UTM.forEach(function (k) { d.set(k, u[k] || ""); });
        btn.disabled = true; msg.textContent = "Enviando…";
        fetch(C.LEADS_ENDPOINT, { method: "POST", mode: "no-cors", body: d })
          .then(function () {
            evento("Lead");
            setTimeout(function () { location.href = f.getAttribute("data-obrigado"); }, 350);
          })
          .catch(function () {
            btn.disabled = false;
            msg.textContent = "Não consegui enviar agora. Confira sua conexão e tente de novo.";
          });
      });
    });
  }

  function iniciar() { montarCheckout(); ligarFormularios(); banner();
    document.querySelectorAll("[data-ano]").forEach(function (e) { e.textContent = new Date().getFullYear(); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
