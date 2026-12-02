// 空き状況カレンダー(空き部屋数は架空のデータ)
(function () {
  var form = document.getElementById("reserve-form");
  var root = document.getElementById("availability-calendar");
  if (!form || !root) return;
  var f = form.elements;

  var CAPACITY = {
    lounge: {
      "1000": { name: "ワーク個室",     rooms: 11 },
      "1500": { name: "リラックス個室", rooms: 6 }
    },
    hotel: {
      "6500":  { name: "カプセル",     rooms: 30 },
      "8500":  { name: "スタンダード", rooms: 10 },
      "9500":  { name: "プレミアム",   rooms: 12 },
      "11100": { name: "個室",         rooms: 1 }
    }
  };
  var MAX_MONTHS_AHEAD = 5;
  var WEEK = ["日", "月", "火", "水", "木", "金", "土"];

  function pad(n) { return ("0" + n).slice(-2); }
  function fmt(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var p = s.split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function jp(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日(" + WEEK[d.getDay()] + ")"; }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function ctx() {
    var kind = f["kind"].value;
    var isHotel = kind === "hotel";
    var typeSel = isHotel ? f["h-type"] : f["l-room"];
    var nights = 1;
    if (isHotel) nights = Number(f["h-nights"].value);
    return {
      kind: kind,
      isHotel: isHotel,
      input: isHotel ? f["h-checkin"] : f["l-date"],
      type: CAPACITY[kind][typeSel.value],
      key: kind + typeSel.value,
      nights: nights
    };
  }

  function remainingFor(c, dateStr) {
    var cap = c.type.rooms;
    var dow = parse(dateStr).getDay();
    var o = (hash(c.key + ":" + dateStr) % 1000) / 1000 + ((dow === 5 || dow === 6) ? 0.12 : 0);
    if (o >= 0.90) return 0;
    var fewMax = Math.max(1, Math.round(cap * 0.2));
    var h2 = hash("r" + c.key + dateStr);
    if (o >= 0.72) return 1 + (h2 % fewMax);
    var lo = fewMax + 1;
    if (lo > cap) return cap;
    return lo + (h2 % (cap - lo + 1));
  }
  function statusOf(rem, cap) {
    if (rem === 0) return "full";
    return rem <= Math.max(1, Math.round(cap * 0.2)) ? "few" : "ok";
  }

  var now = new Date();
  var todayStr = fmt(now);
  var nowIdx = now.getFullYear() * 12 + now.getMonth();
  var view = { y: now.getFullYear(), m: now.getMonth() };
  var warn = "";

  function fire(el) { el.dispatchEvent(new Event("change", { bubbles: true })); }
  function firstFullFrom(c, startStr, nights) {
    var s = parse(startStr);
    for (var i = 0; i < nights; i++) {
      var ds = fmt(addDays(s, i));
      if (remainingFor(c, ds) === 0) return ds;
    }
    return null;
  }

  function setView(id, input, extra) {
    var el = document.getElementById(id);
    if (!el) return;
    if (!input.value) { el.value = ""; el.className = "date-view is-empty"; return; }
    el.value = jp(parse(input.value)) + (extra || "");
    el.className = "date-view";
  }
  function updateViews() {
    setView("l-date-view", f["l-date"]);
    setView("h-checkin-view", f["h-checkin"]);
    var n = Number(f["h-nights"].value);
    setView("h-checkout-view", f["h-checkout"], f["h-checkout"].value ? "(" + n + "泊)" : "");
  }

  function render() {
    updateViews();
    var c = ctx();
    var idx = view.y * 12 + view.m;
    var first = new Date(view.y, view.m, 1).getDay();
    var days = new Date(view.y, view.m + 1, 0).getDate();

    var sel = {};
    var hasOut = c.isHotel && !!f["h-checkout"].value;
    if (c.input.value) {
      var s = parse(c.input.value);
      var cnt = hasOut ? c.nights : 1;
      for (var i = 0; i < cnt; i++) sel[fmt(addDays(s, i))] = (i === 0) ? "start" : "range";
      if (hasOut) sel[f["h-checkout"].value] = "end";
    }
    var help = document.getElementById("cal-help");
    if (help) {
      if (!c.isHotel) help.textContent = "ご希望の日を、カレンダーから押して選んでください。○△×と「残り○室」で空き部屋数が分かります。";
      else if (!c.input.value) help.textContent = "①まず、チェックイン日をカレンダーから押してください。○△×と「残り○室」で空き部屋数が分かります。";
      else if (!hasOut) help.textContent = "②つぎに、チェックアウト日を押してください(" + jp(parse(c.input.value)) + " より後の日)。";
      else help.textContent = "選び直すときは、もう一度、チェックイン日から押してください。";
    }

    var html = "";
    html += '<div class="cal-head">';
    html += '<button type="button" class="cal-nav" data-dir="-1" aria-label="前の月"' + (idx <= nowIdx ? " disabled" : "") + ">‹</button>";
    html += '<strong class="cal-title" aria-live="polite">' + view.y + "年" + (view.m + 1) + "月</strong>";
    html += '<button type="button" class="cal-nav" data-dir="1" aria-label="次の月"' + (idx >= nowIdx + MAX_MONTHS_AHEAD ? " disabled" : "") + ">›</button>";
    html += "</div>";
    html += '<p class="cal-info">' + (c.isHotel ? "ホテル" : "休憩ラウンジの個室") + " / " + c.type.name + "(全" + c.type.rooms + "室)の空き部屋数</p>";

    html += '<div class="cal-grid">';
    WEEK.forEach(function (w, k) {
      html += '<div class="cal-wd' + (k === 0 ? " sun" : k === 6 ? " sat" : "") + '">' + w + "</div>";
    });
    for (var b = 0; b < first; b++) html += '<span class="cal-blank"></span>';

    for (var d = 1; d <= days; d++) {
      var ds = view.y + "-" + pad(view.m + 1) + "-" + pad(d);
      var dow = (first + d - 1) % 7;
      var past = ds < todayStr;
      var rem = remainingFor(c, ds);
      var st = statusOf(rem, c.type.rooms);
      var mark = st === "full" ? "×" : st === "few" ? "△" : "○";
      var rest = st === "full" ? "満室" : "残" + rem + "室";
      var cls = [past ? "past" : st];
      if (dow === 0) cls.push("sun");
      if (dow === 6) cls.push("sat");
      if (ds === todayStr) cls.push("is-today");
      if (sel[ds] === "start" || sel[ds] === "end") cls.push("is-selected");
      if (sel[ds] === "range") cls.push("in-range");
      var pickingOut = c.isHotel && c.input.value && !hasOut && ds > c.input.value;
      var disabled = past || (st === "full" && !pickingOut);
      var label = (view.m + 1) + "月" + d + "日 " + (past ? "受付終了" : st === "full" ? "満室" : "空き" + rem + "室");
      html += '<button type="button" class="cal-day ' + cls.join(" ") + '" data-date="' + ds + '"' + (disabled ? " disabled" : "") +
              ' aria-label="' + label + '"><span class="cal-num">' + d + '</span>' +
              (past ? "" : '<span class="cal-mark">' + mark + '</span><span class="cal-rest">' + rest + "</span>") + "</button>";
    }
    html += "</div>";

    html += '<ul class="cal-legend">' +
            '<li><span class="cal-dot ok">○</span>空きあり</li>' +
            '<li><span class="cal-dot few">△</span>残りわずか</li>' +
            '<li><span class="cal-dot full">×</span>満室</li>' +
            '<li><span class="cal-dot sel">●</span>選択中</li></ul>';
    if (warn) html += '<p class="cal-warn">' + warn + "</p>";
    html += '<p class="cal-note">※空き状況は、デモ用の架空のデータです。' + (c.isHotel ? "" : "ラウンジは時間帯によって空きが変わります。") + "</p>";
    root.innerHTML = html;
  }

  root.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("button") : null;
    if (!btn || btn.disabled) return;
    if (btn.getAttribute("data-dir")) {
      var m = view.y * 12 + view.m + Number(btn.getAttribute("data-dir"));
      view = { y: Math.floor(m / 12), m: m % 12 };
      render();
      return;
    }
    var date = btn.getAttribute("data-date");
    if (date) {
      var c = ctx();
      warn = "";
      if (!c.isHotel) { c.input.value = date; fire(c.input); return; }
      var ci = f["h-checkin"].value, co = f["h-checkout"].value;
      if (!ci || co || date <= ci) {
        f["h-checkin"].value = date;
        f["h-checkout"].value = "";
        f["h-nights"].value = 1;
        fire(f["h-checkin"]);
        return;
      }
      var n = Math.round((parse(date) - parse(ci)) / 86400000);
      var full = firstFullFrom(c, ci, n);
      if (full) {
        var fd = parse(full);
        warn = "その期間は、" + (fd.getMonth() + 1) + "月" + fd.getDate() + "日が満室です。別の日を選んでください。";
        render();
        return;
      }
      f["h-checkout"].value = date;
      f["h-nights"].value = n;
      fire(f["h-checkin"]);
    }
  });

  form.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".date-view") : null;
    if (btn && root.scrollIntoView) root.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  form.addEventListener("change", function (e) {
    var t = e.target;
    if ((t.id === "l-date" || t.id === "h-checkin") && t.value) {
      var d = parse(t.value);
      view = { y: d.getFullYear(), m: d.getMonth() };
    }
    render();
  });

  window.reserveCalendar = {
    format: function (dateStr) { return jp(parse(dateStr)); },
    firstFull: function (startStr, nights) { return firstFullFrom(ctx(), startStr, nights); }
  };

  render();
})();