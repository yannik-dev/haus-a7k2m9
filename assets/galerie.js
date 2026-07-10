/*
 * Diashow: liest galerie.yaml und blättert durch die Bilder.
 * Reihenfolge, vorher/nachher und Texte werden NUR in galerie.yaml gepflegt.
 */
(function () {
  "use strict";

  const buehne = document.getElementById("buehne");
  const bildtext = document.getElementById("bildtext");
  const zaehler = document.getElementById("zaehler");
  const btnZurueck = document.getElementById("btn-zurueck");
  const btnWeiter = document.getElementById("btn-weiter");

  let eintraege = [];
  let index = 0;

  function zeigeFehler(html) {
    buehne.innerHTML = '<div class="fehler-hinweis">' + html + "</div>";
  }

  function bildPfad(name) {
    return "bilder/" + encodeURIComponent(name);
  }

  function zeige(i) {
    index = Math.max(0, Math.min(i, eintraege.length - 1));
    const eintrag = eintraege[index];

    buehne.innerHTML = "";
    const img = document.createElement("img");
    img.className = "folie";
    img.src = bildPfad(eintrag.bild);
    img.alt = eintrag.text || eintrag.bild;
    img.onerror = function () {
      zeigeFehler(
        "Bild nicht gefunden: <code>" + eintrag.bild + "</code><br>" +
        "Liegt es im Ordner <code>bilder/</code>? Stimmt der Name in <code>galerie.yaml</code>?"
      );
    };
    buehne.appendChild(img);

    const badge = document.createElement("span");
    const typ = (eintrag.typ || "").toLowerCase() === "nachher" ? "nachher" : "vorher";
    badge.className = "badge " + typ;
    badge.textContent = typ.toUpperCase();
    buehne.appendChild(badge);

    bildtext.textContent = eintrag.text || "";
    zaehler.textContent = (index + 1) + " / " + eintraege.length;
    btnZurueck.disabled = index === 0;
    btnWeiter.disabled = index === eintraege.length - 1;

    // Nachbarbilder vorladen, damit das Blättern flüssig ist
    [index - 1, index + 1].forEach(function (n) {
      if (n >= 0 && n < eintraege.length) {
        new Image().src = bildPfad(eintraege[n].bild);
      }
    });
  }

  function weiter() { if (index < eintraege.length - 1) zeige(index + 1); }
  function zurueck() { if (index > 0) zeige(index - 1); }

  btnWeiter.addEventListener("click", weiter);
  btnZurueck.addEventListener("click", zurueck);

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); weiter(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); zurueck(); }
  });

  // Touch-Swipe
  let startX = null;
  buehne.addEventListener("touchstart", function (e) {
    startX = e.touches[0].clientX;
  }, { passive: true });
  buehne.addEventListener("touchend", function (e) {
    if (startX === null) return;
    const delta = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) weiter(); else zurueck();
  }, { passive: true });

  fetch("galerie.yaml", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("galerie.yaml nicht gefunden (HTTP " + res.status + ")");
      return res.text();
    })
    .then(function (text) {
      let daten;
      try {
        daten = jsyaml.load(text);
      } catch (e) {
        throw new Error(
          "galerie.yaml enthält einen Tippfehler und konnte nicht gelesen werden.<br>" +
          "<code>" + String(e.message).replace(/</g, "&lt;") + "</code>"
        );
      }
      if (!Array.isArray(daten)) throw new Error("galerie.yaml muss eine Liste von Einträgen sein (jeder beginnt mit \"- bild:\").");

      eintraege = daten.filter(function (e) { return e && e.bild; });
      if (eintraege.length === 0) {
        zeigeFehler("Noch keine Bilder eingetragen. Trag in <code>galerie.yaml</code> den ersten Eintrag ein.");
        return;
      }
      zeige(0);
    })
    .catch(function (err) {
      zeigeFehler(err.message);
    });
})();
