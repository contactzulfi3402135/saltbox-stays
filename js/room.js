// One room's page, built from the id in the address (?id=garden).

(function () {
  var id = new URLSearchParams(location.search).get('id') || 'harbor';
  var room = SALTBOX.roomById(id);
  var host = document.getElementById('room-body');

  if (!room) {
    host.innerHTML = '<h1>That room doesn&rsquo;t exist</h1>' +
      '<p>Or it did and we&rsquo;ve lost it. Try <a href="rooms.html">the rooms page</a>.</p>';
    return;
  }

  document.title = room.name.replace(/&rsquo;/g, '’') + ' — The Saltbox Inn, Camden Maine';

  var html = '<h1>' + room.name + '</h1><div class="redrule"></div>';
  html += '<div class="roomrow" style="margin-top:0"><div class="pic">' +
    '<img src="' + room.photo + '" alt="' + room.photoAlt + '"></div>' +
    '<div class="txt"><div class="facts"><dl>' +
    '<dt>Sleeps</dt><dd>' + room.sleeps + '</dd>' +
    '<dt>Bed</dt><dd>' + room.bed + '</dd>' +
    '<dt>Bathroom</dt><dd>' + room.bath + '</dd>' +
    '<dt>Where</dt><dd>' + room.floor + '</dd>' +
    '<dt>Rate</dt><dd>$' + room.weekday + ' a night Sunday–Thursday<br>$' + room.weekend + ' a night Friday &amp; Saturday</dd>' +
    '</dl></div>' +
    '<p style="margin-top:1rem"><a class="btn red" href="book.html?room=' + room.id + '">Book ' + room.name + '</a></p>' +
    '<p class="small muted">Breakfast and parking included. 9% Maine lodging tax added at booking, shown before you pay.</p>' +
    '</div></div>';

  room.long.forEach(function (para) { html += '<p style="max-width:44rem">' + para + '</p>'; });

  html += '<div class="note-box" style="max-width:44rem"><p><b>The honest part:</b> ' + room.quirks + '</p></div>';

  if (room.extraPhoto) {
    html += '<figure style="margin:1.6rem 0;max-width:44rem"><img src="' + room.extraPhoto + '" alt="' + room.extraAlt + '">' +
      '<figcaption class="small muted" style="padding-top:6px">' + room.extraAlt + '.</figcaption></figure>';
  }

  // little availability checker for just this room
  var today = INN.todayISO();
  html += '<h2>Is it free for your dates?</h2>' +
    '<form class="checkbar" id="roomcheck" style="margin-top:1rem">' +
    '<div class="field"><label for="rc-in">Arrive</label><input type="date" id="rc-in" min="' + today + '" required></div>' +
    '<div class="field"><label for="rc-out">Leave</label><input type="date" id="rc-out" min="' + today + '" required></div>' +
    '<button class="btn" type="submit">Check</button>' +
    '<span id="rc-result" aria-live="polite"></span></form>';

  host.innerHTML = html;

  document.getElementById('roomcheck').addEventListener('submit', function (e) {
    e.preventDefault();
    var ci = document.getElementById('rc-in').value;
    var co = document.getElementById('rc-out').value;
    var out = document.getElementById('rc-result');
    if (!ci || !co || co <= ci) { out.innerHTML = '<span class="taken">Pick a leaving day after the arriving day.</span>'; return; }
    if (INN.roomFree(room.id, ci, co)) {
      var q = INN.quote(room.id, ci, co);
      out.innerHTML = '<span class="free">Free those nights.</span> ' + q.nights.length +
        ' night' + (q.nights.length > 1 ? 's' : '') + ', ' + INN.money(q.total) + ' all in. ' +
        '<a href="book.html?room=' + room.id + '&in=' + ci + '&out=' + co + '">Book it &rarr;</a>';
    } else {
      out.innerHTML = '<span class="taken">Taken for some or all of those nights.</span> ' +
        'Try <a href="book.html?in=' + ci + '&out=' + co + '">another room for the same dates</a>, or call us — things move.';
    }
  });
})();
