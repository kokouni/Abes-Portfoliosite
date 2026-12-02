// 休館日カレンダー(index.html の「営業時間のご案内」で使います)
//
// ▼ 休館日の設定は、ファイルの上のほう(RULE と SHOW_MONTHS)だけ直せば大丈夫です。

(function () {
  var root = document.getElementById("closed-calendar");
  if (!root) return;


  //   ["2026-12", "2027-01"]  
  //   すぎた月は、自動で表示されなくなります。
  var SHOW_MONTHS = ["2026-11",,"2026-12",,"2027-01"];

  // 休館日のルール
  var RULE = {
    biweeklyWed: "2026-11-18",              // 隔週水曜の休館日のうち、基準になる1日(ここから2週間おき)
    yearEndFrom: [12, 31],                  // 年末休みの始まり(月, 日)
    yearEndTo:   [1, 1],                    // 年末休みの終わり(月, 日)
    irregular: {                            // 不定期の休館日(日付: 理由)
      "2026-12-11": "臨時休館"
    }
  };

  // ===== いじらない ===============

  var WEEK = ["日", "月", "火", "水", "木", "金", "土"];

  function pad(n) { return ("0" + n).slice(-2); }
  function key(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }   // m は 0〜11

  // その日が休館日なら、理由を返す(営業日なら空の文字)
  function closedReason(y, m, d) {
    var k = key(y, m, d);
    if (RULE.irregular[k]) return RULE.irregular[k];
    var mm = m + 1;
    var f = RULE.yearEndFrom, t = RULE.yearEndTo;
    if ((mm === f[0] && d >= f[1]) || (mm === t[0] && d <= t[1])) return "年末休み";
    if (new Date(y, m, d).getDay() === 3) {
      var a = RULE.biweeklyWed.split("-");
      var diff = Math.round((Date.UTC(y, m, d) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000);
      if (((diff % 14) + 14) % 14 === 0) return "隔週水曜休館";
    }
    return "";
  }

  var now = new Date();
  var nowIdx = now.getFullYear() * 12 + now.getMonth();
  var todayKey = key(now.getFullYear(), now.getMonth(), now.getDate());

  // 1か月ぶんのカレンダーを作る(idx = 年*12+月)
  function monthHtml(idx) {
    var y = Math.floor(idx / 12), m = idx % 12;
    var first = new Date(y, m, 1).getDay();
    var days = new Date(y, m + 1, 0).getDate();
    var label = idx === nowIdx ? "今月" : idx === nowIdx + 1 ? "来月" : "";

    var h = '<div class="cc-month"><div class="cc-head"><strong class="cc-title">' + y + "年" + (m + 1) + "月" +
            (label ? "<small>" + label + "</small>" : "") + "</strong></div>";
    h += '<div class="cc-grid">';
    WEEK.forEach(function (w, i) { h += '<div class="cc-wd' + (i === 0 ? " sun" : i === 6 ? " sat" : "") + '">' + w + "</div>"; });
    for (var b = 0; b < first; b++) h += "<span></span>";

    var list = [];
    for (var d = 1; d <= days; d++) {
      var k = key(y, m, d), dow = (first + d - 1) % 7;
      var why = closedReason(y, m, d);
      var cls = ["cc-day"];
      if (dow === 0) cls.push("sun");
      if (dow === 6) cls.push("sat");
      if (k < todayKey) cls.push("past");
      if (k === todayKey) cls.push("today");
      if (why) { cls.push("closed"); list.push({ d: d, dow: dow, why: why }); }
      h += '<div class="' + cls.join(" ") + '"' + (why ? ' aria-label="' + (m + 1) + "月" + d + "日 休館日(" + why + ')"' : "") + ">" +
           '<span class="cc-num">' + d + "</span>" + (why ? '<span class="cc-mark">休</span>' : "") + "</div>";
    }
    h += "</div>";

    h += '<ul class="cc-list">';
    if (list.length) {
      list.forEach(function (x) {
        h += "<li><strong>" + (m + 1) + "月" + x.d + "日(" + WEEK[x.dow] + ")</strong>" + x.why + "</li>";
      });
    } else {
      h += "<li>この月の休館日は、いまのところありません。</li>";
    }
    return h + "</ul></div>";
  }

  function render() {
    // 設定した月のうち、今月以降のものだけを、日付順に並べる
    var months = SHOW_MONTHS.map(function (s) {
      var p = s.split("-");
      return Number(p[0]) * 12 + Number(p[1]) - 1;
    }).filter(function (idx) { return idx >= nowIdx; }).sort(function (a, b) { return a - b; });

    if (!months.length) {
      root.innerHTML = '<p class="cc-empty">休館日の情報は、準備中です。</p>';
      return;
    }

    var h = '<div class="cc-months cc-count-' + months.length + '">';
    months.forEach(function (idx) { h += monthHtml(idx); });
    h += "</div>";
    h += '<ul class="cc-legend"><li><span class="cc-dot closed">休</span>休館日</li>' +
         (months.indexOf(nowIdx) >= 0 ? '<li><span class="cc-dot today">□</span>今日</li>' : "") +
         "<li>それ以外は営業日です</li></ul>";
    root.innerHTML = h;
  }

  render();
})();