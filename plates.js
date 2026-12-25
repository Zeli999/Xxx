/* Conti & Moretti — pomocné funkce pro formátování a bezpečné obrázky */
(function () {
  'use strict';

  function formatCZK(amount) {
    var n = Math.round(Number(amount) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '\u00a0Kč';
  }

  function bindImageFallbacks(root) {
    var imgs = (root || document).querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.__cmBound) continue;
      img.__cmBound = true;
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.addEventListener('error', function () {
        var parent = this.parentNode;
        if (parent && parent.classList && parent.classList.contains('img-frame')) {
          parent.classList.add('is-broken');
          if (!parent.querySelector('.fallback-note')) {
            var note = document.createElement('span');
            note.className = 'fallback-note';
            note.textContent = this.alt || 'Conti & Moretti';
            parent.appendChild(note);
          }
        }
      });
    }
  }

  function chairBlueprintSVG(dims, name) {
    var w = dims.w || 800;
    var d = dims.d || 840;
    var h = dims.h || 800;
    var sh = dims.sh || 420;
    return '' +
      '<svg viewBox="0 0 640 380" width="100%" height="100%" role="img" aria-label="Technický rozměrový výkres křesla ' + name + '" style="max-width:560px">' +
        '<g stroke="#1A1817" stroke-width="1.25" fill="none" opacity="0.88">' +
          /* Front elevation */
          '<rect x="60" y="100" width="190" height="175" rx="18"/>' +
          '<rect x="74" y="175" width="162" height="52" rx="10" fill="#E6E2DC" fill-opacity="0.5"/>' +
          '<line x1="88" y1="275" x2="80" y2="316"/>' +
          '<line x1="222" y1="275" x2="230" y2="316"/>' +
          /* Side elevation */
          '<path d="M380 316 L392 225 L540 225 L556 316" />' +
          '<path d="M382 225 L364 112 Q362 96 378 96 L404 96 Q418 96 420 112 L434 196 L532 196 Q550 196 550 212 L550 225 Z" fill="#E6E2DC" fill-opacity="0.5"/>' +
          '<path d="M396 168 L526 168 Q544 168 544 184 L544 225" />' +
        '</g>' +
        /* Dimension lines */
        '<g stroke="#837C76" stroke-width="0.9">' +
          '<line x1="60" y1="342" x2="250" y2="342"/>' +
          '<line x1="60" y1="334" x2="60" y2="350"/>' +
          '<line x1="250" y1="334" x2="250" y2="350"/>' +
          '<line x1="364" y1="342" x2="556" y2="342"/>' +
          '<line x1="364" y1="334" x2="364" y2="350"/>' +
          '<line x1="556" y1="334" x2="556" y2="350"/>' +
          '<line x1="588" y1="96" x2="588" y2="316"/>' +
          '<line x1="580" y1="96" x2="596" y2="96"/>' +
          '<line x1="580" y1="316" x2="596" y2="316"/>' +
          '<line x1="332" y1="196" x2="332" y2="316"/>' +
          '<line x1="324" y1="196" x2="340" y2="196"/>' +
          '<line x1="324" y1="316" x2="340" y2="316"/>' +
        '</g>' +
        '<g fill="#57524E" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="500">' +
          '<text x="155" y="362" text-anchor="middle">Šířka ' + w + ' mm</text>' +
          '<text x="460" y="362" text-anchor="middle">Hloubka ' + d + ' mm</text>' +
          '<text x="598" y="210" dominant-baseline="middle">' + h + ' mm</text>' +
          '<text x="322" y="256" text-anchor="end" dominant-baseline="middle">' + sh + ' mm</text>' +
          '<text x="155" y="64" text-anchor="middle" fill="#837C76" font-size="10.5" letter-spacing="0.08em">ČELNÍ POHLED</text>' +
          '<text x="460" y="64" text-anchor="middle" fill="#837C76" font-size="10.5" letter-spacing="0.08em">BOČNÍ POHLED</text>' +
        '</g>' +
      '</svg>';
  }

  window.StoreUtils = {
    formatCZK: formatCZK,
    bindImageFallbacks: bindImageFallbacks,
    chairBlueprintSVG: chairBlueprintSVG
  };
})();
