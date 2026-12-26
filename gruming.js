// Подборщик: питомец -> его процедуры -> цена -> ссылка WhatsApp и форма "день и время"
(() => {
  const root = document.querySelector("[data-pick]"); if (!root) return;
  const DATA = JSON.parse(root.querySelector("[data-pets]").textContent);
  const $ = (s) => root.querySelector(s), pets = [...root.querySelectorAll(".pet")];
  const procs = $("[data-procs]"), go = $("[data-go]");
  const rub = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0руб.";
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const svc = document.querySelector("[data-s-booking] input[name=svc][value='0']");
  let pet = DATA.start, proc = DATA.pets[pet].p[0][0];
  const draw = () => {
    const P = DATA.pets[pet], row = P.p.find((x) => x[0] === proc) || P.p[0]; proc = row[0];
    pets.forEach((b, i) => b.setAttribute("aria-pressed", i === pet));
    $("[data-name]").textContent = P.n;
    procs.replaceChildren(...P.p.map(([n]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "proc"; b.textContent = cap(n); b.dataset.proc = n; b.setAttribute("aria-pressed", n === proc);
      return b;
    }));
    $("[data-price]").textContent = rub(row[1]);
    go.href = DATA.wa + "?text=" + encodeURIComponent(DATA.hello + " " + P.n + ", " + proc + " - " + rub(row[1]).replace(/\u00a0/g, " "));
    if (svc) {
      svc.dataset.name = P.n + ", " + proc; svc.dataset.price = row[1];
      const c = svc.closest(".s-chip"); c.querySelector("span").textContent = P.n + ", " + proc; c.querySelector("b").textContent = rub(row[1]);
      svc.checked = true; svc.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };
  pets.forEach((b, i) => b.addEventListener("click", () => { pet = i; proc = DATA.pets[i].p[0][0]; draw(); }));
  procs.addEventListener("click", (e) => {
    const b = e.target.closest(".proc"); if (!b) return;
    proc = b.dataset.proc; draw(); [...procs.children].find((x) => x.dataset.proc === proc).focus({ preventScroll: true });
  });
  draw();
  // веер: сложен к центру, разъезжается, когда докрутили
  const fan = $(".fan");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches && fan.getBoundingClientRect().top > innerHeight * .6) {
    fan.classList.add("pre");
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setTimeout(() => fan.classList.remove("pre"), 150); io.disconnect(); } }, { threshold: .4 });
    io.observe(fan);
  }
})();

// прайс: на телефоне разделы закрыты, поиск по породе раскрывает нужные
(() => {
  const box = document.querySelector("[data-prais]"); if (!box) return;
  const ds = [...box.querySelectorAll("details")], inp = box.querySelector("input"), none = box.querySelector(".prais__none");
  if (matchMedia("(max-width: 860px)").matches) ds.forEach((d) => (d.open = false));
  let was = null;
  const norm = (s) => s.toLowerCase().replace(/ё/g, "е").replace(/[-\s]+/g, " ").trim();
  inp.addEventListener("input", () => {
    const q = norm(inp.value); let any = false;
    if (q && !was) was = ds.map((d) => d.open);
    ds.forEach((d, i) => {
      let n = 0; d.querySelectorAll("li").forEach((li) => { const ok = norm(li.firstElementChild.textContent).includes(q); li.hidden = !ok; n += ok; });
      d.hidden = !n; d.open = q ? n > 0 : was ? was[i] : d.open; any = any || n > 0;
    });
    if (!q) was = null;
    none.hidden = any; box.classList.toggle("is-find", !!q);
  });
})();
