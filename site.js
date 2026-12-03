// ヘッダーとフッターを、全ページ共通でここに書きます。
// メニューを変えたいときは、下の menu を直すだけで、全ページに反映されます。

(function () {
  // ▼ メニューの項目(ここを増やす・直す)
  var menu = [
    { href: "whatsabout.html", label: "休憩ラウンジとは" },
    { href: "lounge.html",     label: "休憩ラウンジ" },
    { href: "plans.html",      label: "宿泊施設" },
    { href: "access.html",     label: "アクセス" },
    { href: "reserve.html",    label: "ご予約", reserve: true }
  ];

  // 今開いているページのファイル名(例: lounge.html)
  var here = location.pathname.split("/").pop() || "index.html";

  var links = menu.map(function (m) {
    var cls = [];
    if (m.reserve) cls.push("nav-reserve");
    if (m.href === here) cls.push("current");
    var attr = cls.length ? ' class="' + cls.join(" ") + '"' : "";
    return '<a href="' + m.href + '"' + attr + ">" + m.label + "</a>";
  }).join("\n      ");

  // ロゴ
  var header =
    '<header class="site-header">\n' +
    '    <a class="logo" href="index.html">眠 <span>NEMURI</span></a>\n' +
    "    <nav>\n      " + links + "\n    </nav>\n" +
    "  </header>";

  var footer =
    "<footer>\n" +
    "    <p>※このサイトはポートフォリオ用に制作した架空のものです。実在の団体、施設とは関係ありません。</p>\n"  +
    "    <p>&copy; 2026 株式会社　眠 (架空)</p>\n" +
    "  </footer>";

  var h = document.getElementById("site-header");
  var f = document.getElementById("site-footer");
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;

  var toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "ページの先頭へ戻る");
  toTop.innerHTML = "&uarr;<span>TOP</span>";
  document.body.appendChild(toTop);

  function toggleToTop() {
    toTop.classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", toggleToTop, { passive: true });
  toggleToTop();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

})();
