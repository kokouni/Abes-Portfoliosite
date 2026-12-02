// ご予約フォーム(入力チェックと料金計算。送信はしません)
(function () {
  var form = document.getElementById("reserve-form");
  var f = form.elements;
  var groups = {
    lounge: document.getElementById("group-lounge"),
    hotel:  document.getElementById("group-hotel")
  };
  var types = {
    lounge: document.getElementById("type-lounge"),
    hotel:  document.getElementById("type-hotel")
  };
  var estimate = document.getElementById("estimate-price");
  var message  = document.getElementById("form-message");
  var summary  = document.getElementById("form-summary");

  function yen(n) { return "¥" + n.toLocaleString("ja-JP"); }
  function pad(n) { return ("0" + n).slice(-2); }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function label(sel) { return sel.options[sel.selectedIndex].text; }

  function calc() {
    if (f["kind"].value === "lounge") {
      return Number(f["l-room"].value) * Number(f["l-hours"].value);
    }
    return Number(f["h-type"].value) * Number(f["h-nights"].value);
  }

  function toggle(group, on) {
    group.hidden = !on;
    Array.prototype.forEach.call(group.querySelectorAll("input, select"), function (el) {
      el.disabled = !on;
    });
  }

  function clearMessage() {
    message.textContent = "";
    message.className = "form-message";
    summary.hidden = true;
  }

  function update() {
    var isHotel = f["kind"].value === "hotel";
    toggle(groups.lounge, !isHotel);
    toggle(groups.hotel, isHotel);
    toggle(types.lounge, !isHotel);
    toggle(types.hotel, isHotel);
    estimate.textContent = yen(calc());
    clearMessage();
  }

  function fail(text) {
    message.className = "form-message error";
    message.textContent = text;
    summary.hidden = true;
  }

  form.addEventListener("change", update);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var isHotel = f["kind"].value === "hotel";
    var name  = f["name"].value.trim();
    var email = f["email"].value.trim();
    var date  = isHotel ? f["h-checkin"].value : f["l-date"].value;
    var checkout = f["h-checkout"].value;
    var start = f["l-start"].value;

    if (!date) {
      return fail("カレンダーで、" + (isHotel ? "チェックイン日" : "ご利用日") + "を選んでください。");
    }
    if (isHotel && !checkout) {
      return fail("カレンダーで、チェックアウト日も選んでください。");
    }
    if (!name || !email || (!isHotel && !start)) {
      return fail("お名前・メールアドレス" + (isHotel ? "" : "・開始時間") + "は必須です。");
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return fail("メールアドレスの形式をご確認ください。");
    }
    if (date < today()) {
      return fail("過去の日付は選べません。");
    }
    var nightsCount = isHotel ? Number(f["h-nights"].value) : 1;
    var fullDay = window.reserveCalendar ? window.reserveCalendar.firstFull(date, nightsCount) : null;
    if (fullDay) {
      var fd = fullDay.split("-");
      return fail((isHotel ? "選んだ期間のうち、" : "選んだ日は") + Number(fd[1]) + "月" + Number(fd[2]) + "日が満室です。カレンダーで、空いている日を選んでください。");
    }

    var cal = window.reserveCalendar;
    var show = function (d) { return cal && cal.format ? cal.format(d) : d; };
    var lines = [];
    if (isHotel) {
      lines.push("ご予約の種類:ホテル(宿泊)");
      lines.push("チェックイン:" + show(date));
      lines.push("チェックアウト:" + show(checkout));
      lines.push("泊数:" + f["h-nights"].value + "泊");
      lines.push("お部屋のタイプ:" + label(f["h-type"]));
    } else {
      var hours = Number(f["l-hours"].value);
      var p = start.split(":");
      var total = Number(p[0]) * 60 + Number(p[1]) + hours * 60;
      var end = pad(Math.floor(total / 60) % 24) + ":" + pad(total % 60) + (total >= 24 * 60 ? "(翌日)" : "");
      lines.push("ご予約の種類:休憩ラウンジの個室");
      lines.push("ご利用日:" + show(date));
      lines.push("時間:" + start + "〜" + end + "(" + hours + "時間)");
      lines.push("個室のタイプ:" + label(f["l-room"]));
    }
    lines.push("目安料金:" + yen(calc()) + "(税込・架空)");
    lines.push("お名前:" + name);

    message.className = "form-message ok";
    message.textContent = "デモのため送信はされていません。実際のサイトでは、ここで予約が完了します。";
    summary.textContent = lines.join("\n");
    summary.hidden = false;
  });

  f["l-date"].min = f["h-checkin"].min = today();

  var k = new URLSearchParams(location.search).get("kind");
  if (k === "hotel" || k === "lounge") {
    Array.prototype.forEach.call(document.querySelectorAll('input[name="kind"]'), function (r) {
      r.checked = (r.value === k);
    });
  }

  update();
})();