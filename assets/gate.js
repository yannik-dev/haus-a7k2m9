/*
 * Einfaches PIN-Gate mit Numpad. Bewusst simpel: Es hält Zufallsbesucher und
 * Suchmaschinen fern, ist aber KEIN echter Schutz (die Bilder sind bei
 * Kenntnis der direkten URL abrufbar).
 *
 * PIN ändern: neuen Hash erzeugen im Terminal:
 *   printf '1234' | shasum -a 256
 * und unten bei PIN_HASH eintragen. PIN_LAENGE ggf. anpassen.
 */
(function () {
  "use strict";

  // Aktueller Code: 1969 (das Baujahr)
  const PIN_HASH = "fd21cc3cb5062bc4ac714c489e1ca0e37a577c19ba23b0d00e9767f598d37636";
  const PIN_LAENGE = 4;
  const MERKER = "haus-freigeschaltet";

  if (sessionStorage.getItem(MERKER) === "ja") return;
  if (!window.crypto || !crypto.subtle) return; // sehr alte Browser: kein Gate statt kaputter Seite

  const overlay = document.createElement("div");
  overlay.className = "gate-overlay";

  let punkteHtml = "";
  for (let i = 0; i < PIN_LAENGE; i++) punkteHtml += '<span class="gate-punkt"></span>';

  const tasten = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];
  let numpadHtml = "";
  tasten.forEach(function (t) {
    if (t === "") {
      numpadHtml += '<span class="gate-leer"></span>';
    } else {
      numpadHtml += '<button type="button" class="gate-taste" data-taste="' + t + '">' + t + "</button>";
    }
  });

  overlay.innerHTML =
    '<div class="gate-box">' +
    '<div class="gate-punkte">' + punkteHtml + "</div>" +
    '<div class="gate-numpad">' + numpadHtml + "</div>" +
    "</div>";
  document.body.appendChild(overlay);

  const punkte = overlay.querySelectorAll(".gate-punkt");
  const punkteZeile = overlay.querySelector(".gate-punkte");
  let eingabe = "";
  let gesperrt = false; // während Prüfung/Shake keine weitere Eingabe

  function anzeigen() {
    punkte.forEach(function (p, i) {
      p.classList.toggle("voll", i < eingabe.length);
    });
  }

  async function hash(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  async function pruefen() {
    gesperrt = true;
    if ((await hash(eingabe)) === PIN_HASH) {
      sessionStorage.setItem(MERKER, "ja");
      overlay.remove();
      document.removeEventListener("keydown", tastatur);
      return;
    }
    punkteZeile.classList.add("falsch");
    setTimeout(function () {
      punkteZeile.classList.remove("falsch");
      eingabe = "";
      anzeigen();
      gesperrt = false;
    }, 450);
  }

  function ziffer(z) {
    if (gesperrt || eingabe.length >= PIN_LAENGE) return;
    eingabe += z;
    anzeigen();
    if (eingabe.length === PIN_LAENGE) pruefen();
  }

  function loeschen() {
    if (gesperrt) return;
    eingabe = eingabe.slice(0, -1);
    anzeigen();
  }

  overlay.querySelectorAll(".gate-taste").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const t = btn.dataset.taste;
      if (t === "⌫") loeschen(); else ziffer(t);
    });
  });

  function tastatur(e) {
    if (/^[0-9]$/.test(e.key)) ziffer(e.key);
    if (e.key === "Backspace") loeschen();
  }
  document.addEventListener("keydown", tastatur);
})();
