(() => {
  const form = document.getElementById("quote");
  if (!form) return;
  const submit = form.querySelector("button[type=submit]");
  const status = document.getElementById("quote-status");
  const widget = document.getElementById("quote-turnstile");
  const api = "https://api.artesiafloor.com";
  let widgetId, token = "", busy = false, ready = false;
  const update = (message) => { status.textContent = message; };
  const sync = () => { submit.disabled = !ready || !token || busy; };
  sync();
  const failed = () => {token = ""; sync(); update("Verification unavailable. Please refresh or contact us using WhatsApp directly.");};
  const expired = () => {token = ""; sync(); update("Verification expired. Please complete it again.");};
  const reset = () => {token = ""; sync(); if (widgetId !== undefined) window.turnstile.reset(widgetId);};
  async function init() {
    try {
      const response = await fetch(api+"/config",{cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error("config");
      const config = await response.json();
      if (typeof config.sitekey !== "string" || !config.sitekey) throw new Error("config");
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onerror = failed;
      script.onload = () => {
        try {
          widgetId = window.turnstile.render(widget,{sitekey:config.sitekey,action:"quote",size:"flexible",theme:"auto",appearance:"interaction-only",
            callback: value => { token=value; ready=true; sync(); update(""); },
            "expired-callback":expired,"timeout-callback":expired,"error-callback":failed});
        } catch { failed(); }
      };
      document.head.appendChild(script);
    } catch { failed(); }
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!token || busy) return;
    const v = id => document.getElementById(id).value;
    const message = "Hi Artesia Floor, I would like a quotation.\nProduct: "+v("product")+"\nArea (sq ft): "+(v("area")||"Not sure")+"\nLocation: "+(v("location")||"Not specified")+"\nDetails: "+v("message");
    busy = true; sync(); update("Checking verification…");
    try {
      const res = await fetch(api+"/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token}),credentials:"omit",signal:AbortSignal.timeout(12000)});
      if (!res.ok || (await res.json()).ok !== true) throw new Error("verification");
      window.dispatchEvent(new CustomEvent("artesia:whatsapp",{detail:{source:"quote_form",page:location.pathname}}));
      window.location.href="https://wa.me/60163625245?text="+encodeURIComponent(message);
      update("Opening WhatsApp…");
    } catch {
      update("Unable to verify. Please try again or use our direct WhatsApp contact.");
    } finally {
      busy=false;reset();
    }
  });
  init();
})();
