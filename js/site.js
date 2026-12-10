(function () {
  var G = window.Gromko;
  var page = document.body.getAttribute("data-page") || "";

  var nav = [
    ["pedagogam", "pedagogam.html", "Педагогам"],
    ["parents", "roditelyam.html", "Родителям"],
    ["org", "organizaciyam.html", "Для организаций"],
    ["bez", "index.html#bezvuchno", "Беззвучно"],
    ["about", "o-proekte.html", "О проекте"]
  ];
  var statuses = ["новая", "отправили информацию", "напомнили", "ждём оплату", "оплачено", "закрыта"];

  function h(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function params() {
    var out = {};
    var q = location.search.replace(/^\?/, "").split("&");
    for (var i = 0; i < q.length; i++) {
      if (!q[i]) continue;
      var p = q[i].split("=");
      out[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "");
    }
    return out;
  }

  function leads() {
    try { return JSON.parse(localStorage.getItem("gromko-leads") || "[]"); }
    catch (e) { return []; }
  }

  function writeLeads(list) {
    localStorage.setItem("gromko-leads", JSON.stringify(list));
  }

  function addLead(lead) {
    var list = leads();
    lead.id = Date.now();
    lead.status = lead.status || "новая";
    lead.owner = "";
    lead.reply = "";
    lead.created = new Date().toISOString();
    list.unshift(lead);
    writeLeads(list);
    return lead;
  }

  function freeOn() {
    return localStorage.getItem("gromko-free") === "1";
  }

  function soldOn() {
    return localStorage.getItem("gromko-sold") === "1";
  }

  function renderChrome() {
    var links = nav.map(function (item) {
      var current = item[0] === page ? ' aria-current="page"' : "";
      return '<a href="' + item[1] + '"' + current + ">" + item[2] + "</a>";
    }).join("");

    var proto = document.createElement("div");
    proto.className = "proto";
    proto.innerHTML =
      '<div class="proto-actions">' +
      '<a href="komanda.html">Заявки</a>' +
      '<a href="kabinet.html">Кабинет</a>' +
      '<span>Бесплатная встреча <button type="button" id="free-toggle">' +
      (freeOn() ? "назначена" : "не назначена") +
      "</button></span>" +
      '<span>Билеты 26 декабря <button type="button" id="sold-toggle">' +
      (soldOn() ? "закончились" : "есть") +
      "</button></span></div>";
    document.body.insertBefore(proto, document.body.firstChild);

    var header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML =
      '<a class="logo" href="index.html"><img src="assets/logo.svg" alt="громко."></a>' +
      '<nav class="nav" id="site-nav">' + links + "</nav>" +
      '<button class="nav-toggle" type="button" aria-expanded="false">Меню</button>';
    var main = document.querySelector("main");
    document.body.insertBefore(header, main);

    var footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="wrap foot">' +
      '<div><a class="logo" href="index.html"><img src="assets/logo.svg" alt="громко."></a>' +
      "<p>Тихо или беззвучно.</p>" +
      '<p><a href="' + G.phoneHref + '">' + G.phone + "</a><br>" +
      '<a href="' + G.site + '">gromko-project.com</a><br>' +
      '<a href="' + G.telegram + '" target="_blank" rel="noopener">@gromko.project</a></p>' +
      '<div class="socs"><a href="' + G.telegram + '" target="_blank" rel="noopener"><img src="assets/social-2.svg" alt="Telegram"></a>' +
      '<a href="' + G.instagram + '" target="_blank" rel="noopener"><img src="assets/social-1.svg" alt="Instagram"></a></div>' +
      "<p>Очно — Москва. Онлайн — для всех. Время встреч — московское.</p>" +
      "<p class=\"gap\">Почту для «Громко» ещё сделают. Публичный адрес сюда не ставлю.</p></div>" +
      '<div><p><a href="pedagogam.html">Педагогам</a><br><a href="roditelyam.html">Родителям</a><br>' +
      '<a href="organizaciyam.html">Для организаций</a><br><a href="index.html#bezvuchno">Беззвучно</a><br>' +
      '<a href="o-proekte.html">О проекте</a></p></div>' +
      "<div><p>Документы: оферта, политика конфиденциальности.</p>" +
      "<p>Оферту и два соглашения ещё проверят и пришлют. Пока на сайт не выложены.</p></div></div>";
    document.body.appendChild(footer);

    var toggle = header.querySelector(".nav-toggle");
    var menu = header.querySelector("#site-nav");
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Закрыть" : "Меню";
    });

    proto.querySelector("#free-toggle").addEventListener("click", function () {
      localStorage.setItem("gromko-free", freeOn() ? "0" : "1");
      if (page === "home") applyHero();
      this.textContent = freeOn() ? "назначена" : "не назначена";
    });
    proto.querySelector("#sold-toggle").addEventListener("click", function () {
      localStorage.setItem("gromko-sold", soldOn() ? "0" : "1");
      applySold();
      if (page === "pay") fillPay();
      this.textContent = soldOn() ? "закончились" : "есть";
    });
  }

  function applyHero() {
    var cta = document.getElementById("hero-cta");
    var note = document.getElementById("hero-note");
    if (!cta) return;
    if (freeOn()) {
      cta.textContent = "Записаться";
      cta.href = "zapis.html";
      cta.classList.remove("btn-red");
      if (note) note.textContent = "Даты бесплатной встречи всё ещё нет. Кнопка показывает, как будет выглядеть запись.";
    } else {
      cta.textContent = "Оформить подписку";
      cta.href = "#bezvuchno";
      cta.classList.add("btn-red");
      if (note) note.textContent = "Бесплатной встречи в материалах нет.";
    }
  }

  function applySold() {
    var cta = document.getElementById("ticket-cta");
    if (!cta) return;
    if (soldOn()) {
      cta.textContent = "Билеты закончились";
      cta.classList.add("is-off");
      cta.removeAttribute("href");
      cta.setAttribute("aria-disabled", "true");
    } else {
      cta.textContent = "Купить билет";
      cta.classList.remove("is-off");
      cta.href = "oplata.html?event=ny2026&people=3";
      cta.removeAttribute("aria-disabled");
    }
  }

  function renderAfisha() {
    var mounts = document.querySelectorAll("[data-afisha]");
    if (!mounts.length) return;
    var ev = G.event;
    var price = G.priceForPeople(3);
    var html =
      '<a class="event" href="sobytie.html">' +
      "<time><b>" + h(ev.when) + "</b><br>" + h(ev.time) + "</time>" +
      "<span><b>" + h(ev.title) + "</b><br>" + h(ev.place) + " · " + h(ev.who) +
      '<span class="tags"><span class="tag">' + h(ev.volume) + "</span><span class=\"tag\">семьям</span></span></span>" +
      "<span><b>" + G.rub(price.base) + "</b><br><span class=\"small\">семья из трёх, " + h(price.tier) + "</span></span></a>";
    for (var i = 0; i < mounts.length; i++) mounts[i].innerHTML = html;
  }

  function bindCalc() {
    var root = document.querySelector("[data-calc]");
    if (!root) return;
    var input = document.getElementById("calc-people");
    var out = document.getElementById("calc-out");
    var pay = document.getElementById("calc-pay");
    var sign = document.getElementById("calc-signup");
    function draw() {
      var res = G.priceForPeople(input.value);
      var text = "Сейчас ступень «" + res.tier + "»: " + G.rub(res.base) + " за семью до трёх человек.";
      if (res.people > 3) text += " Доплата " + G.rub(res.extra) + ". Вместе " + G.rub(res.total) + ".";
      if (res.short) text += " Вас меньше трёх: в анонсе такая цена не задана. Пока считаю ту же сумму за семью.";
      out.textContent = text;
      var q = "?event=ny2026&people=" + (res.people || 3);
      if (pay) pay.href = "oplata.html" + q;
      if (sign) sign.href = "zapis.html" + q;
    }
    input.addEventListener("input", draw);
    draw();
  }

  function showSuccess(form, title, text) {
    var box = document.createElement("div");
    box.className = "success";
    box.innerHTML = "<h2>" + h(title) + "</h2>" + (text ? "<p>" + text + "</p>" : "");
    form.hidden = true;
    form.parentNode.insertBefore(box, form);
  }

  function fieldError(input, message) {
    var old = input.parentNode.querySelector(".field-error");
    if (old) old.remove();
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (!message) return;
    var p = document.createElement("span");
    p.className = "field-error";
    p.textContent = message;
    input.parentNode.appendChild(p);
  }

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function requireText(input, label) {
    if (!input.value.trim()) {
      fieldError(input, "Напишите " + label + ".");
      return false;
    }
    fieldError(input, "");
    return true;
  }

  function bindForms() {
    var forms = document.querySelectorAll("form[data-form]");
    for (var i = 0; i < forms.length; i++) {
      forms[i].addEventListener("submit", onSubmit);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    var form = e.currentTarget;
    var kind = form.getAttribute("data-form");
    var data = new FormData(form);
    var ok = true;

    if (kind === "login") {
      var contact = form.querySelector("[name=contact]");
      var code = form.querySelector("[name=code]");
      var step = form.getAttribute("data-step") || "contact";
      if (step === "contact") {
        if (!requireText(contact, "телефон или почту")) return;
        form.setAttribute("data-step", "code");
        form.querySelector("[data-code]").classList.remove("hidden");
        form.querySelector("[type=submit]").textContent = "Войти";
        return;
      }
      if (!/^\d{4}$/.test(code.value.trim())) {
        fieldError(code, "Нужны четыре цифры.");
        return;
      }
      sessionStorage.setItem("gromko-user", contact.value.trim());
      location.href = "kabinet.html";
      return;
    }

    var named = form.querySelectorAll("[required]");
    for (var i = 0; i < named.length; i++) {
      var el = named[i];
      if (el.closest(".hidden")) continue;
      if (el.type === "checkbox") {
        if (!el.checked) {
          fieldError(el, "Без этого заявку не отправить.");
          ok = false;
        } else fieldError(el, "");
      } else if (!el.value.trim()) {
        fieldError(el, "Заполните поле.");
        ok = false;
      } else fieldError(el, "");
    }
    var phone = form.querySelector("[name=phone]");
    if (phone && !phone.closest(".hidden") && (phone.required || phone.value.trim()) && digits(phone.value).length < 10) {
      fieldError(phone, "Нужен номер, по которому можно ответить.");
      ok = false;
    }
    var email = form.querySelector("[name=email]");
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      fieldError(email, "Похоже, в почте опечатка.");
      ok = false;
    }
    if (!ok) return;

    var lead = { type: kind, source: "сайт" };
    data.forEach(function (value, key) {
      if (key === "consent") return;
      if (!String(value).trim()) return;
      if (lead[key]) lead[key] = lead[key] + ", " + value;
      else lead[key] = value;
    });
    var ages = [];
    form.querySelectorAll("[name=age]").forEach(function (node) {
      if (node.value.trim()) ages.push(node.value.trim());
    });
    if (ages.length) lead.ages = ages.join(", ");
    addLead(lead);

    if (kind === "pay") {
      showSuccess(form, "Заявка на оплату сохранена", "");
      return;
    }
    if (kind === "org" || kind === "subscribe") {
      showSuccess(form, "Заявка сохранена", "");
      return;
    }
    showSuccess(form, "Заявка сохранена", "");
  }

  function setTeen(on) {
    var box = document.getElementById("parent-fields");
    if (!box) return;
    box.classList.toggle("hidden", !on);
    box.querySelectorAll("input").forEach(function (field) { field.required = on; });
  }

  function bindConditional() {
    document.querySelectorAll("[name=child]").forEach(function (input) {
      input.addEventListener("change", function () {
        var box = document.getElementById("ages");
        if (!box) return;
        var on = document.querySelector("[name=child]:checked") && document.querySelector("[name=child]:checked").value === "yes";
        box.classList.toggle("hidden", !on);
        box.querySelectorAll("input").forEach(function (field) { field.required = on; });
      });
    });
    var who = document.querySelector("[name=who]");
    if (who) who.addEventListener("change", function () { setTeen(who.value === "teen"); });
    var add = document.getElementById("add-age");
    if (add) {
      add.addEventListener("click", function () {
        var wrap = document.getElementById("ages");
        var label = document.createElement("label");
        label.textContent = "Возраст ребёнка";
        var field = document.createElement("input");
        field.name = "age";
        field.inputMode = "numeric";
        field.required = true;
        label.appendChild(field);
        wrap.appendChild(label);
      });
    }
  }

  function fillSignup() {
    var form = document.querySelector("form[data-form=signup]");
    if (!form) return;
    var q = params();
    if (q.event === "ny2026") {
      location.replace("oplata.html?event=ny2026&people=" + encodeURIComponent(q.people || "3"));
      return;
    }
    if (q.people) {
      var people = form.querySelector("[name=people]");
      if (people) people.value = q.people;
    }
    if (q.event) form.querySelector("[name=event]").value = q.event;
    if (q.product) form.querySelector("[name=product]").value = q.product;
    if (q.who === "teen") form.querySelector("[name=who]").value = "parent";
    else if (q.who) form.querySelector("[name=who]").value = q.who;
    var title = document.getElementById("signup-about");
    if (!title) return;
    if (q.product === "teacher-group") title.textContent = "Заявка в группу поддержки педагогов. Место не бронируется, пока команда не ответит.";
    else if (q.who === "pedagog") title.textContent = "Заявка с двери педагогов.";
    else if (q.who === "parent" || q.who === "teen") title.textContent = "Заявка с двери родителей. Если участнику нет 18 лет, форму заполняет родитель.";
    else title.textContent = "Общая заявка. Команда ответит и скажет, есть ли место.";
  }

  function fillPay() {
    var box = document.getElementById("pay-summary");
    if (!box) return;
    var q = params();
    var form = document.querySelector("form[data-form=pay]");
    var peopleLabel = document.getElementById("pay-people");
    var peopleInput = form.querySelector("[name=people]");
    form.classList.remove("hidden");
    if (peopleLabel) peopleLabel.classList.add("hidden");
    if (peopleInput) {
      peopleInput.required = false;
      peopleInput.disabled = true;
    }
    if (q.event === "ny2026" && soldOn()) {
      box.innerHTML = "<h2>Новый год, 26 декабря</h2><p>Билеты закончились.</p>";
      form.classList.add("hidden");
      return;
    }
    if (q.event === "ny2026") {
      if (peopleLabel) peopleLabel.classList.remove("hidden");
      if (peopleInput) {
        peopleInput.disabled = false;
        peopleInput.required = true;
        if (q.people) peopleInput.value = q.people;
        if (!peopleInput.value) peopleInput.value = "3";
      }
      function drawTicket() {
        var res = G.priceForPeople(peopleInput.value);
        form.querySelector("[name=product]").value = "Новый год, 26 декабря";
        form.querySelector("[name=sum]").value = String(res.total);
        var warn = res.short ? " Для одного или двух человек цену ещё не назвали. Пока считаю сумму как за семью из трёх." : "";
        box.innerHTML = "<h2>Новый год, 26 декабря</h2><p>" +
          res.people + " чел. · ступень «" + h(res.tier) + "» · <b>" + G.rub(res.total) + "</b></p><p class=\"small\">" +
          h(G.event.dateNote) + warn + "</p>";
      }
      if (peopleInput && !peopleInput.getAttribute("data-wired")) {
        peopleInput.setAttribute("data-wired", "1");
        peopleInput.addEventListener("input", drawTicket);
      }
      drawTicket();
    } else if (q.product === "teacher-group") {
      form.querySelector("[name=product]").value = "Группа поддержки педагогов";
      form.querySelector("[name=sum]").value = "9900";
      box.innerHTML = "<h2>Группа поддержки педагогов</h2><p><b>9 900 ₽</b> за месяц. Раннюю цену из ТЗ не подставляю: там стоит вопросительный знак.</p>";
    } else {
      box.innerHTML = "<h2>Оплата</h2><p>Оплата открывается из заявки на встречу. Подписка в этой версии не оплачивается.</p>";
      form.querySelector("[type=submit]").disabled = true;
    }
  }

  function renderCabinet() {
    var root = document.getElementById("cabinet");
    if (!root) return;
    var user = sessionStorage.getItem("gromko-user");
    var form = document.getElementById("login-form");
    if (!user) {
      root.innerHTML = "<h1>Кабинет</h1><p>Вход по коду из телефона или почты.</p>";
      if (form) form.classList.remove("hidden");
      return;
    }
    if (form) form.classList.add("hidden");
    var mine = leads().filter(function (item) {
      return (item.email && item.email === user) || (item.phone && item.phone === user) || (item.contact && item.contact === user);
    });
    var rows = mine.length ? mine.map(function (item) {
      var title = item.product || (item.event === "ny2026" ? "Новый год, 26 декабря" : item.event) || item.type;
      return "<tr><td>" + h(title) + "</td><td>" + h(item.status) + "</td><td>" + h(item.sum || "—") + "</td></tr>";
    }).join("") : "<tr><td colspan=\"3\">Пока пусто.</td></tr>";
    root.innerHTML =
      "<h1>Кабинет</h1><p>Вы вошли как " + h(user) + ".</p>" +
      "<h2>Мои записи</h2><div class=\"table-wrap\"><table><tr><th>Что</th><th>Статус</th><th>Сумма</th></tr>" + rows + "</table></div>" +
      "<h2>Подписка</h2><p>Подписки нет.</p>" +
      "<h2>Беззвучно</h2><p><a href=\"index.html#bezvuchno\">Ассистент</a>. На первом этапе бесплатно, если вы подписаны на нас в Instagram и Telegram.</p>" +
      "<p><button type=\"button\" class=\"btn btn-ghost\" id=\"logout\">Выйти</button></p>";
    document.getElementById("logout").addEventListener("click", function () {
      sessionStorage.removeItem("gromko-user");
      location.reload();
    });
  }

  function renderTeam() {
    var root = document.getElementById("lead-table");
    if (!root) return;
    var list = leads();
    if (!list.length) {
      root.innerHTML = "<p>Заявок нет.</p>";
      return;
    }
    root.innerHTML = "<table><tr><th>Когда</th><th>Тип</th><th>Кто</th><th>Суть</th><th>Статус</th><th>Кто взял</th><th>Ответ</th></tr>" +
      list.map(function (item, index) {
        var who = item.name || item.contact || "—";
        var eventName = item.event === "ny2026" ? "Новый год, 26 декабря" : item.event;
        var what = [item.product, eventName, item.who, item.task, item.org, item.people ? item.people + " чел." : ""].filter(Boolean).join(" · ");
        return "<tr data-i=\"" + index + "\"><td>" + h(new Date(item.created).toLocaleString("ru-RU")) +
          "</td><td>" + h(item.type) + "<br><span class=\"small\">" + h(item.source) + "</span></td><td>" + h(who) +
          "<br><span class=\"small\">" + h(item.phone || item.email || "") + "</span></td><td>" + h(what) +
          "</td><td><select data-status>" + (function () {
            var options = statuses.slice();
            if (item.status && options.indexOf(item.status) === -1) options.unshift(item.status);
            return options.map(function (status) {
              return "<option" + (status === item.status ? " selected" : "") + ">" + status + "</option>";
            }).join("");
          })() + "</select></td><td><input data-owner value=\"" + h(item.owner) + "\" placeholder=\"имя\"></td>" +
          "<td><input data-reply value=\"" + h(item.reply) + "\" placeholder=\"что ответили\"></td></tr>";
      }).join("") + "</table>";

    root.querySelectorAll("tr[data-i]").forEach(function (row) {
      function save() {
        var all = leads();
        var item = all[Number(row.getAttribute("data-i"))];
        item.status = row.querySelector("[data-status]").value;
        item.owner = row.querySelector("[data-owner]").value;
        item.reply = row.querySelector("[data-reply]").value;
        writeLeads(all);
      }
      row.querySelector("[data-status]").addEventListener("change", save);
      row.querySelector("[data-owner]").addEventListener("change", save);
      row.querySelector("[data-reply]").addEventListener("change", save);
    });
  }

  function bindClear() {
    var btn = document.getElementById("clear-leads");
    if (!btn) return;
    btn.addEventListener("click", function () {
      localStorage.removeItem("gromko-leads");
      renderTeam();
    });
  }

  function bindFolds() {
    document.querySelectorAll("[data-fold]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        if (!panel) return;
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        panel.classList.toggle("hidden", open);
      });
    });
  }

  function renderAssistant() {
    var root = document.createElement("div");
    root.className = "assist";
    root.innerHTML =
      '<button class="assist-open" type="button" aria-label="Беззвучно">Беззвучно</button>' +
      '<div class="assist-panel hidden" role="dialog" aria-label="Беззвучно">' +
      '<div class="assist-head"><b>Беззвучно</b><button class="icon-btn" type="button" data-close aria-label="Закрыть">×</button></div>' +
      '<div class="assist-log" id="assist-log"><div class="bubble">Можно не вслух. Напиши, как есть. Я прочитаю. На первом этапе это бесплатно, если вы подписаны на нас в Instagram и Telegram.</div></div>' +
      '<form class="assist-form" id="assist-form"><input name="text" placeholder="Написать, как есть" aria-label="Сообщение"><button class="btn" type="submit">Отправить</button></form></div>';
    document.body.appendChild(root);
    var panel = root.querySelector(".assist-panel");
    root.querySelector(".assist-open").addEventListener("click", function () {
      panel.classList.toggle("hidden");
    });
    root.querySelector("[data-close]").addEventListener("click", function () {
      panel.classList.add("hidden");
    });
    root.querySelector("#assist-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var input = e.currentTarget.querySelector("input");
      var text = input.value.trim();
      if (!text) return;
      var log = document.getElementById("assist-log");
      log.insertAdjacentHTML("beforeend", '<div class="bubble me">' + h(text) + "</div>");
      input.value = "";
      window.setTimeout(function () {
        log.insertAdjacentHTML("beforeend", '<div class="bubble">Я прочитаю.</div>');
        log.scrollTop = log.scrollHeight;
      }, 400);
      log.scrollTop = log.scrollHeight;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") panel.classList.add("hidden");
    });
    document.querySelectorAll("[data-open-assist]").forEach(function (btn) {
      btn.addEventListener("click", function () { panel.classList.remove("hidden"); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderChrome();
    renderAssistant();
    renderAfisha();
    applyHero();
    applySold();
    bindFolds();
    bindCalc();
    bindForms();
    bindConditional();
    fillSignup();
    fillPay();
    renderCabinet();
    renderTeam();
    bindClear();
  });
})();
