// Opening page in the structure of an Apple product page: black global nav, hero tile with a huge headline and two pill
// buttons, a "product" render, then light and dark full-width tiles and a fine-print footer. The map and the planner sit under it.
(() => {
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else e.setAttribute(k, v); }
    e.append(...kids.flat().filter(x => x != null && x !== false));
    return e;
  };
  const P = () => window.HFPlanner;
  const trips = () => { try { return JSON.parse(localStorage.getItem("hf_trips") || "[]") || []; } catch { return []; } };
  const day = d => { try { return new Date(d + "T12:00").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" }); } catch { return d || ""; } };
  let home;

  function hide() { home.classList.remove("open"); document.documentElement.classList.remove("at-home"); }
  function toMap() { hide(); P()?.close(); }
  function toNew() {
    hide(); P()?.open();
    const b = [...document.querySelectorAll("#tp .primary")].find(x => x.textContent.includes("נסיעה חדשה")); b?.click();
  }
  function toTrip(t) { hide(); P()?.open({ plan: t }); }
  function toList() {
    hide(); P()?.open();
    [...document.querySelectorAll("#tp .tp-h .lnk")].find(x => x.textContent.includes("הטיולים שלי"))?.click();
  }

  const chev = "‹";   // points onward in right-to-left text
  const link = (txt, fn) => h("button", { class: "ah-link", type: "button", onclick: fn }, txt + " " + chev);
  const car = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.6A2 2 0 0 1 7.5 7h9a2 2 0 0 1 1.9 1.4L20 13v4H4z"/></svg>';

  function phone() {   // the "product render": a phone showing one participant's plan
    const row = (t, a, b) => h("div", { class: "ah-row" }, h("b", {}, t), h("span", {}, a), b ? h("i", {}, b) : null);
    return h("div", { class: "ah-phone", "aria-hidden": "true" }, h("div", { class: "ah-screen" },
      h("div", { class: "ah-island" }),
      h("div", { class: "ah-me" }, h("small", {}, "יציאה מהבית"), h("strong", {}, "05:40"), h("span", {}, "מחיפה · אוספים: נועה, יואב")),
      h("div", { class: "ah-card" }, h("em", {}, "הרכב של דנה"),
        row("05:40", "יציאה מחיפה"), row("06:25", "איסוף נועה", "חדרה"), row("06:50", "איסוף יואב", "נתניה"), row("09:00", "הגעה ליעד")),
      h("div", { class: "ah-pill" }, "שליחה לכולם")));
  }

  function build() {
    const ver = document.querySelector(".ver")?.textContent || "שותפים ונהנים";
    const saved = trips();
    const brand = h("button", { class: "ah-brand", type: "button", "aria-label": "שותפים ונהנים", onclick: () => home.scrollTo({ top: 0, behavior: "smooth" }) });
    brand.innerHTML = car;
    home = h("div", { id: "home", class: "ah", role: "dialog", "aria-label": "שותפים ונהנים" },
      h("nav", { class: "ah-nav" }, h("div", { class: "ah-nav-in" }, brand,
        h("button", { type: "button", onclick: toNew }, "תכנון נסיעה"),
        h("button", { type: "button", onclick: toMap }, "המפה"),
        saved.length ? h("button", { type: "button", onclick: toList }, "הטיולים שלי") : null)),
      h("section", { class: "ah-tile ah-light ah-hero" },
        h("h1", {}, "שותפים ונהנים"),
        h("p", { class: "ah-lead" }, "נוסעים יחד. מגיעים בזמן."),
        h("div", { class: "ah-cta" },
          h("button", { class: "ah-btn", type: "button", onclick: toNew }, "תכנון נסיעה"),
          h("button", { class: "ah-btn ah-btn2", type: "button", onclick: toMap }, "לפתוח את המפה")),
        phone()),
      h("section", { class: "ah-tile ah-dark" },
        h("h2", {}, "מי אוסף את מי."),
        h("p", { class: "ah-lead" }, "האתר בוחר מי נוהג ומי מצטרף, לפי מי שגר בדרך."),
        link("לתכנן עכשיו", toNew)),
      h("section", { class: "ah-tile ah-parch" },
        h("h2", {}, "שעת יציאה לכל אחד."),
        h("p", { class: "ah-lead" }, "כולם מגיעים ליעד באותה שעה."),
        h("div", { class: "ah-grid" },
          h("div", { class: "ah-ucard" }, h("b", {}, "קישור אחד לכולם"), h("span", {}, "שולחים בוואטסאפ, וכל אחד רואה את התוכנית שלו.")),
          h("div", { class: "ah-ucard" }, h("b", {}, "Waze בלחיצה"), h("span", {}, "ניווט מוכן לכל איסוף ולכל תחנה בדרך.")),
          h("div", { class: "ah-ucard" }, h("b", {}, "תזכורת ביומן"), h("span", {}, "שעת היציאה נכנסת ליומן, עם התראה מראש.")))),
      saved.length ? h("section", { class: "ah-tile ah-light" },
        h("h2", {}, "הטיולים שלי."),
        h("div", { class: "ah-trips" }, saved.slice(0, 6).map(t => h("button", { class: "ah-trip", type: "button", onclick: () => toTrip(t) },
          h("b", {}, t.title || t.dest?.name || "טיול ללא שם"),
          h("span", {}, `${day(t.date)} · ${t.time || ""} · ${(t.people || []).length} משתתפים`), h("i", {}, chev)))),
        saved.length > 6 ? link("לכל הטיולים", toList) : null) : null,
      h("section", { class: "ah-tile ah-dark ah-map" },
        h("h2", {}, "המפה, כולה."),
        h("p", { class: "ah-lead" }, "חניונים, נקודות מפגש, נחלים ושבילים מסומנים."),
        link("לפתוח את המפה", toMap)),
      h("footer", { class: "ah-foot" },
        h("p", {}, "זמני הנסיעה מחושבים לפי מפת הכבישים של OpenStreetMap, בלי מצב התנועה בזמן אמת. כדאי לבדוק ב-Waze בבוקר היציאה."),
        h("p", {}, "דרכי עפר מחושבות לפי 20 קמ״ש. בדקו שהרכבים מתאימים."),
        h("hr"),
        h("p", {}, ver, " · ", h("a", { href: "classic.html" }, "התצוגה הקודמת"))));
    document.body.append(home);
  }
  function show() {
    home?.remove(); build();
    home.classList.add("open"); document.documentElement.classList.add("at-home"); home.scrollTop = 0;
  }

  // a round button beside the search brings the opening page back
  const top = document.querySelector(".top");
  if (top) {
    const b = h("button", { class: "icon-btn glass", id: "home-btn", type: "button", title: "דף הבית", "aria-label": "דף הבית", onclick: show });
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>';
    top.append(b);
  }
  if (!new URLSearchParams(location.search).has("trip")) show();   // a shared plan opens straight on the plan
  window.SNHome = { show, hide };
})();
