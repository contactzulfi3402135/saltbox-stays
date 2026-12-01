// The inn itself: rooms, rates, and the sample bookings the site starts
// with. Rates are per night — "weekday" is Sun–Thu nights, "weekend" is
// Friday and Saturday nights. Maine lodging tax (9%) is added at booking
// and shown on the booking page before anyone pays anything.

var SALTBOX = (function () {

  var TAX = 0.09;

  var ROOMS = [
    {
      id: 'harbor',
      name: 'The Harbor Room',
      sleeps: 2,
      bed: 'King bed',
      bath: 'Private bathroom, tub and shower',
      floor: 'Second floor, front of the house',
      weekday: 185, weekend: 215,
      photo: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Harbor Room — a big bed and tall windows',
      extraPhoto: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1000&q=80&auto=format&fit=crop',
      extraAlt: 'The Harbor Room bathroom, black-and-white tile',
      short: 'The biggest room in the house, at the front, with the tall windows and the reading chair nobody wants to get out of.',
      long: [
        'This was the front parlor when the house was built, which is why it has the tall windows and the ceiling height the other rooms don&rsquo;t. You can see a slice of the harbor from the left-hand window if you lean — guests do, we&rsquo;ve watched them.',
        'There&rsquo;s a king bed, a reading chair with a lamp that&rsquo;s actually bright enough to read by, and a bathroom with a tub deep enough to be worth using. The floor slopes a little toward the fireplace. The house was built in 1790; the floor has had time to form opinions.'
      ],
      quirks: 'The floor slopes a little — the house was built in 1790. The tub takes a while to fill because the pipes are old. Both are priced in.'
    },
    {
      id: 'widows-walk',
      name: 'The Widow&rsquo;s Walk',
      sleeps: 2,
      bed: 'Queen bed',
      bath: 'Private bathroom, shower only',
      floor: 'Third floor — the top of the house',
      weekday: 175, weekend: 205,
      photo: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Widow&rsquo;s Walk — bed and bench under the eaves',
      short: 'Top floor, under the eaves, with the harbor view the room is named for. Best view in the house, steepest stairs. Both things are true.',
      long: [
        'The Widow&rsquo;s Walk has the best view in the house and the steepest stairs. Both things are true, and we&rsquo;d rather say both up front. From the bed you can see over the rooftops to the harbor, and at 6 AM, with the boats going out, it&rsquo;s the best seat in Camden.',
        'It&rsquo;s a smaller room — the eaves see to that — with a queen bed, two chairs, and a shower in the bathroom. If you&rsquo;re tall, mind the beam by the door. Everyone hits it once. There&rsquo;s a mark on it we no longer paint over.'
      ],
      quirks: 'Steep stairs and a low beam by the door. Not the room for bad knees or big suitcases.'
    },
    {
      id: 'captains',
      name: 'The Captain&rsquo;s Room',
      sleeps: 3,
      bed: 'King bed, plus a daybed',
      bath: 'Private bathroom, shower over tub',
      floor: 'Second floor, back of the house',
      weekday: 165, weekend: 195,
      photo: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Captain&rsquo;s Room — bed, daybed and a sofa by the window',
      short: 'The quiet room at the back, named for the sea captain who built the house. Sleeps three if one of you takes the daybed.',
      long: [
        'Captain Elias Ward built this house in 1790 and this was his room, at the back where the street noise doesn&rsquo;t reach. It&rsquo;s the quietest room we have. The daybed by the window works for a third person — a kid, usually, or a friend who snores and has been banished.',
        'There are charts of Penobscot Bay on the wall that came with the house. We don&rsquo;t know if they&rsquo;re worth anything and we&rsquo;re not selling them either way.'
      ],
      quirks: 'The daybed is a twin and it is firm. Grown-ups draw straws.'
    },
    {
      id: 'garden',
      name: 'The Kitchen Garden Room',
      sleeps: 2,
      bed: 'Queen bed',
      bath: 'Private bathroom, shower only',
      floor: 'Ground floor, back of the house',
      weekday: 150, weekend: 180,
      photo: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Kitchen Garden Room — the bed, and the doors out to the garden',
      extraPhoto: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1000&q=80&auto=format&fit=crop',
      extraAlt: 'The kitchen garden, just outside the room&rsquo;s door',
      short: 'Ground floor, with its own door to the garden. The one room where a dog can stay, and the easiest room if stairs are a problem.',
      long: [
        'The Garden Room opens straight onto the kitchen garden, which is where breakfast tomatoes come from in August and where the dog guests do their morning inspection. It&rsquo;s the only room with a dog policy — one dog, $25 for the stay, and we&rsquo;ll put a sheet over anything the dog might sit on.',
        'No stairs to get to it, a walk-in shower, and the door to the garden means you can come and go without crossing the house. In summer this is the first room to book up.'
      ],
      quirks: 'You will hear the kitchen in the morning. Breakfast is at 8; the kitchen starts at 7. Light sleepers, pick another room.'
    },
    {
      id: 'porch',
      name: 'The Porch Room',
      sleeps: 2,
      bed: 'Queen bed',
      bath: 'Private bathroom, shower only',
      floor: 'First floor, over the porch',
      weekday: 140, weekend: 165,
      photo: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Porch Room — a plain, bright room',
      short: 'The smallest and plainest room, over the front porch. Cheapest in the house and priced like it — good if you&rsquo;re out all day anyway.',
      long: [
        'The Porch Room is small. We say that plainly because it&rsquo;s the cheapest room in the house and the price should make sense when you walk in. Queen bed, a chair, a bathroom with a good shower, and that&rsquo;s the tour.',
        'What it has going for it: it&rsquo;s over the porch, so in the evening you can hear the harbor more than the house, and if you&rsquo;re spending your days on the water or in the hills, you may not care about square footage. Many don&rsquo;t.'
      ],
      quirks: 'You&rsquo;ll hear the screen door in the evening when people come in from the porch. It bangs. We&rsquo;ve fixed it four times.'
    },
    {
      id: 'twins',
      name: 'The Twins&rsquo; Room',
      sleeps: 3,
      bed: 'Two twin beds, plus a trundle',
      bath: 'Private bathroom, tub and shower',
      floor: 'Second floor, middle of the house',
      weekday: 130, weekend: 155,
      photo: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=1200&q=80&auto=format&fit=crop',
      photoAlt: 'The Twins&rsquo; Room — two beds and plenty of lamps',
      short: 'Two twin beds and a trundle underneath one of them. Built for kids, cousins, and friends who don&rsquo;t want to share a bed.',
      long: [
        'Every inn needs a room for the people who aren&rsquo;t a couple. Two twin beds, a trundle that pulls out from under the far one, and a bathroom with a tub — which, if you&rsquo;re traveling with small kids, you already know is the whole ballgame.',
        'It&rsquo;s in the middle of the house, so it&rsquo;s the warmest room in winter and the one with the least view. The kids who stay here tend to claim the porch swing as compensation.'
      ],
      quirks: 'The trundle is lower than a normal bed. Small kids love it. Teenagers have opinions.'
    }
  ];

  // Sample bookings the site ships with, so the calendar isn't empty and
  // the availability logic has something real to push against. Days are
  // offsets from today, worked out when the site first loads.
  var SEEDS = [
    { room: 'harbor',      inOff: -6, outOff: -4, guest: 'Bob & Carol Hendricks', email: 'hendricks@example.com', phone: '(603) 555-0172', arrival: '4 PM', note: '', status: 'confirmed' },
    { room: 'widows-walk', inOff: 1,  outOff: 3,  guest: 'James & Ellen Pruitt',  email: 'epruitt@example.com',   phone: '(617) 555-0148', arrival: '3 PM', note: 'First trip without the kids.', status: 'confirmed' },
    { room: 'captains',    inOff: 2,  outOff: 4,  guest: 'Doug Ferreira',        email: 'doug.f@example.com',    phone: '(401) 555-0126', arrival: '6 PM', note: '', status: 'pending' },
    { room: 'harbor',      inOff: 3,  outOff: 6,  guest: 'Renata Kowalczyk',     email: 'renata.k@example.com',  phone: '(312) 555-0193', arrival: '5 PM', note: 'Arriving on the bus from Portland.', status: 'confirmed' },
    { room: 'twins',       inOff: 4,  outOff: 5,  guest: 'Dan Whitaker',         email: 'dwhitaker@example.com', phone: '(207) 555-0161', arrival: '3 PM', note: 'Cancelled by phone — shoulder injury.', status: 'cancelled' },
    { room: 'garden',      inOff: 5,  outOff: 7,  guest: 'Ngozi Okafor',         email: 'ngozi.o@example.com',   phone: '(718) 555-0117', arrival: '4 PM', note: 'Bringing Biscuit, a beagle, 30 lbs.', status: 'confirmed' },
    { room: 'porch',       inOff: 9,  outOff: 11, guest: 'Hannah Lindqvist',     email: 'h.lindqvist@example.com', phone: '(917) 555-0154', arrival: '7 PM', note: '', status: 'confirmed' }
  ];

  function roomById(id) {
    for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i];
    return null;
  }

  return { ROOMS: ROOMS, SEEDS: SEEDS, TAX: TAX, roomById: roomById };
})();

// let the node test harness get at the data
if (typeof module !== 'undefined' && module.exports) module.exports = SALTBOX;
