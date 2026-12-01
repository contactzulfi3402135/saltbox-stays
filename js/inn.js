// Availability and money. Everything on the site that answers "is it
// free?" or "what does it cost?" goes through here, so the rooms page,
// the booking form, the chat and the innkeeper view can never disagree.

var INN = (function () {
  var DATA = (typeof SALTBOX !== 'undefined') ? SALTBOX : require('./data.js');
  var KEY = 'saltbox_bookings_v1';

  /* ----- dates -----
     Dates travel around as ISO strings ('2026-12-12'). We always build
     Date objects from the parts, never from the string — new Date(str)
     parses as UTC and the day jumps backwards for anyone west of
     Greenwich, which cost us a very confusing evening once. */

  function parseISO(s) {
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function toISO(d) {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function addDays(iso, n) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return toISO(d);
  }
  function todayISO() { return toISO(new Date()); }

  // The nights a stay actually occupies: check-in night through the
  // night before check-out. The check-out morning is not a night —
  // a guest leaving Friday doesn't block Friday night.
  function nightsOf(checkin, checkout) {
    var out = [];
    var d = checkin;
    while (d < checkout) { out.push(d); d = addDays(d, 1); }
    return out;
  }

  function isWeekendNight(iso) {
    var day = parseISO(iso).getDay();
    return day === 5 || day === 6; // Friday, Saturday
  }

  var DAYNAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                'August', 'September', 'October', 'November', 'December'];
  function pretty(iso) {
    var d = parseISO(iso);
    return DAYNAMES[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  }
  function prettyShort(iso) {
    var d = parseISO(iso);
    return MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  }

  /* ----- money ----- */

  function round2(n) { return Math.round(n * 100) / 100; }
  function money(n) {
    return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function quote(roomId, checkin, checkout) {
    var room = DATA.roomById(roomId);
    if (!room || !checkin || !checkout || checkout <= checkin) return null;
    var nights = nightsOf(checkin, checkout).map(function (iso) {
      var wk = isWeekendNight(iso);
      return { date: iso, weekend: wk, rate: wk ? room.weekend : room.weekday };
    });
    var subtotal = nights.reduce(function (s, n) { return s + n.rate; }, 0);
    var tax = round2(subtotal * DATA.TAX);
    return { room: room, nights: nights, subtotal: subtotal, tax: tax, total: round2(subtotal + tax) };
  }

  /* ----- the booking book ----- */

  var memory = null; // node/test fallback when there's no localStorage

  function storage() {
    try { return (typeof localStorage !== 'undefined') ? localStorage : null; }
    catch (e) { return null; }
  }

  function seed() {
    var t = todayISO();
    return DATA.SEEDS.map(function (s, i) {
      var ci = addDays(t, s.inOff), co = addDays(t, s.outOff);
      var q = quote(s.room, ci, co);
      return {
        ref: 'SB-SEED' + (i + 1), roomId: s.room, checkin: ci, checkout: co,
        guest: s.guest, email: s.email, phone: s.phone, arrival: s.arrival,
        note: s.note, status: s.status,
        subtotal: q.subtotal, tax: q.tax, total: q.total,
        created: ci
      };
    });
  }

  function load() {
    var st = storage();
    if (!st) { if (!memory) memory = seed(); return memory; }
    var raw = st.getItem(KEY);
    if (!raw) {
      var s = seed();
      st.setItem(KEY, JSON.stringify(s));
      return s;
    }
    try { return JSON.parse(raw); } catch (e) { return seed(); }
  }

  function save(bookings) {
    var st = storage();
    if (!st) { memory = bookings; return; }
    st.setItem(KEY, JSON.stringify(bookings));
  }

  function reset() {
    var st = storage();
    if (st) st.removeItem(KEY);
    memory = null;
    return load();
  }

  /* ----- availability -----
     A room is taken for a stay if any active booking shares even one
     night with it. Comparing ranges directly: bookings overlap when
     each one starts before the other ends. Because check-out day is
     not a night, back-to-back stays (one ends the morning the next
     begins) never overlap. Cancelled bookings block nothing. */

  function overlaps(aIn, aOut, bIn, bOut) { return aIn < bOut && bIn < aOut; }

  function roomFree(roomId, checkin, checkout, ignoreRef) {
    if (!checkin || !checkout || checkout <= checkin) return false;
    return load().every(function (b) {
      if (b.roomId !== roomId || b.status === 'cancelled') return true;
      if (ignoreRef && b.ref === ignoreRef) return true;
      return !overlaps(checkin, checkout, b.checkin, b.checkout);
    });
  }

  function freeRooms(checkin, checkout) {
    return DATA.ROOMS
      .filter(function (r) { return roomFree(r.id, checkin, checkout); })
      .map(function (r) { return { room: r, quote: quote(r.id, checkin, checkout) }; });
  }

  function makeRef(bookings) {
    var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', ref;
    do {
      ref = 'SB-';
      for (var i = 0; i < 4; i++) ref += chars[Math.floor(Math.random() * chars.length)];
    } while (bookings.some(function (b) { return b.ref === ref; }));
    return ref;
  }

  function addBooking(data) {
    var q = quote(data.roomId, data.checkin, data.checkout);
    if (!q) return null;
    if (!roomFree(data.roomId, data.checkin, data.checkout)) return null;
    var bookings = load();
    var b = {
      ref: makeRef(bookings), roomId: data.roomId,
      checkin: data.checkin, checkout: data.checkout,
      guest: data.guest, email: data.email, phone: data.phone,
      arrival: data.arrival || '', note: data.note || '',
      status: 'pending',
      subtotal: q.subtotal, tax: q.tax, total: q.total,
      created: todayISO()
    };
    bookings.push(b);
    save(bookings);
    return b;
  }

  function setStatus(ref, status) {
    var bookings = load();
    for (var i = 0; i < bookings.length; i++) {
      if (bookings[i].ref === ref) { bookings[i].status = status; save(bookings); return bookings[i]; }
    }
    return null;
  }

  function byRef(ref) {
    var all = load();
    for (var i = 0; i < all.length; i++) if (all[i].ref === ref) return all[i];
    return null;
  }

  return {
    parseISO: parseISO, toISO: toISO, addDays: addDays, todayISO: todayISO,
    nightsOf: nightsOf, isWeekendNight: isWeekendNight,
    pretty: pretty, prettyShort: prettyShort,
    money: money, quote: quote,
    load: load, reset: reset, roomFree: roomFree, freeRooms: freeRooms,
    addBooking: addBooking, setStatus: setStatus, byRef: byRef
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = INN;
