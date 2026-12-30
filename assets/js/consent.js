// tidy address: an old link such as /team.html shows as /team
if (/\.html$/.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash);

// My Agency Ltd: cookie notice.
// Google Analytics loads only after a visitor accepts (see loadAnalytics in each page's <head>).
(function () {
  var KEY = "cookie-choice", YEAR = 31536000000;

  function choice() {
    try {
      var c = (localStorage.getItem(KEY) || "").split(":");
      return Date.now() - c[1] < YEAR ? c[0] : "";
    } catch (e) { return ""; }
  }
  function save(value) {
    try { localStorage.setItem(KEY, value + ":" + Date.now()); } catch (e) { /* storage blocked: ask again next page */ }
  }
  function clearAnalyticsCookies() {
    var parts = location.hostname.split(".");
    document.cookie.split("; ").forEach(function (c) {
      var name = c.split("=")[0];
      if (name !== "_ga" && name.indexOf("_ga_") !== 0) return;
      var gone = name + "=; Max-Age=0; path=/";
      document.cookie = gone;
      for (var i = 0; i < parts.length - 1; i++) document.cookie = gone + "; domain=." + parts.slice(i).join(".");
    });
  }

  var bar, opener;
  function close() {
    if (!bar) return;
    bar.remove(); bar = null;
    if (opener) { opener.focus(); opener = null; }
  }
  function show() {
    if (bar) return;
    bar = document.createElement("section");
    bar.className = "cookie-bar";
    bar.setAttribute("aria-label", "Cookie notice");
    bar.innerHTML =
      '<p>We\'d like to use Google Analytics cookies to see how people use this site. They\'re only used if you accept. <a href="/privacy">Read our privacy policy</a></p>' +
      '<div class="cookie-bar__actions"><button type="button" data-choice="declined">Decline</button><button type="button" data-choice="accepted">Accept</button></div>';
    bar.addEventListener("click", function (e) {
      var value = e.target.getAttribute("data-choice");
      if (!value) return;
      var before = choice();
      save(value);
      close();
      if (value === "accepted") { if (window.loadAnalytics) window.loadAnalytics(); }
      else {
        clearAnalyticsCookies();
        if (before === "accepted" || window.analyticsLoaded) location.reload(); // stops tracking already running on this page
      }
    });
    document.body.appendChild(bar);
  }

  var settings = document.querySelector(".cookie-settings");
  if (settings) {
    settings.hidden = false;
    settings.addEventListener("click", function () {
      opener = settings;
      show();
      bar.querySelector("button").focus();
    });
  }
  if (choice() !== "accepted") clearAnalyticsCookies();
  if (!choice()) show();
})();
