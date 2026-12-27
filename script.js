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

  // Preventivo: scelto il lavoro compaiono la sua foto e le sue domande. Non parte nulla da solo.
  const modulo = document.getElementById("modulo");
  const scheda = modulo.querySelector(".scheda");
  const cornice = modulo.querySelector(".cornice");
  const foto = cornice.querySelector("img");
  const gruppi = [...modulo.querySelectorAll(".domande")];
  const wa = document.getElementById("wa");
  const note = document.getElementById("note");
  modulo.hidden = false;

  const scelto = () => modulo.querySelector('input[name="cosa"]:checked');
  const gruppo = () => gruppi.find((g) => !g.hidden);
  const componi = () => {
    if (!scelto()) return;
    const righe = [`Buongiorno, vorrei un preventivo per ${scelto().dataset.testo}.`];
    gruppo().querySelectorAll("input").forEach((c) => {
      const v = c.value.trim();
      if (c.type === "checkbox") c.checked && righe.push(v);
      else if (c.type === "radio") c.checked && righe.push(`${c.dataset.voce}: ${v.toLowerCase()}`);
      else if (v) righe.push(`${c.dataset.voce}: ${v}${"cm" in c.dataset && /^[\d.,]+$/.test(v) ? " cm" : ""}`);
    });
    if (note.value.trim()) righe.push(note.value.trim());
    wa.href = `https://wa.me/393407222697?text=${encodeURIComponent(righe.join("\n"))}`;
  };
  const errore = (campo, si) => {
    const p = document.getElementById(`e-${campo.id}`);
    p.textContent = si ? p.dataset.testo : "";
    campo.setAttribute("aria-invalid", si);
  };
  const mostra = (lavoro) => {
    gruppi.forEach((g) => (g.hidden = g.dataset.per !== lavoro));
    const { foto: src, alt, pos } = gruppo().dataset;
    foto.src = src;
    foto.alt = alt;
    foto.style.objectPosition = pos;
    scheda.hidden = false;
    cornice.classList.remove("arriva");
    void cornice.offsetWidth;
    cornice.classList.add("arriva");
    cornice.scrollIntoView({ block: "nearest", behavior: ridotto ? "auto" : "smooth" });
  };
  modulo.addEventListener("input", (e) => {
    if (e.target.name === "cosa") mostra(e.target.value);
    if (e.target.required && e.target.value.trim()) errore(e.target, false);
    componi();
  });
  modulo.addEventListener("submit", (e) => e.preventDefault());
  modulo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input[type=text]")) {
      e.preventDefault();
      wa.click();
    }
  });
  // Tornando indietro alcuni browser ricordano la scelta già fatta.
  addEventListener("pageshow", () => {
    if (scelto() && !gruppo()) mostra(scelto().value);
    componi();
  });
  wa.addEventListener("click", (e) => {
    const campo = gruppo().querySelector("[required]");
    if (campo.value.trim()) return;
    e.preventDefault();
    errore(campo, true);
    campo.focus();
  });

  // Menu a tutto schermo: Esc e focus li gestisce <dialog>.
  const menu = document.querySelector(".menu");
  const apri = document.querySelector(".apri");
  apri.hidden = false;
  apri.addEventListener("click", () => {
    menu.showModal();
    menu.focus();
    clearInterval(giro);
    if (!ridotto) giro = setInterval(() => illumina((ora + 1) % nomi.length), 2200);
  });
  // Una foto alla volta: cambiano da sole finché non si indica un lavoro.
  const nomi = [...menu.querySelectorAll("nav a")];
  const sfondi = [...menu.querySelectorAll(".sfondi img")];
  let ora = 0;
  let giro;
  const illumina = (n) => {
    ora = n;
    [nomi, sfondi].forEach((l) => l.forEach((x, m) => x.classList.toggle("si", m === n)));
  };
  nomi.forEach((a, n) =>
    ["pointerenter", "focus"].forEach((t) =>
      a.addEventListener(t, () => {
        clearInterval(giro);
        illumina(n);
      })
    )
  );
  let scelta = false;
  menu.addEventListener("close", () => {
    clearInterval(giro);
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
