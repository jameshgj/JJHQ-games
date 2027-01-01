"""55_thump.jpg: three ways to play Thump. Run: python3 sheets55.py (shares sheets54.py's frames, panels and manifest).
Stand-ins until the real frames are in render/<coat>/."""
import numpy as np

from sheets54 import (S, WHITE, Sheet, badge, best_of, everything_real, tall, text_mid)
from ground import Level, ice_under_snow

BX = 200                                       # where the bowl is, on hold-the-line's cave floor
VERSIONS = [('A', ['ta1', 'ta2', 'ta3'], 'Count and stamp'), ('B', ['tb1', 'tb2', 'tb3'], 'Stamp now'),
            ('C', ['tc1', 'tc2', 'tc3'], 'Drum roll')]
BITES = [(16, 7), (27, 13), (36, 20)]


def dug(bite=None, x=BX):
    """(level, its picture, surface y, bottom y at x)"""
    level = Level('hold-the-line')
    y0 = level.surface(x, 440)
    bottom = y0
    if bite:
        y0, bottom = level.bowl(x, *bite)
    return level, level.paint(), y0, bottom


def loose(x, y0, half, seed):
    """a few loose crumbs near the rim of ground that has just given way"""
    r = np.random.default_rng(seed)
    return [(x + side * (half + r.uniform(-2, 4)), y0 - r.uniform(-1, 7), r.uniform(0.5, 1.2)) for side in (-1, 1) for _ in range(4)]


def main():
    names = ['ta1', 'ta1b', 'ta1c', 'ta2', 'ta3', 'tb1', 'tb2', 'tb3', 'tc1', 'tc2', 'tc3', 'ts']
    bests = [best_of(ns) for _, ns, _ in VERSIONS]
    real = everything_real(names, bests)

    # large panels: the floor's surface at one height, room under it for the bowl, above it for the jump and the chip
    above = max([tall('ta1') + 80 + 8 + 6] + [tall(n) + 10 for _, ns, _ in VERSIONS for n in ns[:2]])
    surf = max(420 - 175 - 25, above)
    high = max(420, surf + 175 + 22)
    wide_h = 314
    card_a, card_bc = 12 + high + 66 + wide_h + 12, 12 + high + 66 + 300 + 12
    foot = 12 + 400 + 66 + 12

    sheet = Sheet('55_thump.jpg', 1080, 16 + 84 + card_a + 14 + 2 * (card_bc + 14) + foot + 16)
    text_mid(sheet.canvas, 540, 56, 'Thump: three ways to play', 56, WHITE)
    flat_level, flat, y0, _ = dug()
    full_level, full, _, bottom = dug(BITES[2])

    y = 100
    for (letter, ns, caption), best in zip(VERSIONS, bests):
        card = card_a if letter == 'A' else card_bc
        sheet.card(y, card)
        for i, n in enumerate(ns):
            if letter == 'C':
                _, pic, _, feet = dug(BITES[i])
                dots = loose(BX, y0, BITES[i][0] / 2, 30 + i)
            else:
                pic, feet = (full, bottom) if i == 2 else (flat, y0)
                dots = loose(BX, y0, 18, 10 + ord(letter)) if i == 2 else ()
            chips = [(0, '3')] if n == 'ta1' else ()
            sheet.large((28 + i * 345, y + 12), (334, high), pic, (BX - (162 if n == 'ta3' else 167) / S, y0 - surf / S), [(n, BX, feet)], dots, chips)
        badge(sheet.canvas, 38, y + 22, letter)
        sheet.overlays.append({'picture': sheet.picture, 'kind': 'badge', 'rect': [38, y + 22, 72, 72]})
        text_mid(sheet.canvas, 540, y + 12 + high + 33, caption, 44, WHITE)

        row = y + 12 + high + 66
        if letter == 'A':
            # one wide window: the same critter at five moments, walking on
            last = 241
            level, pic, _, low = dug(BITES[2], last)
            film = [('ta1', last - 111), ('ta1b', last - 84), ('ta1c', last - 57), ('ta2', last - 30), ('ta3', last)]
            cells = [(n, x, low if n == 'ta3' else level.surface(x, 440)) for n, x in film]
            digits = [(0, '3'), (1, '2'), (2, '1')]
            PX = level.PX
            top = y0
            origin = (last - 122, top - 108 / PX)
            dots = loose(last, top, 18, 5)
            sheet.game((28, row), (648, 314), pic, origin, 2, cells, dots, digits)
            sheet.game((28 + 648 + 24, row), (324, 157), pic, origin, 1, cells, dots, digits)
            tiles_x, tiles_y, tw, th = 28 + 648 + 24, row + 165, 158, 149
        else:
            PX = flat_level.PX
            origin = (BX - 108 / PX / 2, y0 - 99 / PX)
            for i, n in enumerate(ns):
                if letter == 'C':
                    _, pic, _, feet = dug(BITES[i])
                    dots = loose(BX, y0, BITES[i][0] / 2, 30 + i)
                else:
                    pic, feet = (full, bottom) if i == 2 else (flat, y0)
                    dots = loose(BX, y0, 18, 10 + ord(letter)) if i == 2 else ()
                cells = [(n, BX, feet)]
                sheet.game((28 + i * 226, row), (216, 300), pic, origin, 2, cells, dots)
                sheet.game((28 + 684 + i * 116, row), (108, 150), pic, origin, 1, cells, dots)
            tiles_x, tiles_y, tw, th = 28 + 684, row + 158, 166, 142
        for i, coat in enumerate(('rusty', 'winter')):
            sheet.tile((tiles_x + i * (tw + 8), tiles_y), (tw, th), best, coat, flat)
        y += card + 14

    # foot: over the ice slab (a composite) the bowl is flat-bottomed and the ice stays whole
    sheet.card(y, foot)
    level = ice_under_snow(BX, 10)
    iy0, ibottom = level.bowl(BX)
    isurf = max(218, tall('ts') - round((ibottom - iy0) * S) + 14)
    sheet.large((28, y + 12), (1024, 400), level.paint(), (BX - 512 / S, iy0 - isurf / S), [('ts', BX, ibottom)],
                loose(BX, iy0, 18, 99))
    text_mid(sheet.canvas, 540, y + 12 + 400 + 33, 'ice stays whole', 44, WHITE)
    sheet.save(real)


if __name__ == '__main__':
    main()
