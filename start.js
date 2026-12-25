/* The enquiry form. With data-to set it sends to the receiver, and says "I have your message" only when the receiver confirms it.
   Without it, or when sending fails, the text is prepared for the visitor's own email app or WhatsApp. Nothing is saved in the browser. */
(() => {
  const f = document.getElementById("enquiry"); if (!f) return;
  const el = n => f.elements[n], v = n => el(n).value.trim(), out = document.getElementById("out"), btn = f.querySelector("button[type=submit]"), q = new URLSearchParams(location.search);
  const newRef = () => "web-" + [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  let ref = newRef(), busy = false;
  f.noValidate = true;   // errors are shown next to each question instead of in browser bubbles
  const s = q.get("service"); if (s && [...el("service").options].some(o => o.value === s)) el("service").value = s;

  const WHY = { name: "Please write your name.", business: "Please write your business or project name.", email: "Please write an email address, like name@company.com.", country: "Please choose your country.", service: "Please choose one.", problem: "Please describe the problem in a line or two.", consent: "Please tick this so I may use your details to reply." };
  const bad = n => n === "consent" ? !el(n).checked : n === "email" ? !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]{2,}$/.test(v(n)) : !v(n);
  const mark = n => {
    const b = bad(n), e = document.getElementById("e-" + n + "-er"); e.textContent = b ? WHY[n] : "";
    if (b) { el(n).setAttribute("aria-invalid", "true"); el(n).setAttribute("aria-errormessage", e.id); } else { el(n).removeAttribute("aria-invalid"); el(n).removeAttribute("aria-errormessage"); }
    return b;
  };
  // Cleared while typing, not on leaving the field: a line that vanishes as the visitor clicks would move the page and lose the click.
  Object.keys(WHY).forEach(n => el(n).addEventListener("input", () => { if (el(n).hasAttribute("aria-invalid") && !bad(n)) mark(n); }));

  const text = () => [["Name", v("name")], ["Business", v("business")], ["Email", v("email")], ["Country", v("country")], ["Need", el("service").selectedOptions[0].textContent], ["Budget", v("budget")], ["Timing", v("timeline")]].filter(x => x[1]).map(x => x.join(": ")).join("\n") + "\n\n" + v("problem");
  const node = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
  function show(title, lines, ways) {
    out.replaceChildren(node("h2", title), ...lines.map(x => node("p", x)));
    if (ways) {
      const body = text(), short = body.length > 1700 ? body.slice(0, 1700) + "\n(shortened, please paste the rest)" : body;
      const p = node("p", "", "go"), m = node("a", "Open in email", "btn"), w = node("a", "Open in WhatsApp", "btn q"), c = node("button", "Copy the text", "btn q"); c.type = "button";
      m.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent(short);
      w.href = "https://wa.me/919891639248?text=" + encodeURIComponent(short); w.target = "_blank"; w.rel = "noopener noreferrer";
      c.onclick = async () => { try { await navigator.clipboard.writeText(body); c.textContent = "Copied"; } catch (e) { c.textContent = "Copy did not work"; } };
      p.append(m, w, c); out.append(p);
    }
    out.hidden = false; out.focus({ preventScroll: true }); out.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  const from = () => { try { const u = new URL(document.referrer); if (u.origin === location.origin) return u.pathname.slice(0, 200); } catch (e) { /* no referrer */ } return location.pathname; };
  const failed = () => show("It could not be sent from here", ["Your text is safe. Please send it by email or WhatsApp instead."], true);

  f.addEventListener("submit", async ev => {
    ev.preventDefault(); if (busy) return;
    const wrong = Object.keys(WHY).filter(mark); if (wrong.length) { out.hidden = true; el(wrong[0]).focus(); return; }
    const to = f.dataset.to;
    if (!to) { show("Your message is ready", ["It has not been sent yet. Open it in your email app or WhatsApp and press send there."], true); return; }
    busy = true; btn.disabled = true; const label = btn.textContent; btn.textContent = "Sending";
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000), d = { ref, consent: true, consent_text: f.dataset.consent, page: from() };
    ["name", "business", "email", "country", "service", "problem", "budget", "timeline", "website_url"].forEach(n => { d[n] = v(n); });
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(n => { const x = q.get(n); if (x) d[n] = x.slice(0, 60); });
    try {
      const r = await fetch(to + "/enquiry", { method: "POST", mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), signal: stop.signal }), a = await r.json().catch(() => ({}));
      if (r.ok && a.ok === true && a.ref === ref) {
        [...f.children].forEach(x => { if (x !== out) x.hidden = true; });
        show("Thank you. I have your message", ["I will read it myself and reply to " + d.email + ".", "If you do not see a reply, please check your spam folder or write to studio@ankushyadav.com."]); f.reset(); ref = newRef();
      } else if (r.status === 400 && a.error) show("Please check one thing", [String(a.error)]);
      else failed();
    } catch (e) { failed(); }
    finally { clearTimeout(t); busy = false; btn.disabled = false; btn.textContent = label; }
  });
})();
