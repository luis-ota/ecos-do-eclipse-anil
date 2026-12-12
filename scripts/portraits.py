"""Draw the dialogue atlas at native resolution. Run with Pillow installed."""

from pathlib import Path

from PIL import Image, ImageDraw


WIDTH, HEIGHT = 112, 128
CAST = ("malady", "youngMalady", "archivist", "henderson", "lia", "marcus")
MOODS = ("neutral", "distressed", "determined")
INK, WHITE, GOLD, BRASS = "#110e26", "#fff2cd", "#ffcf64", "#bf7740"


def ramp(colors):
    return tuple("#" + value for value in colors.split())


# Deep shade, local shadow, body, reflected sky, sunset glint.
HAIR = {
    "malady": ramp("191432 302957 494079 7164ae b2a0ec"),
    "youngMalady": ramp("211838 362950 59417e 8067af c4acfd"),
    "archivist": ramp("463964 776999 aea2db e4dbf3 fff0da"),
    "henderson": ramp("302741 514763 767694 a2a5be cdcfdd"),
    "lia": ramp("451e40 713454 9f414b c76454 ffab65"),
    "marcus": ramp("291831 482742 693341 8b4947 c77950"),
}
SKIN = {
    "malady": ramp("813d55 d88379 f5a38a ffceae ffe6bf"),
    "youngMalady": ramp("913e57 d88379 ffa18c ffceae ffe6bf"),
    "henderson": ramp("773947 bc7166 dc926f f0b990 ffdaaa"),
    "lia": ramp("803344 c46d5d ed8a64 f5b783 ffda99"),
    "marcus": ramp("602539 994953 b96346 cf8155 ffa96d"),
    "archivist": ramp("0e0b21 18142f 211d40 292448 443465"),
}
CLOTH = {
    "malady": ramp("211938 352963 5543a0 9881eb"),
    "youngMalady": ramp("362561 513e91 8d6bda c4acfd"),
    "archivist": ramp("1a1336 2d2158 463586 8065c4"),
    "henderson": ramp("191b39 283056 454e7e 828db5"),
    "lia": ramp("183450 195471 249a99 7ae9c5"),
    "marcus": ramp("502339 753a40 bb693a ffae51"),
}
IRIS = {
    "malady": ramp("56234b c35259 ffbb62"),
    "youngMalady": ramp("56234b c35259 ffbb62"),
    "archivist": ramp("187795 81f8ea efffff"),
    "henderson": ramp("23324a 47778d 99d9da"),
    "lia": ramp("124451 198579 9af5b5"),
    "marcus": ramp("552234 ae522e ffc451"),
}


def curve(a, b, c):
    """Quadratic stroke, snapped to the same grid as the hand-placed clusters."""
    for i in range(33):
        t = i / 32
        yield tuple(round((1-t)**2*x + 2*(1-t)*t*y + t*t*z)
                    for x, y, z in zip(a, b, c))


class Portrait:
    def __init__(self, name, mood):
        self.name, self.mood = name, mood
        self.child = name in ("lia", "youngMalady")
        self.man = name in ("henderson", "marcus")
        self.spirit = name == "archivist"
        self.hair, self.skin = HAIR[name], SKIN[name]
        self.image = Image.new("RGBA", (WIDTH, HEIGHT))
        self.draw = ImageDraw.Draw(self.image)
        self.offset = 0

    def points(self, xy):
        if len(xy) % 2:
            raise ValueError(f"Unpaired coordinate in {self.name}: {xy}")
        return [(x, y + self.offset) for x, y in zip(xy[::2], xy[1::2])]

    def p(self, color, *xy):
        self.draw.polygon(self.points(xy), fill=color)

    def l(self, color, *xy):
        self.draw.line(self.points(xy), fill=color)

    def oval(self, color, x, y, w, h):
        self.draw.ellipse(self.points((x-w, y-h, x+w, y+h)), fill=color)

    def jewel(self, x, y, r, color, light):
        for size, tint in ((r+2, INK), (r+1, GOLD), (r, color)):
            self.p(tint, x,y-size, x+size,y, x,y+size, x-size,y)
        self.p(light, x,y-r, x,y+1, x-r,y)
        self.l(WHITE, x-1,y-1, x,y-2)

    def lock(self, start, bend, tip, width, level=2):
        """Taper on both sides of a curved spine, with broken specular bands."""
        spine = list(curve(start, bend, tip))
        dx, dy = tip[0]-start[0], tip[1]-start[1]
        length = (dx*dx + dy*dy)**0.5
        nx, ny = -dy/length, dx/length

        def side(scale, first, last):
            points = []
            for i in range(first, last+1):
                x, y = spine[i]
                radius = width * (1-i/32) * (0.6+i/22) * scale
                points.append((round(x+nx*radius), round(y+ny*radius)+self.offset))
            return points

        def band(color, left, right, first, last):
            self.draw.polygon(side(left, first, last) + side(right, first, last)[::-1],
                              fill=color)

        band(self.hair[0], -1, 1, 0, 32)
        band(self.hair[level-1], -0.91, 0.88, 0, 30)
        band(self.hair[level], -0.88, 0.26, 1, 25)
        band(self.hair[level+1], -0.73, -0.53, 4, 18)
        band(self.hair[level+1], -0.52, 0.04, 10, 12)
        band(self.hair[4], -0.64, -0.36, 10, 10)

    def back(self):
        p, l, oval = self.p, self.l, self.oval
        d, s, m, h, shine = self.hair
        if self.name == "malady":
            p(d, 22,36, 88,33, 94,73, 104,95, 92,89, 99,108, 34,121,
              8,109, 19,108, 5,97, 2,86, 12,93, 18,77, 12,82, 19,60)
            self.lock((30,44), (23,106), (3,86), 12)
            self.lock((36,51), (18,115), (6,100), 9)
            self.lock((83,36), (85,86), (105,96), 9)
            l(h, 19,77, 15,89, 11,94, 7,94)
        elif self.name == "youngMalady":
            oval(d, 54,55, 39,39)
            p(s, 19,40, 91,43, 96,76, 100,82, 90,80, 95,87,
              78,94, 34,96, 17,87, 11,78, 18,80, 15,68)
            self.lock((23,40), (10,87), (36,91), 10)
            self.lock((87,38), (97,76), (84,89), 8)
        elif self.name == "lia":
            for x, sign in ((19,-1), (91,1)):
                oval(d, x,60, 16,25)
                oval(s, x,58, 15,23)
                self.lock((x,39), (x+sign*19,59), (x,81), 10)
                self.lock((x,48), (x-sign*13,80), (x+sign*12,86), 10)
                self.lock((x,55), (x+sign*19,84), (x-sign*4,92), 7)
                l(shine, x-4,48, x-8,54, x-8,57)
        elif self.spirit:
            p(d, 20,37, 88,32, 96,72, 106,94, 90,108, 16,111, 7,89, 15,72)
            for x, end in ((25,5), (32,19), (85,106), (80,92)):
                self.lock((x,30), (x,88), (end,101), 13, 3)
        else:
            p(d, 22,31, 89,30, 90,64, 82,77, 35,87, 26,77, 27,82, 20,64)
            if self.name == "marcus":
                oval("#58283a", 56,43, 53,13)
                oval("#8e4140", 56,41, 51,11)
                for x in (24,31,38):
                    oval(s, x,64, 7,11)

    def costume(self):
        p, l, oval = self.p, self.l, self.oval
        d, s, m, h = CLOTH[self.name]
        a, b, c, skin, _ = self.skin
        x = 13 if self.child else 2
        p(d, x,130, x+3,113, x+10,106, 39,96, 75,94, 104-x,109, 112-x,130)
        p(s, x+1,129, x+5,113, 35,99, 73,97, 103-x,110, 111-x,129)
        p(m, x+3,128, x+6,114, x+12,108, 33,103, 44,114, 36,127,
          30,116, 30,128)
        p(h, x+4,119, x+6,113, x+13,108, 31,105, x+13,112)
        l(d, x+15,112, x+21,119, x+23,127)
        p(m, 81,102, 101-x,111, 108-x,128, 94-x,119, 90-x,128)
        p(a, 40,72, 70,81, 72,100, 60,117, 36,98)
        p(b, 41,79, 57,94, 70,98, 61,110, 39,96)
        p(c, 41,86, 49,96, 60,101, 52,105, 40,96)
        if self.name in ("malady", "youngMalady"):
            p(d, 22,93, 37,88, 84,92, 94,104, 83,109, 78,128, 42,128)
            p(m, 22,92, 40,95, 56,128, 43,128, 35,115, 38,114)
            p(h, 23,93, 30,96, 43,116, 31,106)
            l(GOLD, 25,95, 40,111, 37,113, 48,127)
            p(m, 85,98, 92,104, 82,108, 79,127, 73,127)
            l(BRASS, 90,103, 80,108, 76,127)
            red, rose, pink = (ramp("a42e58 ff627b ffab95") if self.child
                               else ramp("851d4c dc294d ff627b"))
            p("#501538", 33,86, 52,96, 80,92, 84,101, 77,114, 61,121,
              37,109, 30,99)
            p(red, 34,88, 53,97, 79,93, 82,101, 75,113, 63,117, 39,108, 32,99)
            p(rose, 34,89, 55,98, 76,99, 60,103, 42,99, 59,107, 39,103, 33,98)
            p(rose, 47,109, 68,108, 81,101, 75,110, 63,114)
            l(pink, 35,90, 48,96, 60,99)
            l(pink, 38,102, 44,104, 49,104)
            self.jewel(61,109, 5, BRASS, GOLD)
            l(GOLD, 61,116, 65,124, 66,127)
        elif self.name == "henderson":
            p("#9892ae", 36,92, 63,105, 73,91, 82,105, 71,128, 52,128)
            p(WHITE, 38,91, 61,104, 53,116, 39,101)
            p(WHITE, 67,104, 74,94, 77,113)
            p("#8f2751", 57,105, 69,104, 71,109, 67,114, 73,128, 56,128, 62,114)
            p("#ec435d", 58,106, 67,105, 64,112, 62,111)
            p("#ec435d", 63,115, 65,115, 65,127, 58,127)
            p(m, 36,88, 57,128, 45,128, 27,111, 36,108, 24,104)
            p(h, 36,89, 54,124, 36,99, 25,104)
            p(m, 77,91, 91,103, 83,106, 90,110, 75,128, 71,128)
            l(h, 78,94, 88,102, 81,106, 88,110)
            self.jewel(39,112, 2, BRASS, GOLD)
        elif self.name == "marcus":
            p("#23334e", 37,99, 66,107, 81,97, 76,128, 53,128)
            p("#395465", 45,106, 66,112, 78,106, 72,128, 59,128)
            p(m, 35,86, 56,108, 61,126, 42,113, 31,119, 23,99)
            p(h, 35,87, 38,95, 54,109, 35,97, 26,101)
            p(m, 79,92, 91,106, 88,119, 80,113, 72,124)
            l(h, 79,94, 89,106, 87,115)
            p(INK, 87,100, 102,106, 80,128, 60,128)
            p("#784047", 88,102, 99,106, 78,128, 64,128)
            l("#cd7954", 89,103, 66,127)
            l(GOLD, 82,108, 93,114, 86,121, 75,115, 82,108)
            l(BRASS, 75,116, 86,122, 93,115)
        elif self.name == "lia":
            for x, y in ((39,102), (46,108), (54,112), (63,114), (72,111), (78,104)):
                oval(d, x,y, 6,7)
                oval("#e7b78e", x,y-1, 6,7)
                oval(WHITE, x,y-3, 6,7)
            p(m, 36,109, 59,118, 79,111, 76,128, 41,128)
            l(h, 39,112, 59,120, 76,114)
            self.flower(61,117)
        else:
            p(d, 9,78, 38,91, 65,112, 94,81, 104,78, 92,106, 72,128, 42,128, 19,104)
            p(m, 10,79, 34,91, 61,115, 28,103)
            p(h, 12,81, 28,90, 42,104, 26,95)
            p(m, 103,79, 91,103, 67,117, 87,91)
            l(GOLD, 11,80, 28,101, 62,117, 91,102, 103,80)
            l(BRASS, 13,88, 26,105, 58,121, 92,106, 100,90)
            for x,y in ((23,100), (34,110), (46,116), (83,113), (94,105)):
                self.jewel(x,y, 2, BRASS, GOLD)
            oval(GOLD, 63,116, 11,11)
            oval(d, 65,114, 9,9)
            self.jewel(64,115, 6, "#319cab", "#81f8ea")

    def face(self):
        p, l, oval = self.p, self.l, self.oval
        a, b, c, skin, light = self.skin
        chin = 94 if self.man else 86 if self.child else 91
        jaw = 81 if self.man else 85 if self.child else 78
        contour = (29,36, 50,21, 80,24, 88,36, 90,51, 89,58, 91,66,
                   89,74, jaw,chin-7, 71,chin, 65,chin, 49,chin-8, 34,72)
        p(INK, *contour)
        p(b, 30,36, 51,22, 79,25, 87,36, 89,52, 88,58, 90,66, 88,73,
          jaw-1,chin-7, 70,chin-1, 65,chin-1, 49,chin-9, 35,71)
        p(c, 36,40, 77,26, 86,36, 89,52, 88,58, 90,66, 87,73,
          jaw-2,chin-7, 69,chin-2, 64,chin-2, 49,chin-11, 40,68)
        p(skin, 45,48, 71,30, 78,39, 85,42, 88,53, 87,59, 89,67,
          85,74, 71,chin-3, 64,chin-3, 53,chin-10, 44,68, 48,65, 42,62)
        p(light, 87,45, 89,53, 88,58, 90,66, 88,71, 87,65, 86,59)
        oval(a, 32,62, 8,11)
        oval(c, 32,62, 7,10)
        p(b, 27,61, 29,56, 34,57, 37,65, 33,69, 31,65, 33,61, 30,59)
        l(a, 28,60, 30,58, 33,59, 35,62, 32,65)
        l(light, 27,57, 29,54, 32,54)
        if self.man:
            p(c, 39,61, 51,68, 59,68, 48,74, 49,80, 40,73)
            p(b, 69,50, 72,62, 78,68, 71,72, 64,70, 69,67)
            p(light, 71,54, 72,63, 77,67, 72,67)
            l(a, 77,68, 72,71, 69,71)
            l(a, 64,70, 66,69, 68,70)
            l(b, 61,71, 57,75, 56,79)
            l(b, 80,70, 83,74)
        elif not self.spirit:
            p(c, 69,58, 69,65, 73,67, 70,69, 67,68)
            l(b, 69,68, 71,68, 73,67)
            l(light, 70,64, 71,65)
            for x in (44,47,50,82,85):
                l(c, x,66, x-1,68)
            l(light, 49,64, 52,64)
            if self.name == "lia":
                for x,y in ((47,67), (51,69), (54,66), (59,68), (81,67), (85,69)):
                    l(a, x,y, x+1,y)

    def eye(self, far):
        """Local eye coordinates run from the outer corner to the nose."""
        p, l, oval = self.p, self.l, self.oval
        sad, firm = self.mood == "distressed", self.mood == "determined"
        x = 88 if far else 43 if self.man else 42
        y = (56 if self.child else 53 if self.man else 54) - int(far)
        width = 13 if far else 20
        height = (4 if self.man else 7 if self.child else 6) + 2*sad - firm
        tilt = 4 if firm else -3 if sad else 1
        sign = -1 if far else 1

        def stroke(draw, color, *xy):
            coords = []
            for u, v in zip(xy[::2], xy[1::2]):
                coords.extend((x+sign*round(u*width/20), y+v))
            draw(color, *coords)

        shadow, iris, glint = IRIS[self.name]
        liner = "#81f8ea" if self.spirit else INK
        base = "#319cab" if self.spirit else "#ffefd6"
        top = -height+1
        stroke(p, self.skin[2], -1,-2, 2,top-3, 11,top-4, 20,tilt-3,
               17,height, 7,height+1, 0,3)
        stroke(p, base, 0,-1, 5,top, 12,top, 18,tilt-2, 20,tilt,
               16,height-1, 8,height, 3,height-2)
        stroke(p, "#beb0bc" if not self.spirit else iris,
               0,-1, 5,top, 12,top, 18,tilt-2, 11,top+3, 4,top+3)
        cx = x+sign*round(width*0.52)+(0 if sad else 2)
        cy = y + int(sad)
        radius = min(4 if far else 6, height) - int(sad)
        if self.spirit:
            oval(iris, cx,cy, radius,height-1)
            oval(glint, cx,cy, 2,height-2)
        else:
            oval(INK, cx,cy, radius,height-1)
            oval(shadow, cx,cy, radius-1,height-2)
            oval(iris, cx,cy+height//2, radius-1,max(1,height//3))
            oval(INK, cx,cy-1, max(1,radius//2),max(1,height//2))
            l(glint, cx-1,cy+height-2, cx+1,cy+height-2)
            oval("#fffdf0", cx+radius//2,cy-2, 1,1)
            l(WHITE, cx-radius+1,cy+1, cx-radius+1,cy+1)
        stroke(p, liner, -2,-3, 2,top, 6,top-2, 12,top-2, 18,tilt-3,
               20,tilt, 13,top+1, 6,top+1, 1,2)
        if not self.man:
            stroke(p, liner, -4,top-2, 5,top, 2,1)
            stroke(l, liner, -2,top+2, 2,top+4)
        stroke(l, self.skin[0] if not self.spirit else iris,
               1,2, 5,height-1, 10,height)
        stroke(l, self.skin[1], 2,top-3, 8,top-5, 13,top-4)
        if self.man:
            stroke(l, self.skin[1], 0,4, 5,height+2, 13,height+3)
        if sad:
            stroke(p, "#a7d6de", 2,height-1, 7,height-1, 13,height, 5,height+2)
            stroke(l, "#fffdf6", 3,height, 8,height)
            if not far and not self.man:
                stroke(l, "#b2e8ed", 4,height+1, 4,height+7, 5,height+10)
                stroke(l, WHITE, 5,height+6, 5,height+8)
        outer, arch, inner = ((-9,-12,-17) if sad else
                              (-14,-14,-5) if firm else (-10,-13,-10))
        thickness = 4 if self.man else 2
        brow = self.hair[3] if self.spirit else self.hair[0]
        stroke(p, brow, -2,outer, 6,arch-1, 14,(arch+inner)//2-1, 21,inner,
               20,inner+thickness, 6,arch+thickness-1)
        if self.man:
            stroke(l, self.hair[2], 1,outer, 6,arch, 16,(arch+inner)//2)

    def mouth(self):
        p, l = self.p, self.l
        y = 79 if self.man else 75 if self.child else 77
        a, b, c, _, light = self.skin
        lip = "#81f8ea" if self.spirit else a
        if self.mood == "distressed":
            p(lip, 60,y+2, 64,y-2, 71,y-3, 76,y-1, 77,y+2, 72,y+4, 64,y+4)
            p("#39162f", 62,y+1, 65,y-2, 72,y-2, 76,y+1, 73,y+3, 65,y+3)
            l(WHITE, 64,y-1, 71,y-2, 74,y-1)
            l("#ef8081", 65,y+2, 71,y+1, 73,y+2)
            l(light, 66,y+5, 70,y+5)
        elif self.mood == "determined":
            l(lip, 59,y+1, 64,y-1, 72,y-1, 77,y)
            l(INK, 62,y, 71,y, 75,y-1)
            l(c, 64,y+2, 71,y+2)
            l(b, 66,y+3, 70,y+3)
        else:
            smile = self.child or self.name == "marcus"
            l(lip, 60,y-int(smile), 65,y+int(smile), 72,y, 76,y-int(smile))
            l(c, 64,y+2, 70,y+2)
            l(light, 66,y+2, 69,y+2)

    def flower(self, x, y):
        for dx,dy in ((0,-6), (5,-4), (6,1), (3,5), (-3,5), (-6,1), (-5,-4)):
            self.oval("#a5493c", x+dx,y+dy, 3,3)
            self.oval("#ffda66", x+dx,y+dy-1, 2,2)
            self.l(WHITE, x+dx,y+dy-3, x+dx+1,y+dy-2)
        self.oval("#713454", x,y, 4,4)
        self.oval("#de843f", x,y, 3,3)
        self.l(GOLD, x-2,y, x,y-2, x+1,y-2)

    def fringe(self):
        p, l, oval = self.p, self.l, self.oval
        d, s, m, h, shine = self.hair
        # Leave the brow plane clear; only individual locks cross the face.
        p(s, 17,34, 22,20, 34,10, 49,6, 65,7, 80,13, 89,26,
          91,44, 80,32, 65,25, 44,30, 34,48, 28,53, 23,56, 16,44)
        p(m, 20,30, 30,15, 44,8, 62,7, 79,14, 85,23, 58,19, 35,29)
        if self.name in ("malady", "youngMalady"):
            # The long diagonal part and amber eyes survive the time jump.
            p(self.skin[1], 37,37, 73,24, 77,37, 70,32, 63,45, 64,39, 43,53)
            self.lock((60,13), (85,9), (92,54), 12)
            self.lock((67,16), (78,37), (94,42), 9)
            self.lock((59,11), (37,7), (15,44), 12)
            self.lock((48,16), (11,23), (20,65), 11)
            self.lock((44,21), (26,41), (39,79 if self.child else 90), 10)
            self.lock((49,20), (42,46), (34,57), 6)
            self.lock((59,15), (61,31), (53,42), 9)
            self.lock((66,14), (76,30), (63,47), 7)
            self.lock((64,14), (55,36), (32,48 if self.child else 55), 11)
            l(h, 63,10, 52,6, 41,7, 30,12, 24,18)
            l(shine, 41,8, 49,7, 53,8)
            l(h, 33,48, 34,63, 38,74)
            l(m, 55,12, 48,4, 38,3, 33,6)
            if self.child:
                p("#731f50", 80,21, 65,11, 66,4, 77,6, 84,14,
                  97,8, 101,15, 96,28, 84,24, 78,35, 72,31)
                p("#ff8291", 80,19, 67,11, 68,5, 76,7, 82,16)
                p("#ff8291", 85,17, 97,10, 99,15, 95,25, 85,22)
                p("#c0446c", 87,19, 97,14, 93,21)
                p("#ff8291", 81,22, 74,30, 77,33, 85,25)
                l("#ffd6b5", 69,6, 76,8, 79,12)
                self.jewel(83,19, 4, BRASS, GOLD)
            else:
                p(d, 75,27, 91,33, 90,38, 74,31)
                l(GOLD, 76,28, 90,34)
                l(BRASS, 76,30, 89,36)
                self.jewel(82,31, 3, BRASS, GOLD)
                self.jewel(31,73, 2, BRASS, GOLD)
                l(GOLD, 31,76, 31,81)
                self.jewel(31,84, 3, "#a42e58", "#ff627b")
        elif self.name == "lia":
            self.lock((55,12), (22,7), (15,49), 12)
            self.lock((47,15), (18,34), (29,60), 10)
            self.lock((40,24), (29,48), (39,70), 7)
            self.lock((57,13), (79,12), (94,52), 13)
            self.lock((60,16), (67,36), (85,39), 10)
            self.lock((51,16), (53,35), (36,46), 12)
            self.lock((55,14), (67,26), (53,40), 9)
            self.lock((60,16), (56,32), (70,37), 6)
            l(h, 45,10, 52,4, 59,3, 64,5, 65,9)
            l(shine, 30,15, 38,11, 43,10)
            self.flower(20,33)
            self.flower(90,32)
        elif self.spirit:
            for start, bend, tip, w in (
                ((52,13), (7,22), (18,77), 14),
                ((43,21), (12,60), (34,102), 12),
                ((40,32), (28,63), (42,88), 7),
                ((64,12), (99,14), (97,82), 12),
                ((74,26), (98,59), (85,94), 7),
                ((64,14), (71,34), (93,43), 10),
                ((62,13), (54,34), (32,49), 12),
            ):
                self.lock(start, bend, tip, w, 3)
            l(GOLD, 30,23, 47,28, 65,35, 83,25, 88,21)
            self.jewel(65,33, 7, BRASS, GOLD)
            self.jewel(65,33, 3, "#319cab", "#81f8ea")
            for x,y in ((33,70), (92,68)):
                self.jewel(x,y, 3, BRASS, GOLD)
                l(GOLD, x,y+4, x,y+10)
                self.jewel(x,y+13, 3, "#319cab", "#81f8ea")
            self.lock((40,69), (49,88), (71,96), 8, 3)
            self.lock((87,72), (82,87), (63,102), 7, 3)
            self.lock((59,87), (71,91), (62,107), 7, 3)
        elif self.name == "henderson":
            p(self.skin[2], 38,48, 40,30, 50,24, 66,31, 81,24, 87,32, 88,46)
            p(self.skin[3], 42,46, 43,32, 50,27, 66,33, 81,27, 86,33, 87,44)
            self.lock((45,20), (20,23), (35,64), 10, 3)
            self.lock((43,15), (19,13), (20,50), 10)
            self.lock((73,14), (89,18), (91,45), 8)
            self.lock((67,20), (64,1), (33,10), 11)
            self.lock((65,24), (43,5), (21,25), 10, 3)
            self.lock((66,23), (83,3), (93,28), 9)
            p(s, 58,22, 66,30, 75,20)
            l(self.skin[2], 51,36, 61,37, 72,36)
            l(self.skin[1], 59,38, 67,38)
        else:
            for x,y in ((24,44), (30,49), (35,44), (41,42), (87,41)):
                oval(d, x,y, 7,8)
                oval(s, x,y-1, 6,6)
                l(m, x-4,y, x-3,y-4, x,y-5)
            p(d, 32,51, 39,47, 41,64, 48,72, 54,74, 57,81, 67,86,
              78,82, 89,68, 86,83, 80,92, 68,99, 52,93, 37,80)
            p(s, 39,62, 48,76, 58,84, 72,89, 84,81, 77,92, 65,96, 49,88, 40,78)
            for x,y in ((44,73), (48,78), (51,82), (56,84), (61,88), (76,87), (81,84)):
                l(m, x,y, x+1,y+3)
            p("#8d4241", 15,39, 22,15, 34,7, 54,4, 80,7, 90,15, 96,37)
            p("#cf7229", 17,38, 24,15, 35,8, 56,5, 80,8, 89,16, 94,36)
            p("#ffca4a", 24,28, 30,14, 37,9, 57,6, 79,9, 87,16, 91,28)
            p("#ffed91", 32,22, 38,11, 50,8, 42,13, 39,21)
            l(BRASS, 65,7, 71,12, 73,23)
            p(d, 19,26, 50,23, 92,25, 95,34, 17,38)
            p("#784047", 20,27, 56,24, 92,26, 93,31, 19,35)
            self.jewel(40,30, 4, BRASS, GOLD)
            p("#8d4241", 3,42, 18,35, 49,31, 85,30, 105,34, 109,39, 101,42,
              78,39, 51,40, 21,46, 6,47)
            p("#ffca4a", 4,42, 19,35, 50,32, 85,31, 104,35, 108,38,
              82,36, 49,37, 17,44, 5,45)
            l(WHITE, 7,41, 20,36, 39,34)

    def spectacles(self):
        l, p = self.l, self.p
        for x, w in ((39,26), (73,18)):
            l(INK, x,49, x+w,49, x+w-1,59, x+w-5,62, x+6,62, x+2,59, x,49)
            l(BRASS, x,48, x+w,48, x+w-1,58, x+w-5,61, x+6,61, x+2,58, x,48)
            l(GOLD, x+1,48, x+w-2,48)
            l(WHITE, x+3,51, x+5,50)
            l(GOLD, x+5,60, x+9,61)
        l(INK, 65,53, 69,51, 73,53)
        l(GOLD, 65,52, 69,50, 73,52)
        l(BRASS, 27,53, 39,49)
        l(GOLD, 28,52, 39,48)
        d, s, m, h, _ = self.hair
        p(d, 69,72, 75,72, 83,79, 75,77, 70,75, 62,77, 54,80, 60,73)
        p(m, 68,72, 59,74, 56,78, 66,75)
        p(m, 72,72, 76,73, 81,78, 74,75)
        l(h, 61,74, 65,73)
        l(s, 66,86, 72,86)

    def paint(self):
        # Register the smaller heads lower without moving the shoulder cut.
        lift = 7 if self.child else 0
        self.offset = lift
        self.back()
        self.offset = 0
        self.costume()
        self.offset = lift
        self.face()
        self.fringe()
        self.eye(False)
        self.eye(True)
        self.mouth()
        if self.name == "henderson":
            self.spectacles()

        # A single pixel of silhouette ink, including isolated flying strands.
        result = Image.new("RGBA", self.image.size)
        mask = self.image.getchannel("A")
        for x,y in ((-1,0), (1,0), (0,-1), (0,1)):
            result.paste(INK, (x,y,x+WIDTH,y+HEIGHT), mask)
        result.paste(self.image, (0,0), mask)
        return result


def main():
    sheet = Image.new("RGBA", (WIDTH * len(CAST), HEIGHT * len(MOODS)))
    for row, mood in enumerate(MOODS):
        for column, name in enumerate(CAST):
            sheet.paste(Portrait(name, mood).paint(), (column*WIDTH, row*HEIGHT))
    destination = Path(__file__).resolve().parents[1] / "art" / "portraits.png"
    destination.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(destination)


if __name__ == "__main__":
    main()
