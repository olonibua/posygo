export function embedScript(apiUrl: string, siteUrl: string): string {
  return `(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) { return; }
  var key = script.getAttribute("data-key") || "";
  var market = (script.getAttribute("data-market") || "").toUpperCase();
  var api = ${JSON.stringify(apiUrl)};
  var site = ${JSON.stringify(siteUrl)};
  if (!/^gfn_pk_(live|test)_[0-9a-f]{24}$/.test(key)) { return; }

  function money(minor, currency, locale) {
    try { return new Intl.NumberFormat(locale, { style: "currency", currency: currency }).format(minor / 100); } catch (error) { return String(minor / 100); }
  }

  function checkoutUrl(store, product) {
    var params = new URLSearchParams();
    if (store.seller.kind === "POSYGO") { params.set("market", store.market); }
    params.set("add", product.id + ":1");
    params.set("return", window.location.href);
    return site + "/store/" + encodeURIComponent(store.storeSlug) + "/checkout?" + params.toString();
  }

  function render(target, store, product) {
    while (target.firstChild) { target.removeChild(target.firstChild); }
    var box = document.createElement("div");
    box.className = "posygo-offer";
    box.style.cssText = "display:flex;flex-direction:column;gap:8px;font-family:inherit;";
    var note = document.createElement("p");
    note.style.cssText = "margin:0;font-size:14px;";
    var button = document.createElement("a");
    button.style.cssText = "display:inline-block;padding:12px 18px;border-radius:999px;background:#111;color:#fff;text-decoration:none;font-weight:600;text-align:center;";
    if (product && product.inStock) {
      note.textContent = "In stock in " + store.market + " · " + money(product.priceMinor, store.currency, store.locale) + " · delivered from close by";
      button.textContent = "Buy for delivery in " + store.market;
      button.href = checkoutUrl(store, product);
      box.appendChild(note);
      box.appendChild(button);
    } else {
      note.textContent = "Not available for delivery in " + store.market + " right now";
      box.appendChild(note);
    }
    if (store.seller.kind === "POSYGO") {
      var seller = document.createElement("p");
      seller.style.cssText = "margin:0;font-size:12px;opacity:0.7;";
      seller.textContent = "Sold and shipped by " + store.seller.name;
      box.appendChild(seller);
    }
    target.appendChild(box);
  }

  function start() {
    var targets = document.querySelectorAll("[data-posygo-code],[data-posygo-product]");
    if (targets.length === 0) { return; }
    fetch(api + "/v1/embed/store" + (market ? "?market=" + encodeURIComponent(market) : ""), { headers: { "X-Posygo-Key": key }, credentials: "omit" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (store) {
        if (!store) { return; }
        Array.prototype.forEach.call(targets, function (target) {
          var code = target.getAttribute("data-posygo-code");
          var id = target.getAttribute("data-posygo-product");
          var product = store.products.find(function (candidate) { return candidate.code === code || candidate.id === id; });
          render(target, store, product);
        });
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
})();
`;
}
