#!/usr/bin/env python3
"""Saltbox photo grade — the one treatment every photo on the site gets.

Overcast coastal light, baked into the file: desaturated, blue-grey in
the shadows, soft contrast, the blacks lifted a touch the way harbour
fog lifts them. No golden-hour glow anywhere. Stock stops reading as
stock when it is visibly one system — one place, one weather (DESIGN.md).

Sources are full-size downloads in /tmp/sb-src (Unsplash photo IDs are
recorded per file below). Outputs land in ../img/ next to the site.
"""
from PIL import Image, ImageEnhance
import os

SRC = '/tmp/sb-src'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
os.makedirs(OUT, exist_ok=True)

# output name -> (unsplash photo id, download width)
PHOTOS = {
    'house.jpg':       ('1570129477492-45c003edd2be', 1600),
    'bay.jpg':         ('1439405326854-014607f694d7', 1600),
    'parlor.jpg':      ('1493809842364-78817add7ffb', 1200),
    'breakfast.jpg':   ('1504754524776-8f4f37790ca0', 1200),
    'garden.jpg':      ('1585320806297-9794b3e4eeae', 1200),
    'harbor.jpg':      ('1582719478250-c89cae4dc85b', 1200),
    'harbor-bath.jpg': ('1552321554-5fefe8c9ef14',    1000),
    'widows.jpg':      ('1591088398332-8a7791972843', 1200),
    'captains.jpg':    ('1590490360182-c33d57733427', 1200),
    'garden-room.jpg': ('1611892440504-42a792e24d32', 1200),
    'porch-room.jpg':  ('1595526114035-0d45ed16cfbf', 1200),
    'twins.jpg':       ('1595576508898-0ad5c879a061', 1200),
}


def grade(img):
    img = img.convert('RGB')
    img = ImageEnhance.Contrast(img).enhance(0.93)   # overcast = soft contrast
    img = ImageEnhance.Brightness(img).enhance(1.01)
    img = ImageEnhance.Color(img).enhance(0.60)      # desaturate toward grey
    r, g, b = img.split()
    r = r.point(lambda v: int(v * 0.965))            # rein in the warm reds
    b = b.point(lambda v: min(255, int(v * 1.07 + 4)))  # blue-grey shadows
    img = Image.merge('RGB', (r, g, b))
    img = img.point(lambda v: int(10 + v * 0.955))   # lift the blacks a touch
    return img


for name, (pid, w) in PHOTOS.items():
    src = os.path.join(SRC, pid + '.jpg')
    im = Image.open(src)
    grade(im).save(os.path.join(OUT, name), quality=82, progressive=True)
    print(name, im.size, '->', os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')
