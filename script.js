(() => {
  const radice = document.documentElement;
  const fermo = matchMedia("(prefers-reduced-motion: reduce)");

  // Stoffa scelta: riveste tutti i disegni e cambia parete e bottoni.
  const nome = document.getElementById("nome-stoffa");
  const vesti = (input) => {
    const applica = () => {
      radice.dataset.stoffa = input.value;
      nome.textContent = input.dataset.nome;
      document.querySelector('meta[name="theme-color"]').content =
        getComputedStyle(radice).getPropertyValue("--parete").trim();
    };
    if (document.startViewTransition && !fermo.matches) document.startViewTransition(applica);
    else applica();
  };
  radice.dataset.stoffa = "sarda";
  document.querySelectorAll('input[name="stoffa"]').forEach((i) => {
    i.addEventListener("change", () => vesti(i));
    if (i.checked && i.value !== "sarda") vesti(i);
  });

  // Messaggio WhatsApp: si compone mentre si scrive, non parte nulla da solo.
  const modulo = document.getElementById("modulo");
  const anteprima = document.getElementById("anteprima");
  const wa = document.getElementById("wa");
  const componi = () => {
    const cosa = modulo.querySelector('input[name="cosa"]:checked');
    const misure = modulo.misure.value.trim();
    const note = modulo.note.value.trim();
    const righe = [`Buongiorno, vorrei un preventivo${cosa ? ` per ${cosa.dataset.testo}` : ""}.`];
    if (misure) righe.push(`Misure: ${misure}`);
    if (note) righe.push(note);
    righe.push("Vi allego qui le foto.");
    const testo = righe.join("\n");
    anteprima.textContent = testo;
    wa.href = `https://wa.me/393407222697?text=${encodeURIComponent(testo)}`;
  };
  modulo.addEventListener("input", componi);
  modulo.addEventListener("submit", (e) => e.preventDefault());
  componi();

  // I pulsanti delle sezioni portano al modulo con la voce già scelta.
  document.querySelectorAll("[data-cosa]").forEach((a) =>
    a.addEventListener("click", () => {
      modulo.querySelector(`input[value="${a.dataset.cosa}"]`).checked = true;
      componi();
    })
  );

  // Menu del telefono: si chiude scegliendo una voce, toccando fuori o con Esc.
  const menu = document.querySelector(".menu");
  document.addEventListener("click", (e) => {
    if (menu.open && (!menu.contains(e.target) || e.target.closest("a"))) menu.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
})();
