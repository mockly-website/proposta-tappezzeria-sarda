(() => {
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Video senza audio: partono solo quando si vedono e si fermano tutti con un tocco.
  const video = [...document.querySelectorAll("video")];
  const tasti = document.querySelectorAll(".ferma");
  let attivi = !ridotto && !navigator.connection?.saveData;
  const visibili = new Set();
  const aggiorna = () => {
    video.forEach((v) => {
      if (attivi && visibili.has(v)) v.play().catch(() => {});
      else v.pause();
    });
    document.body.classList.toggle("fermi", !attivi);
    tasti.forEach((t) => t.setAttribute("aria-label", attivi ? "Ferma i video" : "Avvia i video"));
  };
  const occhio = new IntersectionObserver((voci) => {
    voci.forEach((x) => (x.intersectionRatio >= 0.25 ? visibili.add(x.target) : visibili.delete(x.target)));
    aggiorna();
  }, { threshold: 0.25 });
  video.forEach((v) => occhio.observe(v));
  tasti.forEach((t) => {
    t.hidden = false;
    t.addEventListener("click", () => {
      attivi = !attivi;
      aggiorna();
    });
  });

  // «I nostri video»: uno alla volta, col dito o con le frecce; dopo l'ultimo si torna al primo.
  const fila = document.querySelector(".telaio ul");
  const conto = document.querySelector(".conto");
  const quanti = fila.children.length;
  const posto = () => Math.round(fila.scrollLeft / fila.clientWidth);
  document.querySelector(".comandi").hidden = false;
  fila.addEventListener("scroll", () => {
    const testo = `${posto() + 1} di ${quanti}`;
    if (conto.textContent !== testo) conto.textContent = testo;
  });
  document.querySelectorAll(".freccia").forEach((f) =>
    f.addEventListener("click", () => {
      const verso = (posto() + Number(f.dataset.passo) + quanti) % quanti;
      fila.scrollTo({ left: verso * fila.clientWidth, behavior: ridotto ? "auto" : "smooth" });
    })
  );

  // Testata: diventa bianca quando i video dell'apertura sono passati.
  new IntersectionObserver(([x]) => document.body.classList.toggle("sceso", !x.isIntersecting), {
    rootMargin: "-80px 0px 0px",
  }).observe(document.querySelector(".hero"));

  // Impuntura sotto i titoli: si cuce una volta, punto per punto.
  if (!ridotto) {
    const ago = new IntersectionObserver(
      (voci) =>
        voci.forEach((x) => {
          if (!x.isIntersecting) return;
          x.target.parentElement.classList.replace("attesa", "cuce");
          ago.unobserve(x.target);
        }),
      { threshold: 1 }
    );
    document.querySelectorAll("h2").forEach((t) => {
      t.parentElement.classList.add("attesa");
      ago.observe(t);
    });
  }

  // Messaggio WhatsApp: si compone mentre si scrive, non parte nulla da solo.
  const modulo = document.getElementById("modulo");
  const wa = document.getElementById("wa");
  const componi = () => {
    const cosa = modulo.querySelector('input[name="cosa"]:checked');
    const note = modulo.note.value.trim();
    const testo = `Buongiorno, vorrei un preventivo${cosa ? ` per ${cosa.dataset.testo}` : ""}.${note ? `\n${note}` : ""}`;
    wa.href = `https://wa.me/393407222697?text=${encodeURIComponent(testo)}`;
  };
  modulo.addEventListener("input", componi);
  modulo.addEventListener("submit", (e) => e.preventDefault());
  componi();

  // Menu a tutto schermo: Esc e focus li gestisce <dialog>.
  const menu = document.querySelector(".menu");
  const apri = document.querySelector(".apri");
  apri.hidden = false;
  apri.addEventListener("click", () => {
    menu.showModal();
    menu.focus();
  });
  let scelta = false;
  menu.addEventListener("close", () => {
    if (!scelta) apri.focus();
    scelta = false;
  });
  menu.addEventListener("click", (e) => {
    const voce = e.target.closest("a, .chiudi");
    if (!voce) return;
    scelta = voce.matches("a");
    menu.close();
  });
})();
