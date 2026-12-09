(function () {
  var eventDateNote = "26 декабря 2026, сбор в 16:30, до 18:00, московское время.";

  function priceForPeople(count, now) {
    var date = now || new Date();
    var endEarly = new Date(2026, 11, 10, 23, 59, 59);
    var endMid = new Date(2026, 11, 23, 23, 59, 59);
    var tier;
    var base;
    if (date <= endEarly) {
      tier = "до 10 декабря";
      base = 5000;
    } else if (date <= endMid) {
      tier = "до 23 декабря";
      base = 6500;
    } else {
      tier = "после 23 декабря";
      base = 8000;
    }
    var n = parseInt(count, 10);
    if (!n || n < 1) n = 0;
    var extraPeople = Math.max(0, n - 3);
    return {
      tier: tier,
      base: base,
      extra: extraPeople * 1500,
      total: n === 0 ? 0 : base + extraPeople * 1500,
      people: n,
      short: n > 0 && n < 3
    };
  }

  function rub(n) {
    return new Intl.NumberFormat("ru-RU").format(n) + "\u00A0₽";
  }

  window.Gromko = {
    phone: "+7 905 786 55 39",
    phoneHref: "tel:+79057865539",
    site: "https://gromko-project.com/",
    telegram: "https://t.me/gromko.project",
    instagram: "https://www.instagram.com/gromko.project/",
    seller: {
      name: "Шилова Анна Сергеевна",
      status: "самозанятый",
      inn: "773122371548",
      email: "shilova.anna.work@gmail.com"
    },
    refund: "Всю сумму можно вернуть за 2 дня до дня встречи.",
    event: {
      id: "ny2026",
      title: "ГРОМКО празднует Новый год",
      when: "26 декабря",
      time: "16:30–18:00",
      place: "Бистро «Фантазёры»",
      who: "Вся семья, 0+",
      volume: "Громко",
      dateNote: eventDateNote
    },
    priceForPeople: priceForPeople,
    rub: rub
  };
})();
