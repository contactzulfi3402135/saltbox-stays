// The innkeeper's page: this week's occupancy at a glance, and the
// whole book in a table. Confirming and cancelling write straight back
// to the same store the booking form reads, so a cancelled night is
// bookable again the moment the page reloads.

(function () {
  function render() {
    var bookings = INN.load().slice();
    var today = INN.todayISO();

    // this week: today and the next six days
    var strip = document.getElementById('weekstrip');
    var html = '';
    for (var i = 0; i < 7; i++) {
      var day = INN.addDays(today, i);
      var inHouse = bookings.filter(function (b) {
        return b.status !== 'cancelled' && b.checkin <= day && day < b.checkout;
      });
      html += '<div class="daycol"><h4>' + INN.prettyShort(day) + (i === 0 ? ' · today' : '') + '</h4>' +
        '<div class="roomline"><b>' + inHouse.length + ' of 6</b> rooms in</div>' +
        inHouse.map(function (b) {
          return '<div class="roomline">' + SALTBOX.roomById(b.roomId).name.replace('The ', '') + ' — ' + escapeHtml(b.guest.split(' ')[0]) + '</div>';
        }).join('') +
        '</div>';
    }
    strip.innerHTML = html;

    // the book, soonest first; stays already over sink to the bottom
    bookings.sort(function (a, b) {
      var aPast = a.checkout < today ? 1 : 0, bPast = b.checkout < today ? 1 : 0;
      if (aPast !== bPast) return aPast - bPast;
      return a.checkin < b.checkin ? -1 : 1;
    });

    var upcoming = bookings.filter(function (b) { return b.status !== 'cancelled' && b.checkout >= today; });
    document.getElementById('bookings-summary').textContent =
      bookings.length + ' bookings in the book · ' + upcoming.length + ' still to come · ' +
      upcoming.filter(function (b) { return b.status === 'pending'; }).length + ' waiting to be confirmed.';

    var tbody = document.querySelector('#bookings-table tbody');
    tbody.innerHTML = bookings.map(function (b) {
      var room = SALTBOX.roomById(b.roomId);
      var nights = INN.nightsOf(b.checkin, b.checkout).length;
      var past = b.checkout < today;
      var actions = '';
      if (b.status === 'pending') actions += '<button class="btn mini" data-act="confirm" data-ref="' + b.ref + '">Confirm</button> ';
      if (b.status !== 'cancelled') actions += '<button class="btn ghost mini" data-act="cancel" data-ref="' + b.ref + '">Cancel</button>';
      return '<tr' + (past ? ' style="opacity:.55"' : '') + '>' +
        '<td><b>' + escapeHtml(b.guest) + '</b><br><span class="small muted">' + b.ref + ' &middot; ' + escapeHtml(b.email) + '<br>' + escapeHtml(b.phone) +
        (b.arrival ? ' &middot; arrives ' + escapeHtml(b.arrival) : '') + '</span>' +
        (b.note ? '<br><span class="small">' + escapeHtml(b.note) + '</span>' : '') + '</td>' +
        '<td>' + room.name + '</td>' +
        '<td>' + INN.prettyShort(b.checkin) + ' &rarr; ' + INN.prettyShort(b.checkout) + '</td>' +
        '<td>' + nights + '</td>' +
        '<td>' + INN.money(b.total) + '</td>' +
        '<td><span class="status ' + b.status + '">' + b.status + '</span></td>' +
        '<td style="white-space:nowrap">' + actions + '</td></tr>';
    }).join('');

    Array.prototype.forEach.call(tbody.querySelectorAll('button[data-act]'), function (btn) {
      btn.addEventListener('click', function () {
        var ref = btn.getAttribute('data-ref');
        var act = btn.getAttribute('data-act');
        if (act === 'cancel' && !confirm('Cancel booking ' + ref + '? The nights go back on sale straight away.')) return;
        INN.setStatus(ref, act === 'confirm' ? 'confirmed' : 'cancelled');
        render();
      });
    });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  document.getElementById('reset-btn').addEventListener('click', function () {
    if (!confirm('Throw away all bookings and put the sample ones back?')) return;
    INN.reset();
    render();
  });

  render();
})();
