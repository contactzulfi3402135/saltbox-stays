# The Saltbox Inn — website

Website for a six-room inn in Camden, Maine. Plain HTML/CSS/JS, no build step.

Run it:

    python3 -m http.server 8000

then open http://localhost:8000

Bookings are stored in the browser's localStorage, so the site works
end to end on one machine: a guest books, the nights block off, and the
innkeeper sees it. Clear localStorage (or use the reset button on the
innkeeper page) to get the original sample bookings back.

Pages:

- index.html — home
- rooms.html — all six rooms
- room.html?id=harbor — one room (ids: harbor, widows-walk, captains, garden, porch, twins)
- book.html — booking, takes ?room=&in=&out= if you want to pre-fill it
- about.html — the house, directions, parking
- manage.html — innkeeper view (also linked in the footer as "Innkeeper login")
