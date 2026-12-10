/* Seren staff assistant: policy library.
 * Lists the full policy documents for signed-in staff. The PDFs sit in a
 * private Supabase Storage bucket (staff-policies); the server hands back
 * short-lived links, so the documents are never public.
 * To add a policy: upload the PDF to the bucket. No code change needed.
 * window.SerenPolicies = { open(opts), wants(text) }
 */
(function (w) {
  "use strict";

  var CSS = ""
    + ".spl{background:#fff;border:1.5px solid #E2E7EE;border-radius:16px;padding:18px;margin:8px 0 4px;"
    + "font-family:inherit;color:#0E2C53;line-height:1.5;box-sizing:border-box;width:100%;}"
    + ".spl *{box-sizing:border-box;}"
    + ".spl-h{font-size:17px;font-weight:700;margin:0 0 4px;}"
    + ".spl-sub{font-size:12.5px;color:#5B6B80;margin:0 0 12px;}"
    + ".spl-doc{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 12px;margin:0 0 8px;"
    + "border:1.5px solid #E2E7EE;border-radius:11px;background:#fff;color:#0E2C53;text-decoration:none;}"
    + ".spl-doc:hover{border-color:#0E2C53;background:#FAFBFD;}"
    + ".spl-doc:focus-visible{outline:2px solid #FBBD1E;outline-offset:2px;}"
    + ".spl-ic{flex:0 0 34px;height:40px;border-radius:6px;background:#0E2C53;color:#FBBD1E;"
    + "display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;letter-spacing:.04em;}"
    + ".spl-t{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;}"
    + ".spl-d{display:block;font-size:11.5px;font-weight:400;color:#5B6B80;}"
    + ".spl-go{flex:0 0 auto;font-size:12.5px;font-weight:600;color:#0E2C53;}"
    + ".spl-msg{font-size:13px;color:#5B6B80;margin:4px 0;}"
    + ".spl-close{display:block;width:100%;min-height:42px;margin-top:6px;border:1.5px solid #E2E7EE;border-radius:10px;"
    + "background:#fff;font-family:inherit;font-size:13.5px;font-weight:500;color:#0E2C53;cursor:pointer;}"
    + ".spl-close:hover{border-color:#0E2C53;}";

  function addCss() {
    if (document.getElementById("spl-css")) return;
    var s = document.createElement("style");
    s.id = "spl-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
    return "Added " + d.getDate() + " " + m + " " + d.getFullYear();
  }

  // Opens the library for "policies", "policy documents", or asking to read,
  // open or get a copy of a policy. Questions about what a policy says go to the AI.
  function wants(text) {
    var t = String(text).toLowerCase().trim();
    if (/^(show( me)?( the)?|open( the)?|all( the)?|seren)?\s*(policies|policy documents?|policy docs?|policy library|documents|docs)\s*[.?!]*$/.test(t)) return true;
    if (/\b(read|see|open|view|download|find|copy of|full)\b.*\b(policy|policies|framework)\b/.test(t)
        && !/^\s*(what|why|when|who|does|do i|am i|is|are|how many|how much)\b/.test(t)) return true;
    if (/\bwhere\b.*\b(find|read|see|get)\b.*\b(policy|policies|framework)\b/.test(t)) return true;
    return false;
  }

  var current = null;

  function open(o) {
    addCss();
    if (current) current.remove();
    var box = document.createElement("div");
    box.className = "spl";
    box.innerHTML = '<p class="spl-h">Seren policies</p>'
      + '<p class="spl-sub">The full documents. Tap one to open it. You can also ask me questions about any of them.</p>'
      + '<p class="spl-msg">Loading…</p>';
    current = box;
    o.mount.appendChild(box);
    if (o.scroll) o.scroll();

    var t = o.getToken();
    if (!t) { box.remove(); if (o.onExpired) o.onExpired(); return; }

    o.call({ action: "get_policies", token: t }).then(function (res) {
      if (res && res.code === "AUTH") { box.remove(); if (o.onExpired) o.onExpired(); return; }
      var msg = box.querySelector(".spl-msg");
      if (!res || !res.ok) { msg.textContent = (res && res.error) || "Couldn't load the policies. Try again in a moment."; return; }
      if (!res.docs || !res.docs.length) { msg.textContent = "No policies have been added yet."; return; }
      msg.remove();
      res.docs.forEach(function (d) {
        var a = document.createElement("a");
        a.className = "spl-doc";
        a.href = d.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = '<span class="spl-ic">PDF</span>'
          + '<span class="spl-t">' + esc(d.title)
          + (d.updated ? '<span class="spl-d">' + esc(fmtDate(d.updated)) + '</span>' : '') + '</span>'
          + '<span class="spl-go">Open</span>';
        box.appendChild(a);
      });
      var c = document.createElement("button");
      c.type = "button";
      c.className = "spl-close";
      c.textContent = "Close";
      c.addEventListener("click", function () { box.remove(); current = null; });
      box.appendChild(c);
      if (o.scroll) o.scroll();
    }).catch(function () {
      var msg = box.querySelector(".spl-msg");
      if (msg) msg.textContent = "Couldn't load the policies. Check your signal and try again.";
    });
  }

  w.SerenPolicies = { open: open, wants: wants };
})(window);
