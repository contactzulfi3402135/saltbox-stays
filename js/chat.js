// The front-desk chat. It answers from a fixed set of facts about the
// inn — the same facts as the rest of the site — and for dates it asks
// the booking engine rather than guessing. If it can't work out what
// dates somebody means, it says so and points at the booking form.

(function () {
  var mount = document.getElementById('chatmount');
  if (!mount) return;

  mount.innerHTML =
    '<button class="chatbtn" id="chat-open">Ask us a question</button>' +
    '<div class="chatpanel" id="chat-panel" role="dialog" aria-label="Front desk chat">' +
      '<div class="chathead"><b>The front desk</b>' +
      '<p>Most hours this is one of us. Late at night the computer answers the simple questions.</p></div>' +
      '<div class="chatlog" id="chat-log"></div>' +
      '<div class="chatchips" id="chat-chips">' +
        '<button data-q="What time is breakfast?">Breakfast?</button>' +
        '<button data-q="Can I bring my dog?">Dogs?</button>' +
        '<button data-q="What time is check-in?">Check-in?</button>' +
        '<button data-q="Is anything free Dec 12 to Dec 14?">Try dates: Dec 12 to Dec 14</button>' +
      '</div>' +
      '<form class="chatform" id="chat-form">' +
        '<input id="chat-input" type="text" placeholder="Ask about dates, dogs, breakfast…" autocomplete="off">' +
        '<button type="submit">Send</button>' +
      '</form>' +
    '</div>';

  var panel = document.getElementById('chat-panel');
  var log = document.getElementById('chat-log');
  var input = document.getElementById('chat-input');
  var greeted = false;

  document.getElementById('chat-open').addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open') && !greeted) {
      greeted = true;
      addBot('Hello — this is the front desk at the Saltbox Inn. Ask me about dates ("are you free Dec 12 to Dec 14?"), breakfast, dogs, parking, that sort of thing. For anything complicated, calling is quicker: (207) 555-0119.');
    }
    if (panel.classList.contains('open')) input.focus();
  });

  document.getElementById('chat-chips').addEventListener('click', function (e) {
    if (e.target.tagName === 'BUTTON') ask(e.target.getAttribute('data-q'));
  });

  document.getElementById('chat-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    ask(text);
  });

  function addMsg(cls, text) {
    var div = document.createElement('div');
    div.className = 'msg ' + cls;
    div.innerHTML = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }
  function addBot(text) { addMsg('bot', text); }

  function ask(text) {
    addMsg('me', escapeHtml(text));
    var reply = answer(text);
    // a small pause reads better than an instant reply
    var typing = addMsg('bot', '…');
    setTimeout(function () {
      typing.innerHTML = reply;
      log.scrollTop = log.scrollHeight;
    }, 450);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ----- working out dates -----
     People write dates every which way. We handle the common ones:
     "Dec 12 to Dec 14", "December 12 - 15", "12/12 to 12/14".
     Anything else and we admit defeat rather than book the wrong week. */

  var MONTHNAMES = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

  function makeISO(y, m, d) {
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    var dt = new Date(y, m - 1, d);
    if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return null; // e.g. Feb 30
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return y + '-' + pad(m) + '-' + pad(d);
  }

  function parseDates(text) {
    var t = ' ' + text.toLowerCase().replace(/,/g, ' ') + ' ';
    var found = [];
    var m;
    var reMonth = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?\b/g;
    while ((m = reMonth.exec(t))) found.push({ at: m.index, month: MONTHNAMES[m[1]], day: +m[2] });
    var reNum = /\b(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?\b/g;
    while ((m = reNum.exec(t))) found.push({ at: m.index, month: +m[1], day: +m[2] });
    found.sort(function (a, b) { return a.at - b.at; });

    // "Dec 12-14" — second date is just a day in the same month
    if (found.length === 1) {
      var after = t.slice(found[0].at);
      var bare = after.match(/(?:to|until|-|–|through)\s*(\d{1,2})(?:st|nd|rd|th)?\b/);
      if (bare && +bare[1] !== found[0].day) {
        found.push({ at: found[0].at + 1, month: found[0].month, day: +bare[1] });
      }
    }
    if (found.length < 2) return null;

    var now = new Date();
    var year = now.getFullYear();
    var ci = makeISO(year, found[0].month, found[0].day);
    if (!ci) return null;
    if (ci < INN.addDays(INN.todayISO(), -1)) { // that date's gone by this year — they mean next year
      ci = makeISO(year + 1, found[0].month, found[0].day);
    }
    var coYear = +ci.slice(0, 4);
    var co = makeISO(coYear, found[1].month, found[1].day);
    if (!co) return null;
    if (co <= ci && found[1].month < found[0].month) co = makeISO(coYear + 1, found[1].month, found[1].day);
    if (!co || co <= ci) return null;
    return { ci: ci, co: co };
  }

  function looksLikeDates(text) {
    return /\d/.test(text) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i.test(text);
  }

  function availabilityReply(range) {
    if (range.co <= INN.todayISO()) {
      return 'Those dates have already gone by — time travel is beyond us. Try dates coming up and I\'ll check again.';
    }
    var free = INN.freeRooms(range.ci, range.co);
    var nights = INN.nightsOf(range.ci, range.co).length;
    var when = INN.prettyShort(range.ci) + ' to ' + INN.prettyShort(range.co) + ' (' + nights + ' night' + (nights > 1 ? 's' : '') + ')';
    if (!free.length) {
      return 'I\'ve checked the book: we\'re full for ' + when + '. Every room, sorry. A day either side sometimes opens up — or call (207) 555-0119, because cancellations land on the phone book first.';
    }
    var lines = free.map(function (f) {
      return '• ' + f.room.name.replace(/&rsquo;/g, '’') + ' — ' + INN.money(f.quote.total) + ' all in';
    });
    return 'For ' + when + ', the book says these are free:\n' + lines.join('\n') +
      '\nBreakfast and parking included, tax already in those numbers. ' +
      '<a href="book.html?in=' + range.ci + '&out=' + range.co + '">Book one here</a>, or ask me about a specific room.';
  }

  /* ----- the answers ----- */

  function answer(raw) {
    var text = raw.toLowerCase();

    // dates first — if they've given us a range, that's the question
    var range = parseDates(raw);
    if (range) return availabilityReply(range);
    if (looksLikeDates(raw) && /(free|available|book|stay|room|night|vacanc)/.test(text)) {
      return 'I couldn\'t make sense of those dates, and I don\'t want to guess with somebody\'s holiday. ' +
        'The <a href="book.html">booking form</a> has a calendar that can\'t be misunderstood — or write the dates like "Dec 12 to Dec 14" and I\'ll check them here.';
    }

    if (/(dog|pet|beagle|puppy)/.test(text)) {
      return 'One dog is welcome in the Kitchen Garden Room — it has its own door to the garden. It\'s $25 for the whole stay, and we\'ll cover the furniture. Other rooms are dog-free, and cats, I\'m afraid, are a no: Martha is allergic, which settles most questions in this house. The Garden Room is on the <a href="room.html?id=garden">rooms page</a>.';
    }
    if (/(breakfast|coffee|eat|food|hungry)/.test(text)) {
      return 'Coffee is out at 6:30 — help yourself. Breakfast is at 8 at the big table: eggs, whatever Martha is baking, fruit, proper toast. It\'s included in the rate. Leaving early for a boat or the ferry? Tell us the night before and we\'ll pack you something for the road.';
    }
    if (/(check[- ]?in|arrive|arrival)/.test(text)) {
      return 'Check-in is from 3 PM, and we\'re around until about 9. Arriving later than that isn\'t a problem if we know — we\'ll leave the porch light on and your key in the red box by the front door. Just tell us when you book.';
    }
    if (/(check[- ]?out|leave|leaving|departure)/.test(text)) {
      return 'Check-out is by 11 AM. If your boat or your drive allows a slower morning, ask at breakfast — if nobody\'s coming into the room that day, we\'re usually easy about noon.';
    }
    if (/(park|car|drive|driving)/.test(text)) {
      return 'Parking is behind the house — come up Bay View Street, the drive is on the left just past the porch, gravel. It\'s free, one car per room. In winter, park nose-in; the plow comes early and has no feelings.';
    }
    if (/(harbor|walk|far|distance|town|shop|restaurant)/.test(text)) {
      return 'The harbor is a ten-minute walk downhill — Bay View Street to the bottom, turn left, that\'s it. The public landing, the schooner trips and most of the restaurants are right there. Coming back is uphill, which people feel in their calves by day two.';
    }
    if (/(wifi|wi-fi|internet|work|zoom)/.test(text)) {
      return 'There\'s Wi-Fi throughout the house and it\'s fine for email and calls. Honest answer: the Widow\'s Walk, up top, loses it some days — we\'re working on it. If you have a call that matters, the parlor downstairs has the strongest signal and a door that closes.';
    }
    if (/(kid|child|children|family|baby|crib|toddler)/.test(text)) {
      return 'Kids are welcome. The Twins\' Room sleeps three with the trundle and has the tub, which parents tell us is the important part. We can put a crib in the Captain\'s Room or the Harbor Room — say so in the booking notes. Breakfast: kids eat what we eat, just less of it, and the pancakes can be made smaller.';
    }
    if (/(cancel|refund|policy|change my|reschedule)/.test(text)) {
      return 'Cancellation is free until 7 days before you arrive — email or call, no forms. Inside 7 days, the first night is charged, unless we manage to rebook the room, in which case we refund it and don\'t make a thing of it. To change an existing booking, call (207) 555-0119 with your reference (it starts SB-).';
    }
    if (/(price|cost|rate|how much|expensive|cheap)/.test(text)) {
      return 'Rooms run $130 to $185 a night Sunday to Thursday, and $155 to $215 on Fridays and Saturdays, depending on the room. Breakfast and parking are included; Maine\'s 9% lodging tax is added and shown before you pay. Give me dates — "Dec 12 to Dec 14" — and I\'ll tell you exactly what\'s free and what it costs.';
    }
    if (/(book|reserve|reservation)/.test(text)) {
      return 'Easiest is the <a href="book.html">booking form</a>: pick dates, pick a room, and the total (tax included) is shown before you commit. We read every booking ourselves and email back to confirm. Or call (207) 555-0119 between 8 AM and 9 PM.';
    }
    if (/(phone|call|email|contact|human|person)/.test(text)) {
      return 'Call us at (207) 555-0119 between 8 AM and 9 PM, or email stay@thesaltboxinn.com. A person answers both — usually Martha, sometimes Tom, who will pass you to Martha for anything complicated.';
    }
    if (/(hi|hello|hey|morning|afternoon)\b/.test(text)) {
      return 'Hello. Ask me about dates, a room, breakfast, dogs, parking — or type your dates like "Dec 12 to Dec 14" and I\'ll check the book.';
    }
    if (/(thank|thanks|great)/.test(text)) {
      return 'You\'re welcome. If you do come, the porch is the best seat in the evening. Anything else?';
    }
    return 'That one\'s beyond my list, and I\'d rather say so than make something up. I can answer about dates and availability, breakfast, dogs, parking, check-in times, and cancellations. For the rest: (207) 555-0119, 8 AM to 9 PM, or stay@thesaltboxinn.com.';
  }

  // exposed for the test harness
  window.SALTBOX_CHAT = { parseDates: parseDates, answer: answer };
})();
