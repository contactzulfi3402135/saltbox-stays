// Shared header/footer. Every page used to have its own copy of the
// header pasted in, and the phone number drifted on two of them.
// Never again — it lives here now.

(function () {
  var head = document.getElementById('sitehead');
  if (head) {
    head.innerHTML =
      '<div class="topbar"><div class="wrap">' +
      '<span>12 Bay View Street, Camden, Maine</span>' +
      '<span>Questions? <a href="tel:+12075550119">(207) 555-0119</a></span>' +
      '</div></div>' +
      '<header class="sitehead"><div class="wrap">' +
      '<a class="wordmark" href="index.html">The Saltbox Inn<span>.</span>' +
      '<small>Camden, Maine &middot; Est. 1790, inn since 1998</small></a>' +
      '<nav class="main">' +
      '<a href="rooms.html">Rooms</a>' +
      '<a href="about.html">The house &amp; getting here</a>' +
      '<a href="book.html" class="booklink">Book a room</a>' +
      '</nav></div></header>';
  }

  var foot = document.getElementById('sitefoot');
  if (foot) {
    foot.innerHTML =
      '<footer class="sitefoot"><div class="wrap">' +
      '<div class="col"><h3>The Saltbox Inn</h3>' +
      '<p>12 Bay View Street<br>Camden, ME 04843<br>' +
      '<a href="tel:+12075550119">(207) 555-0119</a><br>' +
      '<a href="mailto:stay@thesaltboxinn.com">stay@thesaltboxinn.com</a></p></div>' +
      '<div class="col"><h3>The short version</h3>' +
      '<p>Check-in from 3 PM. Breakfast at 8, coffee from 6:30. ' +
      'One dog, in the Garden Room only. Parking behind the house, free.</p></div>' +
      '<div class="col"><h3>Pages</h3>' +
      '<p><a href="rooms.html">Rooms &amp; rates</a><br>' +
      '<a href="book.html">Book a room</a><br>' +
      '<a href="about.html">The house &amp; getting here</a><br>' +
      '<a href="manage.html">Innkeeper login</a></p></div>' +
      '</div>' +
      '<div class="footbottom"><div class="wrap">' +
      '<span>&copy; ' + new Date().getFullYear() + ' The Saltbox Inn. Run by Martha &amp; Tom Ellery.</span>' +
      '<span>Guests have been leaving notes in the book since 1998.</span>' +
      '</div></div></footer>';
  }
})();
