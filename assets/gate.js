/*
 * Einfaches Passwort-Gate. Bewusst simpel: Es hält Zufallsbesucher und
 * Suchmaschinen fern, ist aber KEIN echter Schutz (die Bilder sind bei
 * Kenntnis der direkten URL abrufbar).
 *
 * Passwort ändern: neuen Hash erzeugen mit (Browser-Konsole):
 *   crypto.subtle.digest("SHA-256", new TextEncoder().encode("meinpasswort"))
 *     .then(h => console.log([...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("")))
 * und unten bei PASSWORT_HASH eintragen.
 */
(function () {
  "use strict";

  // Aktuelles Passwort: "sanierung" (Platzhalter – vor Veröffentlichung ändern!)
  const PASSWORT_HASH = "3458825bab3ef239b9f37eefcc74ca0ac1aac6f53d3cb1cf9bce669452154970";
  const MERKER = "haus-freigeschaltet";

  if (sessionStorage.getItem(MERKER) === "ja") return;
  if (!window.crypto || !crypto.subtle) return; // sehr alte Browser: kein Gate statt kaputter Seite

  const overlay = document.createElement("div");
  overlay.className = "gate-overlay";
  overlay.innerHTML =
    '<form class="gate-box">' +
    "<h2>Private Seite</h2>" +
    "<p>Diese Seite ist nur für Freunde &amp; Familie. Bitte Passwort eingeben:</p>" +
    '<input type="password" autocomplete="off" autofocus aria-label="Passwort">' +
    "<button type=\"submit\">Ansehen</button>" +
    '<div class="gate-fehler"></div>' +
    "</form>";
  document.body.appendChild(overlay);

  const form = overlay.querySelector("form");
  const input = overlay.querySelector("input");
  const fehler = overlay.querySelector(".gate-fehler");

  async function hash(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const eingabe = input.value.trim().toLowerCase();
    if ((await hash(eingabe)) === PASSWORT_HASH) {
      sessionStorage.setItem(MERKER, "ja");
      overlay.remove();
    } else {
      fehler.textContent = "Leider falsch – frag Yannik nach dem Passwort.";
      input.value = "";
      input.focus();
    }
  });
})();
