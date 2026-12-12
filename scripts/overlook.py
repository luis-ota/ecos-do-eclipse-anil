"""Bake the title illustration once, outside the game. Run with uv and Pillow."""
from math import sin, cos, exp, hypot, atan2
from random import Random
from PIL import Image, ImageDraw
from hero import draw_hero

r = Random(81)
rand = r.randint
pick = r.choice
image = Image.new("RGB", (640, 360))
d = ImageDraw.Draw(image)
rect, line = d.rectangle, d.line


def rgb(hexcode):
    return tuple(bytes.fromhex(hexcode))


def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(round(c + (v - c) * t) for c, v in zip(a, b))


def gradient(stops, y):
    for (lo, a), (hi, b) in zip(stops, stops[1:]):
        if y <= hi:
            return mix(rgb(a), rgb(b), (y-lo)/(hi-lo))
    return rgb(stops[-1][1])


def noise(w, h):
    return Image.frombytes("L", (w, h), r.randbytes(w*h)).resize(
        (640, 360), Image.Resampling.BICUBIC).load()


layers = [noise(6 * 2**i, 7 * 2**i) for i in range(7)]
sky = [(0, "100f34"), (62, "323480"), (121, "9465c9"), (172, "ff8e95"),
       (202, "ffbe87"), (244, "ffd093")]
shade = [(0, "0b0e30"), (82, "302761"), (168, "995599"), (220, "ea7994")]
sun = (439, 91)
for y in range(260):
    base = gradient(sky, y)
    shadow = gradient(shade, y)
    for x in range(640):
        dx, dy = x-439, y-91
        distance = hypot(dx, dy)
        angle = atan2(dy, dx)
        glow = exp(-abs(distance-40)/42)
        n = sum((layer[x, y]-128)*.61**i for i, layer in enumerate(layers))
        n += 32*sin(y/11+x/49) + min(32, (y-85)*.42) - 175*glow**2
        color = base
        if n > 21:
            color = mix(shadow, rgb("ff977f" if y > 103 else "c57ac1"),
                        (.88 if n < 26 else .53 if n < 35 else .29 if n < 55 else 0))
        rays = .12*sin(angle*93) + .08*cos(angle*21) + .07*sin(angle*317)
        color = mix(color, rgb("ff9071"), glow*(.97 + rays))
        color = mix(color, rgb("ffea9e"), exp(-abs(distance-40)/9)*(1+rays))
        if distance < 42 + rays*3:
            color = rgb("ffffde")
        if distance < 39.8:
            color = mix(rgb("171138"), rgb("5f295b"), (distance/40)**7)
        image.putpixel((x,y), color)

for i in range(660):
    x, y = rand(0,639), rand(0,161)
    if hypot(x-439,y-91) < 46:
        continue
    w = pick([0]*26+[1,2])
    c = mix(image.getpixel((x,y)), rgb("ffefcb"), r.uniform(.2,.85))
    line((x-w,y,x+w,y),c)
    line((x,y-w,x,y+w),c)
for x,y in [(499,46),(294,82),(559,125),(127,39)]:
    for i in range(39):
        pos = x+i, y-i//2
        d.point(pos, mix(rgb("fffddd"), image.getpixel(pos), i/39))
for i in range(120):
    x,y = rand(0,640),rand(145,214)
    line((x,y,x+rand(3,62),y),pick(["#ffac95","#f58a95","#ffc38f"]))
for x,y in [(365,127),(377,123),(384,132),(395,128),(348,137),(359,143)]:
    line((x-3,y-1,x-1,y,x,y+1,x+2,y-1,x+4,y-2),"#422751")

# Receding city blocks. Each block has a lit face, roof machinery and its own lights.
for layer, (baseline, width, height, dark, light) in enumerate([
    (237, 11, 46, "#c17191", "#f9a08f"),
    (255, 17, 60, "#825593", "#de7794"),
    (279, 22, 76, "#523f82", "#97548b"),
    (315, 32, 84, "#30285c", "#624079"),
    (359, 46, 89, "#15183c", "#352859"),
]):
    x = -10
    while x < 640:
        w = rand(width//2, width)
        y = baseline-rand(height//3,height)
        side = x + (w*3//4 if x < 439 else w//4)
        rect((x,y,x+w,359),dark)
        rect((side if x<439 else x,y,x+w if x<439 else side,359),light)
        rect((x+2,y-3,x+w//2+1,y),dark)
        line((x+3,y,x+3,y-rand(4,15)),dark)
        line((x,y,x+w,y),light)
        for j in range(y+3,baseline,layer+3):
            for k in range(x+2,x+w-1,layer+2):
                if r.random()<.44:
                    c = pick([light,light,dark,"#e5849e","#ffc98c","#ffe4ac"])
                    line((k,j,k+layer//2,j),c)
        x += w+rand(0,2)
    if layer == 1:
        for w,y in [(1,124),(3,142),(6,152),(9,161),(12,180)]:
            rect((416-w,y,416+w,263),"#503773")
            line((416+w,y,416+w,262),"#ffb795")
            for i in range(416-w+2,416+w,3):
                line((i,y,i,262),"#88518a")
        for i in range(163,240,5):
            line((409,i,424,i),"#433263")
            line((419,i,423,i),"#ffc794")
        d.point((416,123),"#fff3a5")

ink = "#0c0c25"
for x in [6,36,66,96,126,156,186,216,246,276,306,336,366,396,544,574,604,634]:
    rect((x,277,x+2,319),ink)
    line((x,277,x+2,277),"#d56c84")
for a,b in [(0,398),(544,640)]:
    for y in [277,279,293,309]:
        line((a,y,b,y),ink,2)
rect((0,316,640,360),ink)
for i in range(520):
    x,y = rand(0,640),rand(316,331)
    line((x,y,x+rand(1,17),y),pick(["#2a1d46","#42264d","#171537",ink]))
for i in range(480):
    x = pick([rand(0,410),rand(535,640)])
    line((x,320,x+rand(-4,9),320-rand(1,18)),ink)
image.save("art/eclipse.png")
draw_hero(image)
image.save("art/overlook.png")
