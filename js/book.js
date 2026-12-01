// The booking page. Dates first, then rooms (with live prices), then
// the guest's details. The summary on the right is rebuilt every time
// anything changes so the number a guest sees is always the number
// they'd actually pay.

(function () {
  var params = new URLSearchParams(location.search);
  var inEl = document.getElementById('bk-in');
  var outEl = document.getElementById('bk-out');
  var choicesEl = document.getElementById('room-choices');
  var summaryEl = document.getElementById('stay-summary');
  var dateErr = document.getElementById('date-err');
  var selected = params.get('room') || null;

  var today = INN.todayISO();
  inEl.min = today; outEl.min = today;
  inEl.value = params.get('in') || INN.addDays(today, 7);
  outEl.value = params.get('out') || INN.addDays(inEl.value, 2);
  if (outEl.value <= inEl.value) outEl.value = INN.addDays(inEl.value, 2);

  function dates() { return { ci: inEl.value, co: outEl.value }; }
  function datesOk() {
    var d = dates();
    return d.ci && d.co && d.co > d.ci && d.ci >= today;
  }

  function renderChoices() {
    var d = dates();
    if (!datesOk()) {
      dateErr.textContent = (d.ci && d.ci < today)
        ? 'That arrival date has already gone by.'
        : 'The leaving day has to be after the arriving day.';
      choicesEl.innerHTML = '<p class="muted">Once the dates make sense, the rooms and their prices will show up here.</p>';
      selected = null;
      renderSummary();
      if (window.SALTBOX_DIARY) window.SALTBOX_DIARY.render();
      return;
    }
    dateErr.textContent = '';
    var anyFree = false;
    var html = SALTBOX.ROOMS.map(function (r) {
      var free = INN.roomFree(r.id, d.ci, d.co);
      if (free) anyFree = true;
      var q = INN.quote(r.id, d.ci, d.co);
      var cls = 'pickroom' + (free ? '' : ' unavailable') + (selected === r.id && free ? ' chosen' : '');
      return '<div class="' + cls + '" data-room="' + r.id + '">' +
        '<img src="' + r.photo + '" alt="">' +
        '<div><h4>' + r.name + '</h4>' +
        '<p class="small" style="margin:0">' + r.bed + ' &middot; sleeps ' + r.sleeps + '</p>' +
        (free ? '' : '<p class="taken small" style="margin:.2rem 0 0">Taken for those nights</p>') +
        '</div>' +
        (free ? '<div class="stay"><b>' + INN.money(q.total) + '</b><br><span class="small muted">all in, ' + q.nights.length + ' night' + (q.nights.length > 1 ? 's' : '') + '</span></div>' : '') +
        '</div>';
    }).join('');
    if (!anyFree) {
      html += '<div class="note-box"><p><b>Full up for those dates.</b> It happens in October and on summer weekends. Try a day either side, or call (207) 555-0119 — the book by the phone sometimes knows more than the website.</p></div>';
    }
    choicesEl.innerHTML = html;
    if (selected && !INN.roomFree(selected, d.ci, d.co)) selected = null;
    Array.prototype.forEach.call(choicesEl.querySelectorAll('.pickroom'), function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-room');
        if (!INN.roomFree(id, d.ci, d.co)) return;
        selected = id;
        renderChoices();
      });
    });
    renderSummary();
    if (window.SALTBOX_DIARY) window.SALTBOX_DIARY.render();
  }

  function renderSummary() {
    var d = dates();
    if (!selected || !datesOk()) {
      summaryEl.innerHTML = '<p class="muted">Pick dates and a room and the arithmetic will show up here.</p>';
      return;
    }
    var q = INN.quote(selected, d.ci, d.co);
    var rows = q.nights.map(function (n) {
      return '<tr><td>' + INN.prettyShort(n.date) + (n.weekend ? ' (weekend)' : '') + '</td>' +
        '<td class="r">' + INN.money(n.rate) + '</td></tr>';
    }).join('');
    summaryEl.innerHTML =
      '<p style="margin-top:0"><b>' + q.room.name + '</b><br>' +
      '<span class="small muted">' + INN.pretty(d.ci) + ' &rarr;<br>' + INN.pretty(d.co) + '</span></p>' +
      '<table>' + rows +
      '<tr><td>Subtotal</td><td class="r">' + INN.money(q.subtotal) + '</td></tr>' +
      '<tr><td>Maine lodging tax (9%)</td><td class="r">' + INN.money(q.tax) + '</td></tr>' +
      '<tr class="total"><td>Total</td><td class="r">' + INN.money(q.total) + '</td></tr></table>' +
      '<p class="small muted" style="margin-bottom:0">That&rsquo;s the whole price. Breakfast and parking are in it. There is nothing else added at the door, because there&rsquo;s nothing else.</p>';
  }

  inEl.addEventListener('change', function () {
    if (outEl.value <= inEl.value) outEl.value = INN.addDays(inEl.value, 2);
    renderChoices();
  });
  outEl.addEventListener('change', renderChoices);

  document.getElementById('guest-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('form-err');
    var d = dates();
    var name = document.getElementById('g-name').value.trim();
    var email = document.getElementById('g-email').value.trim();
    var phone = document.getElementById('g-phone').value.trim();

    if (!datesOk()) { err.textContent = 'The dates need fixing first (step 1).'; return; }
    if (!selected) { err.textContent = 'Pick a room first (step 2) — the ones that aren\'t greyed out are free.'; return; }
    if (name.length < 2) { err.textContent = 'We need a name for the booking — it goes in the book by the phone.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'That email doesn\'t look right, and it\'s how we confirm.'; return; }
    if (phone.replace(/\D/g, '').length < 7) { err.textContent = 'A phone number, in case the email goes astray.'; return; }

    var booking = INN.addBooking({
      roomId: selected, checkin: d.ci, checkout: d.co,
      guest: name, email: email, phone: phone,
      arrival: document.getElementById('g-arrival').value,
      note: document.getElementById('g-note').value.trim()
    });
    if (!booking) {
      err.textContent = 'Somebody just took those nights — sorry. Pick another room or shift the dates a day.';
      renderChoices();
      return;
    }
    showConfirmation(booking);
  });

  function showConfirmation(b) {
    var room = SALTBOX.roomById(b.roomId);
    var nights = INN.nightsOf(b.checkin, b.checkout).length;
    document.getElementById('booking-area').style.display = 'none';
    var c = document.getElementById('confirmation');
    c.style.display = 'block';
    c.innerHTML =
      '<h2 style="margin-top:1rem">Thank you, ' + escapeHtml(b.guest.split(' ')[0]) + ' — that&rsquo;s in the book.</h2>' +
      '<p>Your booking reference:</p>' +
      '<div class="confirmref">' + b.ref + '</div>' +
      '<p style="max-width:44rem"><b>' + room.name + '</b>, arriving <b>' + INN.pretty(b.checkin) + '</b>, ' +
      'leaving <b>' + INN.pretty(b.checkout) + '</b> — ' + nights + ' night' + (nights > 1 ? 's' : '') + ', ' +
      INN.money(b.total) + ' all in, payable at the house.</p>' +
      '<div class="note-box" style="max-width:44rem"><p><b>What happens next:</b> we read every booking ourselves and email you back at ' +
      escapeHtml(b.email) + ' to confirm, usually within a few hours (a bit slower on Sundays). Until that email lands, this is a request, not a done deal — if your dates are tight, call us at (207) 555-0119 and quote ' + b.ref + '.</p>' +
      '<p>Arriving after 9 PM? Say so in a reply to our email and we&rsquo;ll leave the porch light on and your key in the red box by the door.</p></div>' +
      '<p><a href="index.html">&larr; Back to the home page</a> &nbsp;·&nbsp; <a href="book.html">Book another room</a></p>';
    window.scrollTo(0, 0);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  // the house diary (js/diary.js) reads the picked room through here,
  // so its crossed-out nights are always for the room you're looking at
  window.SALTBOX_BOOKING = { getRoom: function () { return selected; } };

  renderChoices();
})();
