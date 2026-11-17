"""Author the reference-study SVG collection. Requires fontTools; no raster assets.
Display lettering is outlined so every composition has fixed, inspectable bounds.
"""
from pathlib import Path
from html import escape
import json, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/stickers'
OUT.mkdir(exist_ok=True)
BLACK='#111410'; PAPER='#f5f4e9'
FONTS={'bold':'seeker-extrabold.otf','tall':'thunder.ttf','bubble':'Pilowlava-Regular.otf','script':'estrella-early.otf','round':'kellisf.otf','pixel':'array.otf'}
fonts={}
def word(text,x,y,w,h,font='bold',fill=BLACK,stroke=None,sw=0):
    if font not in fonts:
        fonts[font]=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', fontNumber=2) if font=='cjk' else TTFont(ROOT/'public'/FONTS[font])
    f=fonts[font]; gs=f.getGlyphSet(); cmap=f.getBestCmap(); pen=SVGPathPen(gs); bounds=BoundsPen(gs); advance=0
    for ch in text:
        g=cmap.get(ord(ch),'.notdef')
        gs[g].draw(TransformPen(pen,(1,0,0,1,advance,0)))
        gs[g].draw(TransformPen(bounds,(1,0,0,1,advance,0)))
        advance+=f['hmtx'].metrics[g][0]
    if not bounds.bounds:return ''
    a,b,c,d=bounds.bounds; sx=w/(c-a); sy=h/(d-b)
    outline=f' stroke="{stroke}" stroke-width="{sw}" vector-effect="non-scaling-stroke" paint-order="stroke fill" stroke-linejoin="round"' if stroke else ''
    return f'<path data-lettering="{escape(text)}" data-font="{font}" d="{pen.getCommands()}" transform="translate({x} {y}) scale({sx:.7f} {-sy:.7f}) translate({-a} {-d})" fill="{fill}"{outline}/>'
def label(text,x,y,w,size=7,fill=BLACK):
    return f'<text x="{x}" y="{y}" fill="{fill}" font-family="Arial,sans-serif" font-weight="600" font-size="{size}" textLength="{w}" lengthAdjust="spacingAndGlyphs">{escape(text)}</text>'
def path(d,fill='none',stroke=BLACK,sw=2,extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def rect(x,y,w,h,fill,rx=0,stroke='none',sw=0):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def circle(x,y,r,fill,stroke='none',sw=0):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def ellipse(x,y,rx,ry,fill='none',stroke=BLACK,sw=2):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def group(body,transform):return f'<g transform="{transform}">{body}</g>'
def cut(d,fill,edge=BLACK):return path(d,fill,edge,8)+path(d,fill,PAPER,3)
def spark(x,y,s=10,fill=BLACK):return path(f'M{x} {y-s}l3 {s-3} {s-3} 3-{s-3} 3-3 {s-3}-3-{s-3}-{s-3}-3 {s-3}-3Z',fill,'none',0)
def eye(x,y,s=1):
    return group(path('M-31 0Q0-26 31 0 0 26-31 0Z',PAPER,BLACK,3)+circle(0,0,12,BLACK)+circle(3,-3,4,PAPER),f'translate({x} {y}) scale({s})')
def collection(a='COLLECTION',b='GRAPHIC'):
    d='M29 80Q7 56 29 39 36 17 67 30 84 7 111 25 132 9 154 28 179 11 197 31 225 17 240 38 271 39 264 71 277 93 258 111L262 159 31 162Q6 157 12 132-2 113 20 98Z'
    body=cut(d,'#81b5f5','#152b43')
    body+=word(a,27,43,223,48,'bold',PAPER,'#376cc2',3)
    body+=word(b,26,99,169,43,'bold',PAPER,'#376cc2',3)
    body+=word('2024',197,127,52,20,'bold',PAPER)
    body+=label('COLLECTION',198,106,50,6,PAPER)+label('GRAPHIC',198,117,48,6,PAPER)+label('TYPOGRAPHIC EXPLORATIONS / MADE TO COLLECT',29,153,213,5,PAPER)
    return body

def skine():
    d='M59 36 48 11 89 12 104 42Q142 13 197 32l17-22 28 8-22 42 29-4 10 44-26 7q8 21-2 41l29 37H155l-11-40-32-1 10 40H31q-3-26 30-31l-17-31Q7 81 59 36Z'
    b=cut(d,BLACK)
    b+=path('M68 19l16 36M116 145l20 38M207 112l16 37M184 39l-6 31M202 37l3 33','none',PAPER,5)
    b+=circle(213,109,20,PAPER)+ellipse(213,109,7,14,BLACK,'none',0)
    b+=word('SKINE',27,69,203,38,'bold',PAPER)
    b+=label('APPLESKINE CREATIVE',63,121,100,6,PAPER)+label('STUDIOS / DEPARTMENT',63,131,100,6,PAPER)
    b+=circle(177,55,3,PAPER)+circle(187,49,3,PAPER)
    return b

def heavy():
    d='M14 30H220q20 0 12 20l-3 33q32-3 38 26 11 47-28 51H15q-12 0-10-14l4-94Q4 32 14 30Z'
    b=cut(d,BLACK,'#bc9e48')
    for y in range(38,154,4): b+=path(f'M18 {y}H222',stroke='#aeb0a7',sw=.7)
    b+=rect(12,35,126,62,BLACK)+word('HEAVY',14,38,121,24,'bold',PAPER)+word('PEDAL',14,68,121,24,'bold',PAPER)
    b+=rect(14,111,46,42,BLACK)+word('09',17,116,41,31,'bold',PAPER)+label('ESTABLISHED',16,107,43,5,PAPER)
    b+=ellipse(157,131,30,21,PAPER,'none',0)+ellipse(230,131,28,24,PAPER,'none',0)
    b+=path('M156 129l28-28 33 30h-61l14-49h34M181 99l21-20h23m-18-4 8 18',stroke=PAPER,sw=9)
    b+=path('M174 81q-13-17 1-25 0-23 16-18 14-16 23-1 17-4 19 9 12 20-10 28l-10 35-30-7Z',PAPER,'none',0)
    b+=circle(212,48,3,BLACK)+path('m216 59 9 2-10 8m-20-9-17 13',stroke=BLACK,sw=2)
    return b

def cloud(a='stegg',b='MELLOW'):
    d='M26 52q-15-25 13-29h50l8-15 20 10 10-13 15 20h85q30 0 20 25l-2 15q23 0 21 25 19 23-4 44 0 30-28 29-19 28-46 8-21 22-46 3-23 20-49 0-31 15-43-10-31 7-32-21-21-18-4-37-11-27 12-34Z'
    r=cut(d,'#d2fa6e')
    r+=word(a,18,45,229,61,'bold',BLACK)
    r+=word(b,15,111,235,46,'bubble',PAPER,BLACK,2)
    r+=label('0000  ✳',29,39,48,9)+label('MONETIZATION',151,35,84,6)+label('001.05004004403°N / PERSONAL COLLECTION',52,164,174,5)
    return r

def wcam(a='WCAM'):
    b=circle(140,100,88,'#fb7777',BLACK,5)+circle(140,100,79,'none',BLACK,2)
    for i in range(5):
      yy=37+i*8; width=27+i*8
      b+=ellipse(140,yy,width,3,BLACK,'none',0)+ellipse(140,200-yy,width,3,BLACK,'none',0)
    b+=word(a,77,79,126,39,'tall',PAPER)
    return b

def wildchild():
    d='M35 9H205q15 0 15 15v28h25q12 0 12 15v123H30V21q0-12 5-12Z'
    return path(d,'#f07479','#f07479',7)+path(d,BLACK,BLACK,2)+word('WILD',44,21,154,44,'tall',PAPER)+word('CHILD',44,70,174,44,'tall',PAPER)+word('MUSIC',44,119,191,44,'tall',PAPER)+label('MANAGEMENT   PUBLISHING   CONSULTING',43,184,202,6,PAPER)+circle(218,18,5,'none',BLACK,1)

def seal(title='VITERI MUSIC'):
    b=circle(140,100,91,'#355a9c',BLACK,4)+circle(140,100,84,'none',PAPER,1)+circle(140,100,65,PAPER,BLACK,2)
    b+=f'<defs><path id="arc-top" d="M59 105a81 81 0 1 1 162 0"/><path id="arc-bottom" d="M221 99a81 81 0 1 1-162 0"/></defs>'
    for arc in ['arc-top','arc-bottom']:
      b+=f'<text fill="{PAPER}" font-size="12" font-family="Arial,sans-serif" letter-spacing="2"><textPath href="#{arc}" startOffset="50%" text-anchor="middle">2024 • {escape(title)} • 2024</textPath></text>'
    b+=path('M111 49h58v102h-58Z',BLACK,'none',0)+path('M90 71h100v58H90Z',BLACK,'none',0)
    b+=eye(140,99,1.2)+path('M140 60v-10m0 100v-10M101 60l15 15m50 52 14 15M99 140l18-16m50-51 13-13',stroke=PAPER,sw=3)
    return b

def projector():
    b=cut('M22 29h62L251 9q17-2 17 17v157H15V43q0-14 7-14Z',BLACK,'#8b9b53')
    for i in range(8):
      b+=path(f'M68 {66+i*3} 232 {25+i*8}h22v{134-i*15}H232L68 {96-i*2}',stroke=PAPER,sw=1.2)
    b+=circle(43,51,11,PAPER)+circle(66,51,11,PAPER)+rect(31,63,46,26,PAPER)+path('m77 65 17-9v39l-17-9Z',PAPER,'none',0)
    b+=word('VOI',25,97,100,51,'bold',PAPER)+word('PRODUCTIONS',25,152,224,19,'bold',PAPER)+label('A MOTION PICTURE COMPANY™',28,181,221,6,PAPER)
    return b

def triangle():
    d='M126 16q14-23 29 0l107 151q13 22-13 24H29q-25-2-12-24Z'
    b=path(d,'#f08b46',BLACK,9)+path('M132 27q8-13 16 0l98 141q7 12-8 12H42q-15 0-8-12Z','none','#b7b957',3)
    b+=word('olb',60,81,163,70,'bold','#edd85a')+label('ON LINCH BREAK STUDIOS',63,165,155,6)+label('01.0555040',82,177,112,8)
    return b

def fatcat():
    return rect(18,58,244,76,PAPER,38,BLACK,3)+ellipse(140,96,113,30,'none',BLACK,1)+word('Fat cat fish',39,74,202,42,'script')

def diamonds():
    return path('m60 100 26-27 26 27-26 27Zm108 0 26-27 26 27-26 27Z',PAPER,BLACK,5)

def face():
    b=path('M36 41q-15 23 5 28l71 86q28 33 56-3l68-81q18-8 7-29M44 70l11-21m177 21-12-21',stroke=BLACK,sw=7)
    b+=path('M89 52q18-18 31 1m44 0q18-18 31 1M104 47v16m74-16v16M104 102q36-46 74 0l-9 26q-29-16-55 0l-10-26ZM130 69q-9 31 13 23',stroke=BLACK,sw=6)
    return b

def spring():
    b=rect(87,9,106,181,'#ff791c',43)
    for y in [39,66,93,120,147]:b+=ellipse(140,y,45,20,'none',BLACK,3)
    return b

def asterisk():
    b=path('M124 18q16-23 33 0l94 150q13 22-12 24H41q-25-2-12-24Z','#302bff','none',0)
    for angle in [0,60,120]:b+=group(path('M140 73v73',stroke=BLACK,sw=12),f'rotate({angle} 140 110)')
    return b

def pixel(rows,accent,x=None,y=None,cell=12):
    width=max(map(len,rows))*cell;height=len(rows)*cell
    if x is None:x=(280-width)/2
    if y is None:y=(200-height)/2
    d=''.join(f'M{x+cx*cell} {y+cy*cell}h{cell}v{cell}h-{cell}Z' for cy,row in enumerate(rows) for cx,c in enumerate(row) if c=='1')
    return f'<path d="{d}" fill="{BLACK}" stroke="{accent}" stroke-width="{cell*1.5}" stroke-linejoin="miter" paint-order="stroke fill"/>'+path(d,BLACK,'none',0)

def alien():
    rows=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000']
    return pixel(rows,PAPER,cell=16)

def fps(a='24 FPS'):
    b=rect(15,62,250,73,'#fb50d2')
    b+=word(a,29,79,164,36,'bold')+path('m222 77 23 44m0-44-23 44',stroke=BLACK,sw=6)
    return b

def cross():
    d='M104 9h65v37h39v69h-39v74h-65v-36H65V84h39Z'
    return path(d,PAPER,'none',0)

def receipt():
    b=''
    bands=[(47,30,169),(30,54,206),(63,78,175),(15,102,223),(45,126,169),(24,150,217)]
    for i,(x,y,w) in enumerate(bands):
      b+=rect(x,y,w,24,'#149b61')+label(['THE WORLD WIDE WEB','IS STILL A STRANGE PLACE','KEEP EXPLORING / KEEP MAKING','GOOD IDEAS ARE EVERYWHERE','DO NOT FEED THE ALGORITHM','SM — INTERNET FIELD NOTES'][i],x+8,y+15,w-16,7)
    return b

def globe(a=None):
    b=circle(140,100,84,PAPER,BLACK,3)+circle(140,100,77,'none',BLACK,1)
    b+=ellipse(140,100,37,80)+ellipse(140,100,79,29)+path('M63 71q77 31 154 0M64 128q76-33 152 0M140 21v157',stroke=BLACK,sw=1.5)
    # Deliberately asymmetric grinning face over the cartographic lines.
    b+=path('M88 90q15-19 35-4m31 0q20-19 41 0M91 99l32-4m30-2 35 4M126 94q-8 20 9 19l12-8M84 115q50 43 113-4l-9 29q-58 34-94-5l-10-20Z',PAPER,BLACK,3)
    b+=path('M89 121q47 19 103-5M99 134q40 14 86-6M112 128l2 15m19-13v17m20-18-1 17m19-22-3 16',stroke=BLACK,sw=2)
    if a:b+=label(a,90,175,100,7)
    return b

def spinner():
    b=rect(67,27,146,146,'#d5fc3d')
    for i in range(12):
      angle=i*math.pi/6;x=140+42*math.cos(angle);y=100+42*math.sin(angle)
      b+=circle(round(x,2),round(y,2),5.3-i*.2,BLACK)
    return b

def measure():
    b=''
    for i,c in enumerate(['#d1ff32','#e7e8e1','#1b3cff','#ec2526','#e8e5d9']):b+=rect(104,17+i*32,72,32,c)
    return b

def gradient():
    return '<defs><linearGradient id="ramp"><stop stop-color="#07150e"/><stop offset=".5" stop-color="#00a983"/><stop offset="1" stop-color="#1de4ce"/></linearGradient></defs>'+rect(18,74,244,53,'url(#ramp)')

def bymark(a='BY'):
    mask='<defs><mask id="letter-cuts"><rect x="0" y="0" width="280" height="200" fill="white"/><path d="M63 43h150M63 83h150M63 122h150" stroke="black" stroke-width="7"/></mask></defs>'
    b=mask+'<g mask="url(#letter-cuts)">'+word(a,77,27,126,115,'bold','#1823d9')+'</g>'
    return b+label('LONG GONG' if a=='BY' else 'SAHIL MENGJI',79,167,123,13,'#1823d9')

BIRD=['110000000000','011000000000','001111111110','001000000010','001111111110','000111111100','001000000000','011111111000','000000000000']
CAM=['1111111000000000','1000001111111110','1000001111111111','1111111111111110','0100010000000000','0101010000000000','0110110000000000']
MUG=['00011111000','00100000100','01111111110','00011111000','00111011000','01111011000','11011011000','11011011000','11111011000','01111111000']
PAPERGRID=['1111111000','1111111100','1101110110','1111110111','1101110111','1111110111','1111110111','1111111111','0111111111']
GOBLET=['0001111000','0001001000','0001111000','0000110000','0001111000','0011001100','0110000110','1111111111']
CAR=['0000111110000','0001100011000','0011000001100','0111111111110','1100000000011','1101100011011','1111100011111']

def blackbus(kind):
    configs={'bird':(BIRD,'#ffa678',15),'camera':(CAM,'#62c5df',12),'mug':(MUG,'#5b9b68',14),'paper':(PAPERGRID,'#f4f8c7',14),'goblet':(GOBLET,'#a69aca',16),'car':(CAR,'#526ce1',14)}
    rows,color,cell=configs[kind];b=pixel(rows,color,cell=cell)
    if kind=='paper':
      b=path('M60 19h112l49 52v113H60Z','#f4f8c7','none',0)+path('M173 22v49h44M73 145h126v27H98Z',BLACK,'none',0)+rect(89,50,16,16,BLACK)+rect(89,83,16,16,BLACK)+rect(89,116,16,16,BLACK)
      b+=label('BLACK BUS',105,163,85,9,PAPER)
    elif kind=='bird':b+=label('BLACK',100,83,44,7)+label('BUS',100,92,30,7)
    elif kind=='camera':b+=label('BLACK BUS',61,98,64,7,PAPER)
    elif kind=='mug':b+=label('BLACK',132,72,42,7,color)+label('BUS',138,82,30,7,color)
    elif kind=='goblet':b+=rect(98,153,85,13,color)+label('BLACK BUS',100,163,80,7)
    elif kind=='car':b+=label('BLACK',122,112,40,7,PAPER)+label('BUS',128,122,28,7,PAPER)
    return b

DESIGNS=[
 ('collection-2024','Collection Graphic 2024','graphic','#81b5f5',collection()),
 ('skine-00','Skine / 00','graphic',BLACK,skine()),
 ('heavy-pedal','Heavy Pedal 09','graphic',BLACK,heavy()),
 ('stegg','Stegg / Monetization','graphic','#d2fa6e',cloud()),
 ('wcam','WCAM','graphic','#fb7777',wcam()),
 ('wild-child','Wild Child Music','graphic',BLACK,wildchild()),
 ('viteri-music','Viteri Music Seal','graphic','#355a9c',seal()),
 ('voi-productions','VOI Productions','graphic',BLACK,projector()),
 ('olb-studios','OLB Studios','graphic','#f08b46',triangle()),
 ('fat-cat-fish','Fat Cat Fish','graphic',PAPER,fatcat()),
 ('diamond-mark','Double Diamond','graphic',BLACK,diamonds()),
 ('face-mark','Hands Up / Face','graphic',BLACK,face()),
 ('design-sharing','Design Sharing / 设计分享','graphic',BLACK,rect(18,62,244,76,BLACK,22)+word('设计分享',43,79,194,40,'cjk',PAPER)),
 ('spring-loaded','Spring Loaded','signals','#ff791c',spring()),
 ('asterisk-triangle','Asterisk Triangle','signals','#302bff',asterisk()),
 ('pixel-alien','Space Invader','signals',BLACK,alien()),
 ('24-fps','24 FPS / X','signals','#fb50d2',fps()),
 ('pixel-cross','Pixel Cross','signals',PAPER,cross()),
 ('green-receipt','Green Field Notes','signals','#149b61',receipt()),
 ('grin-globe','Grinning Globe','signals',PAPER,globe()),
 ('dot-spinner','Dot Spinner','signals','#d5fc3d',spinner()),
 ('rgb-measure','RGB Measure','signals','#1b3cff',measure()),
 ('green-ramp','Green Signal Ramp','signals','#00a983',gradient()),
 ('checker-mark','Red / White Checker','signals','#ed323d',rect(100,60,40,40,'#ed323d')+rect(140,60,40,40,PAPER)+rect(100,100,40,40,PAPER)+rect(140,100,40,40,'#ed323d')),
 ('long-gong','BY / Long Gong','pixel','#1823d9',bymark()),
 ('black-bus-bird','Black Bus / Bird','pixel','#ffa678',blackbus('bird')),
 ('black-bus-camera','Black Bus / Camera','pixel','#62c5df',blackbus('camera')),
 ('black-bus-mug','Black Bus / Mug','pixel','#5b9b68',blackbus('mug')),
 ('black-bus-paper','Black Bus / Paper','pixel','#f4f8c7',blackbus('paper')),
 ('black-bus-goblet','Black Bus / Goblet','pixel','#a69aca',blackbus('goblet')),
 ('black-bus-car','Black Bus / Car','pixel','#526ce1',blackbus('car')),
 ('rabbit-holes','Rabbit Holes','vault','#d2fa6e',cloud('RABBIT','HOLES')),
 ('internet-gems','Internet Gems','vault','#81b5f5',collection('INTERNET','GEMS')),
 ('wild-web','Wild Web','vault','#fb7777',wcam('WILD WEB')),
 ('sm-studio','SM Studio','vault','#1823d9',bymark('SM')),
 ('click-here','Click Here','vault','#fb50d2',fps('CLICK')),
 ('good-eye','Good Eye','vault','#355a9c',seal('GOOD EYE')),
 ('tiny-planet','Tiny Planet','vault',PAPER,globe('TINY PLANET')),
]
for ident,title,section,color,body in DESIGNS:
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 300 220" role="img" aria-label="{escape(title)}"><title>{escape(title)}</title>{body}</svg>'
    (OUT/f'{ident}.svg').write_text(svg)
registry='// Generated by scripts/generate-stickers.py. Artwork lives in public/stickers/.\nexport const STICKERS = '+json.dumps([[i,t,s,c] for i,t,s,c,_ in DESIGNS],indent=2)+' as const\nexport type StickerId = (typeof STICKERS)[number][0]\n'
(ROOT/'components/stickers/sticker-registry.ts').write_text(registry)
print(f'Wrote {len(DESIGNS)} outlined SVG compositions.')
