/* =========================================================================
   RST3D — Fonctionnement du site (onglets, galerie, panier, paiement)
   Normalement, vous n'avez pas besoin de modifier ce fichier :
   les réglages sont dans config.js et le catalogue dans produits.js.
   ========================================================================= */
(function () {
  "use strict";

  const C = window.CONFIG || {};
  const PRODUITS = (window.PRODUITS || []).filter((p) => p && p.id);
  const CART_KEY = "rst3d-panier-v1";
  const DELIVERY_KEY = "rst3d-livraison";

  /* ----------------------------------------------------------- utilitaires */
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const cents = (euros) => Math.round(Number(euros || 0) * 100);
  const money = (c) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: C.devise || "EUR" });
  const amount = (c) => (c / 100).toFixed(2);
  const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + "…" : String(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const findProduct = (id) => PRODUITS.find((p) => p.id === id);
  const forSale = (p) => p && typeof p.prix === "number" && p.prix >= 0;
  const imagesOf = (p) => (Array.isArray(p.images) && p.images.length ? p.images : ["assets/img/logo-800.jpg"]);
  const choiceLabel = (c) => (typeof c === "string" ? c : c.label);
  const choiceExtra = (c) => (typeof c === "string" ? 0 : cents(c.prix));
  const isText = (o) => o.type === "texte";
  const categories = () => [...new Set(PRODUITS.map((p) => p.categorie).filter(Boolean))];

  function minPrice(p) {
    let c = cents(p.prix);
    (p.options || []).forEach((o) => { if (!isText(o) && o.choix?.length) c += Math.min(...o.choix.map(choiceExtra)); });
    return c;
  }
  function hasExtras(p) {
    return (p.options || []).some((o) => !isText(o) && (o.choix || []).some((c) => choiceExtra(c) !== 0));
  }

  /* ----------------------------------------------------------- réglages affichés */
  function applyConfig() {
    $$("[data-config]").forEach((el) => { const v = C[el.dataset.config]; if (v) el.textContent = v; });
    $$("[data-config-mail]").forEach((a) => { a.href = "mailto:" + C.email; a.textContent = C.email; });
    $("#year").textContent = new Date().getFullYear();
    $("#test-banner").hidden = !(C.paypal && C.paypal.clientId === "test");

    const r = C.reseaux || {};
    const socials = [["instagram", "Instagram", "instagram"], ["facebook", "Facebook", "facebook"], ["tiktok", "TikTok", "music"]]
      .filter(([k]) => r[k])
      .map(([k, label, ic]) => `<a href="${esc(r[k])}" target="_blank" rel="noopener" aria-label="${label}">${icon(ic)}</a>`)
      .join("");
    $("#footer-contact").innerHTML =
      (C.email ? `<p>${icon("mail")}<a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>` : "") +
      (C.telephone ? `<p>${icon("phone")}<a href="tel:${esc(C.telephone.replace(/\s/g, ""))}">${esc(C.telephone)}</a></p>` : "") +
      (C.zone ? `<p>${icon("pin")}<span>${esc(C.zone)}</span></p>` : "") +
      (socials ? `<div class="socials">${socials}</div>` : "");
  }

  /* ----------------------------------------------------------- onglets (navigation) */
  const pages = $$("[data-page]");
  let firstRoute = true;

  function route() {
    const hash = decodeURIComponent(location.hash.slice(1)) || "presentation";
    let page = pages.find((p) => p.id === hash);
    let target = null;
    if (!page) {
      target = document.getElementById(hash);
      page = (target && target.closest("[data-page]")) || pages[0];
    }
    pages.forEach((p) => p.classList.toggle("is-active", p === page));
    $$(".main-nav a").forEach((a) => {
      if (a.dataset.route === page.id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = `${C.nomBoutique || "RST3D"} — ${page.dataset.title || ""}`;

    if (page.id === "paiement") renderCheckout();

    if (target) {
      target.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
      if (!firstRoute) $("h1", page)?.focus({ preventScroll: true });
    }
    firstRoute = false;
  }

  // Un clic sur le lien de la page déjà affichée la fait remonter en haut
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href") === location.hash && a.getAttribute("href").length > 1) {
      e.preventDefault();
      route();
    }
  });
  window.addEventListener("hashchange", route);

  /* ----------------------------------------------------------- galerie et boutique */
  function galleryTile(p) {
    const imgs = imagesOf(p);
    return `<figure class="g-item" data-cat="${esc(p.categorie)}">
      <button class="g-btn" type="button" data-open="${esc(p.id)}" aria-label="Agrandir : ${esc(p.nom)}">
        <img src="${esc(imgs[0])}" alt="${esc(p.nom)}" width="600" height="450" loading="lazy" decoding="async">
        ${imgs.length > 1 ? `<span class="g-count">${imgs.length} photos</span>` : ""}
        <figcaption class="g-cap"><span class="g-cat">${esc(p.categorie)}</span><span class="g-name">${esc(p.nom)}</span></figcaption>
      </button>
    </figure>`;
  }

  function productCard(p) {
    const needsChoice = (p.options || []).length > 0;
    return `<article class="p-card" data-cat="${esc(p.categorie)}">
      <button class="p-media" type="button" data-open="${esc(p.id)}" aria-label="Voir : ${esc(p.nom)}">
        <img src="${esc(imagesOf(p)[0])}" alt="${esc(p.nom)}" width="600" height="450" loading="lazy" decoding="async">
        ${p.nouveau ? '<span class="badge">Nouveau</span>' : ""}
      </button>
      <div class="p-body">
        <p class="p-cat">${esc(p.categorie)}</p>
        <h3 class="p-name">${esc(p.nom)}</h3>
        <p class="p-desc">${esc(p.description)}</p>
        <div class="p-foot">
          <span class="p-price">${hasExtras(p) ? "<small>dès </small>" : ""}${money(minPrice(p))}</span>
          ${needsChoice
            ? `<button class="btn btn-primary btn-sm" type="button" data-open="${esc(p.id)}">Personnaliser</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-add="${esc(p.id)}">${icon("cart")}Ajouter</button>`}
        </div>
      </div>
    </article>`;
  }

  function renderCatalog() {
    const featured = [...PRODUITS].sort((a, b) => (b.nouveau ? 1 : 0) - (a.nouveau ? 1 : 0));
    $("#home-gallery").innerHTML = featured.slice(0, 4).map(galleryTile).join("");
    $("#gallery-grid").innerHTML = PRODUITS.map(galleryTile).join("");
    const shop = PRODUITS.filter(forSale);
    $("#product-grid").innerHTML = shop.length
      ? shop.map(productCard).join("")
      : '<p class="small">Aucun article en vente pour le moment. <a href="#devis">Demandez un devis</a>.</p>';

    $$("[data-filters]").forEach((bar) => {
      const grid = bar.dataset.filters === "gallery" ? $("#gallery-grid") : $("#product-grid");
      const list = bar.dataset.filters === "gallery" ? PRODUITS : shop;
      const cats = categories().filter((c) => list.some((p) => p.categorie === c));
      if (cats.length < 2) { bar.hidden = true; return; }
      bar.innerHTML = ["Tout", ...cats]
        .map((c, i) => `<button class="filter" type="button" data-cat="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`)
        .join("");
      bar.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter");
        if (!btn) return;
        $$(".filter", bar).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        $$("[data-cat]", grid).forEach((item) => { item.hidden = btn.dataset.cat !== "Tout" && item.dataset.cat !== btn.dataset.cat; });
      });
    });
  }

  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) { openProduct(open.dataset.open); return; }
    const add = e.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add, {}, 1);
  });

  /* ----------------------------------------------------------- fiche produit */
  const dialog = $("#product-dialog");

  function openProduct(id) {
    const p = findProduct(id);
    if (!p) return;
    const imgs = imagesOf(p);
    const optionsHtml = (p.options || []).map((o, i) => {
      const fid = `pd-opt-${i}`;
      if (isText(o)) {
        const max = o.max || 40;
        return `<label class="field" for="${fid}">${esc(o.nom)}${o.obligatoire ? " *" : ""}
          <input id="${fid}" name="${esc(o.nom)}" maxlength="${max}" ${o.obligatoire ? "required" : ""} autocomplete="off" data-counter>
          <span class="counter">0 / ${max}</span></label>`;
      }
      const opts = (o.choix || []).map((c, j) => {
        const x = choiceExtra(c);
        return `<option value="${j}">${esc(choiceLabel(c))}${x ? ` (${x > 0 ? "+" : ""}${money(x)})` : ""}</option>`;
      }).join("");
      return `<label class="field" for="${fid}">${esc(o.nom)}<select id="${fid}" name="${esc(o.nom)}">${opts}</select></label>`;
    }).join("");

    $("#pd-content").innerHTML = `
      <div class="pd-media">
        <img class="pd-main" src="${esc(imgs[0])}" alt="${esc(p.nom)}" width="600" height="450">
        ${imgs.length > 1 ? `<div class="pd-thumbs">${imgs.map((src, i) =>
          `<button type="button" data-thumb="${esc(src)}" aria-current="${i === 0}" aria-label="Photo ${i + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
      </div>
      <div class="pd-info">
        <p class="p-cat">${esc(p.categorie)}</p>
        <h2 id="pd-title">${esc(p.nom)}</h2>
        ${forSale(p) ? `<p class="pd-price" id="pd-price">${money(minPrice(p))}</p>` : '<p class="pd-price">Sur devis</p>'}
        <p class="pd-desc">${esc(p.description)}</p>
        ${forSale(p) ? `
        <form class="pd-form" id="pd-form" novalidate>
          ${optionsHtml}
          <div class="pd-actions">
            <div class="field">Quantité
              <div class="qty">
                <button type="button" data-step="-1" aria-label="Diminuer">${icon("minus")}</button>
                <input type="number" name="__qty" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantité">
                <button type="button" data-step="1" aria-label="Augmenter">${icon("plus")}</button>
              </div>
            </div>
            <button class="btn btn-primary" type="submit">${icon("cart")}<span>Ajouter au panier</span></button>
          </div>
          <p class="form-msg" role="status" aria-live="polite"></p>
        </form>
        <p class="pd-note">Fabriqué à la commande — ${esc(C.delaiFabrication || "")}.</p>` : `
        <p class="pd-note">Cette réalisation est faite sur demande&nbsp;: décrivez votre besoin, nous vous envoyons un devis gratuit.</p>
        <a class="btn btn-primary btn-block" href="#devis" data-devis="${esc(p.id)}">Demander un devis ${icon("arrow")}</a>`}
      </div>`;

    const form = $("#pd-form");
    if (form) {
      const update = () => {
        const { unit } = readProductForm(p, form);
        const q = clampQty($('[name="__qty"]', form).value);
        $("#pd-price").textContent = money(unit);
        $('button[type="submit"] span', form).textContent = `Ajouter au panier — ${money(unit * q)}`;
      };
      form.addEventListener("input", (e) => {
        if (e.target.matches("[data-counter]")) {
          e.target.nextElementSibling.textContent = `${e.target.value.length} / ${e.target.maxLength}`;
          e.target.closest(".field").classList.remove("invalid");
        }
        update();
      });
      form.addEventListener("click", (e) => {
        const step = e.target.closest("[data-step]");
        if (!step) return;
        const input = $('[name="__qty"]', form);
        input.value = clampQty(Number(input.value) + Number(step.dataset.step));
        update();
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const missing = $$("input[required]", form).filter((i) => !i.value.trim());
        $$(".field", form).forEach((f) => f.classList.remove("invalid"));
        if (missing.length) {
          missing.forEach((i) => i.closest(".field").classList.add("invalid"));
          $(".form-msg", form).className = "form-msg err";
          $(".form-msg", form).textContent = "Merci de remplir les champs obligatoires (*).";
          missing[0].focus();
          return;
        }
        const { options } = readProductForm(p, form);
        addToCart(p.id, options, clampQty($('[name="__qty"]', form).value));
        dialog.close();
      });
      update();
    }

    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  // Lit les choix du client et calcule le prix unitaire
  function readProductForm(p, form) {
    const options = {};
    let unit = cents(p.prix);
    (p.options || []).forEach((o, i) => {
      const el = $(`#pd-opt-${i}`, form);
      if (!el) return;
      if (isText(o)) {
        const v = el.value.trim();
        if (v) options[o.nom] = v;
      } else {
        const c = o.choix[Number(el.value)] ?? o.choix[0];
        options[o.nom] = choiceLabel(c);
        unit += choiceExtra(c);
      }
    });
    return { options, unit };
  }

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    const thumb = e.target.closest("[data-thumb]");
    if (thumb) {
      $(".pd-main", dialog).src = thumb.dataset.thumb;
      $$("[data-thumb]", dialog).forEach((b) => b.setAttribute("aria-current", String(b === thumb)));
    }
    const devis = e.target.closest("[data-devis]");
    if (devis) {
      const p = findProduct(devis.dataset.devis);
      const form = $("#devis-form");
      if (p && form) {
        const type = form.elements.namedItem("type");
        const desc = form.elements.namedItem("description");
        if ([...type.options].some((o) => o.value === p.categorie)) type.value = p.categorie;
        if (!desc.value) desc.value = `Projet similaire à « ${p.nom} » : `;
      }
      dialog.close();
    }
  });

  /* ----------------------------------------------------------- panier */
  const clampQty = (n) => Math.min(99, Math.max(1, Math.round(Number(n)) || 1));
  let cart = loadCart();

  function lineUnit(line) {
    const p = findProduct(line.id);
    let c = cents(p.prix);
    (p.options || []).forEach((o) => {
      if (isText(o)) return;
      const choice = (o.choix || []).find((ch) => choiceLabel(ch) === line.options[o.nom]);
      if (choice) c += choiceExtra(choice);
    });
    return c;
  }

  // Un article du panier reste valable seulement s'il existe toujours dans le catalogue
  function validLine(l) {
    const p = l && findProduct(l.id);
    if (!forSale(p) || typeof l.options !== "object" || !l.options) return false;
    return (p.options || []).every((o) => {
      const v = l.options[o.nom];
      if (isText(o)) return v === undefined ? !o.obligatoire : typeof v === "string" && v.length <= (o.max || 40);
      return (o.choix || []).some((c) => choiceLabel(c) === v);
    });
  }

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter(validLine).map((l) => ({ ...l, qty: clampQty(l.qty) })) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* navigation privée */ }
    updateBadges();
    if ($("#paiement").classList.contains("is-active")) renderCheckout();
  }

  function addToCart(id, options, qty) {
    const p = findProduct(id);
    if (!forSale(p)) return;
    const key = id + "|" + JSON.stringify(options);
    const existing = cart.find((l) => l.key === key);
    if (existing) existing.qty = clampQty(existing.qty + qty);
    else cart.push({ key, id, options, qty: clampQty(qty) });
    saveCart();
    $$(".cart-count").forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
    toast(`${p.nom} ajouté au panier`, '<a href="#paiement">Voir le panier</a>');
  }

  const subtotal = () => cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  const itemCount = () => cart.reduce((s, l) => s + l.qty, 0);

  function updateBadges() {
    const n = itemCount();
    $$(".cart-count").forEach((b) => { b.hidden = n === 0; b.textContent = n; });
    $("[data-cart-total]").textContent = n ? money(subtotal()) : "";
    $(".cart-link").setAttribute("aria-label", n ? `Voir le panier (${n} article${n > 1 ? "s" : ""})` : "Voir le panier");
  }

  /* ----------------------------------------------------------- livraison */
  const deliveries = (C.livraison || []).filter((d) => d && d.id);
  let deliveryId = (() => {
    try { return localStorage.getItem(DELIVERY_KEY); } catch (e) { return null; }
  })();
  const delivery = () => deliveries.find((d) => d.id === deliveryId) || deliveries[0] || { id: "aucune", label: "—", prix: 0, adresse: false };

  function shippingCost(sub) {
    const d = delivery();
    const free = cents(C.livraisonOfferteDes);
    if (free > 0 && sub >= free) return 0;
    return cents(d.prix);
  }

  /* ----------------------------------------------------------- page paiement */
  function optionsText(options) {
    return Object.entries(options).map(([k, v]) => `${k} : ${v}`).join(" · ");
  }

  function renderCheckout() {
    const empty = cart.length === 0;
    const done = !$("#order-success").hidden;
    $("#cart-empty").hidden = !empty || done;
    $("#checkout").hidden = empty;
    if (empty) return;
    $("#order-success").hidden = true;

    $("#cart-lines").innerHTML = cart.map((l) => {
      const p = findProduct(l.id);
      const unit = lineUnit(l);
      const opts = optionsText(l.options);
      return `<li class="line" data-key="${esc(l.key)}">
        <img class="line-img" src="${esc(imagesOf(p)[0])}" alt="" width="84" height="84" loading="lazy">
        <div class="line-info">
          <p class="line-name">${esc(p.nom)}</p>
          ${opts ? `<p class="line-opts">${esc(opts)}</p>` : ""}
          <p class="line-unit">${money(unit)} / unité</p>
        </div>
        <div class="qty qty-sm">
          <button type="button" data-line-step="-1" aria-label="Diminuer la quantité">${icon("minus")}</button>
          <input type="number" value="${l.qty}" min="1" max="99" inputmode="numeric" aria-label="Quantité de ${esc(p.nom)}" data-line-qty>
          <button type="button" data-line-step="1" aria-label="Augmenter la quantité">${icon("plus")}</button>
        </div>
        <p class="line-total">${money(unit * l.qty)}</p>
        <button class="line-remove" type="button" data-line-remove aria-label="Retirer ${esc(p.nom)} du panier">${icon("trash")}</button>
      </li>`;
    }).join("");

    $("#delivery").innerHTML = deliveries.map((d) => `
      <label class="delivery-opt">
        <input type="radio" name="livraison" value="${esc(d.id)}" ${d.id === delivery().id ? "checked" : ""}>
        <span><strong>${esc(d.label)}</strong>${d.delai ? `<small>${esc(d.delai)}</small>` : ""}</span>
        <b>${cents(d.prix) ? money(cents(d.prix)) : "Gratuit"}</b>
      </label>`).join("");

    renderTotals();
    loadPayPal();
  }

  function renderTotals() {
    const sub = subtotal();
    const ship = shippingCost(sub);
    $("#t-sub").textContent = money(sub);
    $("#t-ship").textContent = ship ? money(ship) : (cents(delivery().prix) ? "Offerte" : "Gratuit");
    $("#t-total").textContent = money(sub + ship);

    const free = cents(C.livraisonOfferteDes);
    const hint = $("#free-hint");
    if (free > 0 && cents(delivery().prix) > 0) {
      hint.hidden = false;
      hint.textContent = sub >= free
        ? "Livraison offerte sur votre commande !"
        : `Plus que ${money(free - sub)} pour profiter de la livraison offerte.`;
    } else {
      hint.hidden = true;
    }

    const alt = $("#alt-pay");
    alt.hidden = !C.autrePaiement;
    const addr = $("[data-needs-address]", alt);
    addr.hidden = !delivery().adresse;
    $("textarea", addr).required = !!delivery().adresse;
    syncPayButtons();
  }

  $("#cart-lines").addEventListener("click", (e) => {
    const li = e.target.closest(".line");
    if (!li) return;
    const line = cart.find((l) => l.key === li.dataset.key);
    if (!line) return;
    if (e.target.closest("[data-line-remove]")) {
      cart = cart.filter((l) => l !== line);
      saveCart();
      toast("Article retiré du panier");
    } else if (e.target.closest("[data-line-step]")) {
      const step = Number(e.target.closest("[data-line-step]").dataset.lineStep);
      if (line.qty + step < 1) return;
      line.qty = clampQty(line.qty + step);
      saveCart();
    }
  });
  $("#cart-lines").addEventListener("change", (e) => {
    if (!e.target.matches("[data-line-qty]")) return;
    const line = cart.find((l) => l.key === e.target.closest(".line").dataset.key);
    if (line) { line.qty = clampQty(e.target.value); saveCart(); }
  });
  $("#delivery").addEventListener("change", (e) => {
    if (e.target.name !== "livraison") return;
    deliveryId = e.target.value;
    try { localStorage.setItem(DELIVERY_KEY, deliveryId); } catch (err) { /* ignore */ }
    renderTotals();
  });
  $("#cgv-ok").addEventListener("change", () => {
    $("#cgv-ok").closest(".check").classList.remove("invalid");
    syncPayButtons();
  });

  /* ----------------------------------------------------------- PayPal */
  let paypalState = "idle"; // idle | loading | ready | error
  let paypalActions = null;

  function payStatus(text, isError) {
    const el = $("#pay-status");
    el.textContent = text || "";
    el.classList.toggle("err", !!isError);
  }

  function canPay() {
    return cart.length > 0 && $("#cgv-ok").checked;
  }

  function syncPayButtons() {
    if (!paypalActions) return;
    if (canPay()) paypalActions.enable();
    else paypalActions.disable();
  }

  function loadPayPal() {
    if (paypalState !== "idle") return;
    const clientId = C.paypal && C.paypal.clientId;
    const host = $("#paypal-buttons");
    if (!clientId) {
      paypalState = "error";
      payStatus("Le paiement en ligne n'est pas encore configuré.", true);
      return;
    }
    paypalState = "loading";
    host.innerHTML = '<div class="pay-loading"><span class="spinner"></span>Chargement du paiement sécurisé…</div>';
    const s = document.createElement("script");
    s.src = "https://www.paypal.com/sdk/js?" + new URLSearchParams({
      "client-id": clientId,
      currency: C.devise || "EUR",
      intent: "capture",
      locale: "fr_FR",
      components: "buttons",
    });
    s.dataset.namespace = "paypal";
    s.onload = () => {
      if (!window.paypal || !window.paypal.Buttons) return paypalFailed();
      paypalState = "ready";
      renderPayPalButtons();
    };
    s.onerror = paypalFailed;
    document.head.appendChild(s);
  }

  function paypalFailed() {
    paypalState = "error";
    $("#paypal-buttons").innerHTML = "";
    payStatus("Le module PayPal n'a pas pu se charger (connexion ou bloqueur de publicité ?). Rechargez la page, ou utilisez « Payer autrement » ci-dessous.", true);
    if (C.autrePaiement) $("#alt-pay").open = true;
  }

  function renderPayPalButtons() {
    const host = $("#paypal-buttons");
    host.innerHTML = "";
    window.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "pill", label: "pay", height: 46, tagline: false },

      onInit(data, actions) {
        paypalActions = actions;
        syncPayButtons();
      },

      onClick(data, actions) {
        if (!cart.length) {
          payStatus("Votre panier est vide.", true);
          return actions.reject();
        }
        if (!$("#cgv-ok").checked) {
          $("#cgv-ok").closest(".check").classList.add("invalid");
          payStatus("Merci d'accepter les conditions générales de vente avant de payer.", true);
          $("#cgv-ok").focus();
          return actions.reject();
        }
        payStatus("");
        return actions.resolve();
      },

      createOrder(data, actions) {
        currentOrder = buildOrder();
        return actions.order.create(currentOrder.paypal);
      },

      onApprove(data, actions) {
        payStatus("Validation du paiement…");
        return actions.order.capture().then((details) => {
          if (details && details.status && details.status !== "COMPLETED") {
            payStatus("Le paiement n'a pas pu être finalisé. Aucun montant n'a été débité, vous pouvez réessayer.", true);
            return;
          }
          orderPaid(details || {});
        });
      },

      onCancel() {
        payStatus("Paiement annulé. Votre panier est conservé.");
      },

      onError(err) {
        console.error("PayPal :", err);
        payStatus("Une erreur est survenue avec PayPal. Réessayez dans un instant ou utilisez « Payer autrement ».", true);
      },
    }).render(host).catch((err) => {
      console.error("PayPal :", err);
      paypalFailed();
    });
  }

  let currentOrder = null;

  function newReference() {
    const d = new Date();
    const date = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0");
    return `RST-${date}-${rand}`;
  }

  // Construit la commande envoyée à PayPal (montants recalculés depuis le catalogue)
  function buildOrder() {
    const ref = newReference();
    const cur = C.devise || "EUR";
    const sub = subtotal();
    const ship = shippingCost(sub);
    const d = delivery();
    const note = $("#order-note").value.trim();
    const items = cart.map((l) => {
      const p = findProduct(l.id);
      const item = {
        name: cut(p.nom, 127),
        unit_amount: { currency_code: cur, value: amount(lineUnit(l)) },
        quantity: String(l.qty),
        sku: cut(p.id, 127),
        category: "PHYSICAL_GOODS",
      };
      const opts = optionsText(l.options);
      if (opts) item.description = cut(opts, 127);
      return item;
    });
    return {
      ref,
      sub,
      ship,
      total: sub + ship,
      delivery: d,
      note,
      lines: cart.map((l) => ({ ...l })),
      paypal: {
        intent: "CAPTURE",
        purchase_units: [{
          custom_id: ref,
          description: cut(`Commande ${C.nomBoutique || "RST3D"} ${ref} — ${d.label}${note ? " — Note : " + note : ""}`, 127),
          amount: {
            currency_code: cur,
            value: amount(sub + ship),
            breakdown: {
              item_total: { currency_code: cur, value: amount(sub) },
              shipping: { currency_code: cur, value: amount(ship) },
            },
          },
          items,
        }],
        application_context: {
          brand_name: cut(C.nomBoutique || "RST3D", 127),
          shipping_preference: d.adresse ? "GET_FROM_FILE" : "NO_SHIPPING",
          user_action: "PAY_NOW",
        },
      },
    };
  }

  function orderSummaryText(order) {
    const lines = order.lines.map((l) => {
      const p = findProduct(l.id);
      const opts = optionsText(l.options);
      return `- ${l.qty} × ${p.nom}${opts ? " (" + opts + ")" : ""} = ${money(lineUnit(l) * l.qty)}`;
    });
    return [
      ...lines,
      `Sous-total : ${money(order.sub)}`,
      `Livraison (${order.delivery.label}) : ${money(order.ship)}`,
      `TOTAL : ${money(order.total)}`,
    ].join("\n");
  }

  function orderPaid(details) {
    const order = currentOrder || buildOrder();
    const payer = details.payer || {};
    const name = [payer.name?.given_name, payer.name?.surname].filter(Boolean).join(" ");
    const shipping = details.purchase_units?.[0]?.shipping;
    const address = shipping?.address
      ? [shipping.name?.full_name, shipping.address.address_line_1, shipping.address.address_line_2,
         [shipping.address.postal_code, shipping.address.admin_area_2].filter(Boolean).join(" "), shipping.address.country_code]
        .filter(Boolean).join(", ")
      : "—";

    // Copie de la commande envoyée à l'atelier (si Formspree est configuré)
    if (C.formspree) {
      sendMessage(`Nouvelle commande payée ${order.ref} — ${money(order.total)}`, {
        "Référence": order.ref,
        "Transaction PayPal": details.id || "",
        "Client": name || "—",
        "Email": payer.email_address || "—",
        "Livraison": order.delivery.label,
        "Adresse": address,
        "Message": order.note || "—",
        "Détail": orderSummaryText(order),
      }, payer.email_address, { noMailto: true }).catch(() => {});
    }

    cart = [];
    currentOrder = null;
    $("#order-note").value = "";
    $("#cgv-ok").checked = false;
    saveCart();
    showSuccess(order.ref,
      `${name ? name + ", votre" : "Votre"} paiement de ${money(order.total)} a bien été reçu. ` +
      `Un reçu vous est envoyé par PayPal${payer.email_address ? " à " + payer.email_address : ""}. ` +
      `Nous lançons la fabrication et vous tenons informé(e). Une question ? Écrivez-nous à ${C.email} en indiquant votre référence.`);
  }

  function showSuccess(ref, text) {
    $("#checkout").hidden = true;
    $("#cart-empty").hidden = true;
    const box = $("#order-success");
    $(".success-ref", box).textContent = ref ? "Référence : " + ref : "";
    $(".success-text", box).textContent = text;
    box.hidden = false;
    if (location.hash !== "#paiement") location.hash = "#paiement";
    window.scrollTo(0, 0);
    box.focus({ preventScroll: true });
  }

  /* ----------------------------------------------------------- envoi des formulaires */
  // Envoie via Formspree si configuré, sinon ouvre l'application email du visiteur
  async function sendMessage(subject, data, replyTo, opts = {}) {
    if (C.formspree) {
      const res = await fetch(C.formspree, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: subject, email: replyTo || undefined, ...data }),
      });
      if (!res.ok) throw new Error("Formspree " + res.status);
      return "sent";
    }
    if (opts.noMailto) return "skipped";
    const body = Object.entries(data).map(([k, v]) => `${k} : ${v}`).join("\n");
    window.location.href = `mailto:${C.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return "mailto";
  }

  function validateForm(form) {
    let firstBad = null;
    $$(".field, .check", form).forEach((f) => f.classList.remove("invalid"));
    $$("input, select, textarea", form).forEach((el) => {
      if (el.closest("[hidden]") || el.name === "_gotcha") return;
      const v = el.type === "checkbox" ? el.checked : el.value.trim();
      const bad = (el.required && !v) || (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      if (bad) {
        el.closest(".field, .check")?.classList.add("invalid");
        firstBad = firstBad || el;
      }
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function formMessage(form, text, ok) {
    const el = $(".form-msg", form);
    el.className = "form-msg " + (ok ? "ok" : "err");
    el.textContent = text;
  }

  async function submitWith(form, subject, data, replyTo, onSent) {
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    try {
      const how = await sendMessage(subject, data, replyTo);
      if (how === "sent") {
        onSent();
      } else {
        formMessage(form, "Votre application email s'ouvre avec le message pré-rempli : il ne reste plus qu'à l'envoyer. Rien ne s'ouvre ? Écrivez-nous à " + C.email + ".", true);
      }
    } catch (err) {
      formMessage(form, "L'envoi a échoué. Réessayez, ou écrivez-nous directement à " + C.email + ".", false);
    } finally {
      btn.disabled = false;
    }
  }

  // Demande de devis
  $("#devis-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (form.elements.namedItem("_gotcha").value) return; // robot
    if (!validateForm(form)) { formMessage(form, "Merci de compléter les champs obligatoires (*).", false); return; }
    const f = Object.fromEntries(new FormData(form));
    submitWith(form, `Demande de devis — ${f.type} — ${f.nom}`, {
      "Nom": f.nom,
      "Email": f.email,
      "Téléphone": f.telephone || "—",
      "Type de projet": f.type,
      "Matière / support": f.matiere || "—",
      "Dimensions": f.dimensions || "—",
      "Quantité": f.quantite || "1",
      "Pour quand": f.date || "—",
      "Description": f.description,
    }, f.email, () => {
      form.reset();
      formMessage(form, "Merci ! Votre demande a bien été envoyée. Nous vous répondons rapidement par email.", true);
    });
  });

  // Commande avec un autre moyen de paiement
  $("#alt-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!cart.length) return;
    if (!$("#cgv-ok").checked) {
      $("#cgv-ok").closest(".check").classList.add("invalid");
      formMessage(form, "Merci d'accepter les conditions générales de vente.", false);
      return;
    }
    if (!validateForm(form)) { formMessage(form, "Merci de compléter les champs obligatoires (*).", false); return; }
    const f = Object.fromEntries(new FormData(form));
    const order = buildOrder();
    submitWith(form, `Commande ${order.ref} — ${f.paiement} — ${money(order.total)}`, {
      "Référence": order.ref,
      "Nom": f.nom,
      "Email": f.email,
      "Téléphone": f.telephone || "—",
      "Livraison": order.delivery.label,
      "Adresse": order.delivery.adresse ? f.adresse : "—",
      "Paiement souhaité": f.paiement,
      "Message": order.note || "—",
      "Détail": orderSummaryText(order),
    }, f.email, () => {
      form.reset();
      cart = [];
      $("#order-note").value = "";
      $("#cgv-ok").checked = false;
      saveCart();
      showSuccess(order.ref, `Votre commande a bien été envoyée. Nous vous recontactons rapidement à ${f.email} pour le paiement (${f.paiement.toLowerCase()}) et la livraison.`);
    });
  });

  /* ----------------------------------------------------------- notification */
  let toastTimer;
  function toast(text, actionHtml = "") {
    const t = $("#toast");
    t.innerHTML = `${icon("check")}<span>${esc(text)}</span>${actionHtml}`;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }
  $("#toast").addEventListener("click", (e) => { if (e.target.closest("a")) $("#toast").classList.remove("show"); });

  /* ----------------------------------------------------------- démarrage */
  applyConfig();
  renderCatalog();
  updateBadges();
  route();

  // Panier modifié dans un autre onglet du navigateur
  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) { cart = loadCart(); updateBadges(); if ($("#paiement").classList.contains("is-active")) renderCheckout(); }
  });
})();
