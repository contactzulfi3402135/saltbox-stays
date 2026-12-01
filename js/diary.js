// The House Diary — the booking page's calendar, drawn as the inn's
// own diary instead of a date widget. It reads and writes the same
// two date inputs the plain form has always used, so the diary and
// the form can never disagree; if this file fails to load, the form
// is simply the form again.
//
// How it reads:
// - a taken night (for the room picked in step 2) is crossed through
//   in pencil red, the way Martha crosses them in the book;
// - the nights of your stay are joined by a ruled line, first and
//   last nights filled;
// - the morning you leave is ringed, not filled — it isn't a night,
//   which is the same rule the availability engine runs on.

(function () {
  var host = document.getElementById('diary');
  if (!host) return;
  var inEl = document.getElementById('bk-in');
  var outEl = document.getElementById('bk-out');

  var X = '<svg class="x" viewBox="0 0 40 32" preserveAspectRatio="none" aria-hidden="true">' +
    '<line x1="3" y1="4" x2="37" y2="28" stroke="#b3402e" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>' +
    '<line x1="4" y1="27" x2="36" y2="5" stroke="#b3402e" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/></svg>';
  var DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                'August', 'September', 'October', 'November', 'December'];

  var anchor = null; // the arrival night, while a pair is being picked

  function monthStart(iso) { return iso.slice(0, 8) + '01'; }
  function addMonths(iso, n) {
    var d = INN.parseISO(iso);
    d.setDate(1); d.setMonth(d.getMonth() + n);
    return INN.toISO(d);
  }

  function takenSet(roomId) {
    var set = {};
    if (!roomId) return set;
    INN.load().forEach(function (b) {
      if (b.roomId !== roomId || b.status === 'cancelled') return;
      INN.nightsOf(b.checkin, b.checkout).forEach(function (n) { set[n] = true; });
    });
    return set;
  }

  function currentRoom() {
    return (window.SALTBOX_BOOKING && window.SALTBOX_BOOKING.getRoom)
      ? window.SALTBOX_BOOKING.getRoom() : null;
  }

  function setDates(ci, co) {
    inEl.value = ci;
    outEl.value = co;
    inEl.dispatchEvent(new Event('change', { bubbles: true }));
    outEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function pick(iso) {
    if (anchor === null || iso <= anchor) {
      anchor = iso;
      setDates(iso, INN.addDays(iso, 1));
    } else {
      setDates(anchor, iso);
      anchor = null;
    }
  }

  function render(animateLine) {
    var ci = inEl.value, co = outEl.value;
    var lastNight = (ci && co && co > ci) ? INN.addDays(co, -1) : null;
    var roomId = currentRoom();
    var taken = takenSet(roomId);
    var today = INN.todayISO();
    var first = monthStart(today);

    var html = '<div class="diary-head"><h3>The house diary</h3>' +
      '<span class="small muted">' + (roomId
        ? 'Crossed nights are taken in ' + SALTBOX.roomById(roomId).name + '.'
        : 'Pick a room in step 2 and its taken nights cross out here.') + '</span></div>' +
      '<div class="diary-months">';

    for (var m = 0; m < 2; m++) {
      var d0 = INN.parseISO(addMonths(first, m));
      var year = d0.getFullYear(), mon = d0.getMonth();
      var daysInMonth = new Date(year, mon + 1, 0).getDate();
      html += '<div class="dmonth"><h4>' + MONTHS[mon] + ' ' + year + '</h4><div class="dgrid">';
      html += DOW.map(function (d) { return '<span class="dow">' + d + '</span>'; }).join('');
      for (var i = 0; i < d0.getDay(); i++) html += '<span class="dcell other"></span>';
      for (var day = 1; day <= daysInMonth; day++) {
        var iso = INN.toISO(new Date(year, mon, day));
        var cls = 'dcell';
        var isTaken = !!taken[iso];
        if (iso < today) cls += ' past';
        else if (isTaken) cls += ' taken';
        else cls += ' free';
        if (iso === today) cls += ' today';
        if (lastNight && iso > ci && iso < lastNight) cls += ' inrange';
        if (iso === ci || (lastNight && iso === lastNight && lastNight !== ci)) cls += ' endpoint';
        if (co && iso === co && co > ci) cls += ' leaving';
        if (iso >= today && !isTaken) {
          html += '<button type="button" class="' + cls + '" data-date="' + iso + '" aria-label="' + INN.pretty(iso) + '"><span class="num">' + day + '</span></button>';
        } else {
          html += '<span class="' + cls + '"><span class="num">' + day + '</span>' + (isTaken ? X : '') + '</span>';
        }
      }
      html += '</div></div>';
    }

    html += '</div>' +
      '<div class="diary-legend">' +
      '<span class="swatch"><svg width="18" height="14" viewBox="0 0 40 32" aria-hidden="true"><line x1="3" y1="4" x2="37" y2="28" stroke="#b3402e" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/><line x1="4" y1="27" x2="36" y2="5" stroke="#b3402e" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/></svg> taken</span>' +
      '<span class="swatch"><span style="display:inline-block;width:13px;height:13px;background:var(--ink)"></span> the nights you&rsquo;re here</span>' +
      '<span class="swatch"><span style="display:inline-block;width:13px;height:13px;border:1.5px solid var(--ink);border-radius:50%"></span> the morning you leave — not a night</span>' +
      '<span>Click two days, or type the dates above. Same diary.</span>' +
      '</div>';
    host.innerHTML = html;

    host.querySelectorAll('button.dcell').forEach(function (btn) {
      btn.addEventListener('click', function () { pick(btn.getAttribute('data-date')); });
    });

    // the line draws: range cells land already ruled, get wound back,
    // then the class comes off and the css transition draws them in
    if (animateLine && document.documentElement.classList.contains('motion-ok')) {
      var cells = host.querySelectorAll('.dcell.inrange, .dcell.endpoint');
      cells.forEach(function (c) { c.classList.add('line-from'); });
      if (cells.length) {
        void host.offsetWidth;
        requestAnimationFrame(function () {
          cells.forEach(function (c) { c.classList.remove('line-from'); });
        });
      }
    }
  }

  inEl.addEventListener('change', function () { render(true); });
  outEl.addEventListener('change', function () { render(true); });

  window.SALTBOX_DIARY = { render: function () { render(false); } };
  render(false);
})();
