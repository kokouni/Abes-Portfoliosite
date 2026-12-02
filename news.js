(function () {
  var list = document.getElementById("news-list");
  if (!list) return;

  var MAX = 5;
  var NEW_DAYS = 14;

  var NEWS = [
    { date: "2026-12-01", tag: "営業", text: "年末年始の営業について。12月31日と1月1日は、年末休みとさせていただきます。", url: "" },
    {date: "2026-12-01", tag: "営業", text: "ご予約ページに、空き状況のカレンダーを追加しました。", url: "reserve.html" },
    { date: "2026-11-20", tag: "サービス", text: "ホテルのお部屋に、新しく「個室」タイプが加わりました。", url: "plans.html" },
    { date: "2026-11-15", tag: "広報", text: "雑誌STYLEに当施設の記事が掲載されました。", url: "" },
    { date: "2026-11-01", tag: "ご案内", text: "ご予約ページに、空き状況のカレンダーを追加しました。", url: "reserve.html" }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var today = new Date();
  var items = NEWS.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, MAX);

  list.innerHTML = items.map(function (n) {
    var p = n.date.split("-");
    var days = (today - new Date(p[0], p[1] - 1, p[2])) / 86400000;
    var text = n.url ? '<a href="' + esc(n.url) + '">' + esc(n.text) + "</a>" : esc(n.text);
    var badge = days <= NEW_DAYS ? ' <span class="news-new">NEW</span>' : "";
    return '<li><time datetime="' + esc(n.date) + '">' + p.join(".") + "</time>" +
           '<span class="news-tag">' + esc(n.tag) + "</span>" +
           "<p>" + text + badge + "</p></li>";
  }).join("");
})();