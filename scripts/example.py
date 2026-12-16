"""Regenerate fictional examples with ReportLab. Run from the repository root."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, A1, landscape
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
import pypdfium2 as pdf

base = Path('examples/stand')
base.mkdir(parents=True, exist_ok=True)
navy, green, line, gray = '#123242', '#087C70', '#AAC3CC', '#526C77'

def start(file, size, title):
    global c, W, H
    W,H=size
    c=canvas.Canvas(str(base/file), pagesize=size, invariant=1, pageCompression=1)
    c.setTitle(title)
    c.setAuthor('Brief Review examples')

def text(x,y,s,pt=12,col=navy,b=False):
    c.setFillColor(HexColor(col))
    c.setFont('Helvetica-Bold' if b else 'Helvetica', pt)
    c.drawString(x,H-y,s)

def rect(x,y,w,h,stroke=line,fill=None,lw=1):
    c.setStrokeColor(HexColor(stroke))
    c.setLineWidth(lw)
    if fill: c.setFillColor(HexColor(fill))
    c.rect(x,H-y-h,w,h,stroke=1,fill=int(bool(fill)))

def rule(x,y,a,b,col=navy,lw=1):
    c.setStrokeColor(HexColor(col))
    c.setLineWidth(lw)
    c.line(x,H-y,a,H-b)

start('brief.pdf', A4, 'Display stands | Approved brief')
rect(0,0,W,112,navy,navy)
text(43,42,'FIELDWORK    /    EVENT OPERATIONS',11,'#91DFD3',True)
text(43,85,'Visitor information stands',26,'#FFFFFF',True)
text(43,152,'K-01    /    Approved brief    /    Revision B',13,green,True)
text(43,197,'Scope',18,navy,True)
text(43,227,'Supply three freestanding information displays for the autumn fair.')
text(43,253,'Each stand requires four display pockets.',12,navy,True)
text(43,279,'Required edge gap: 16 mm.',12,navy,True)
text(43,305,'Check the fabrication drawing K-02 against this brief before ordering.')
rule(43,337,551,337,line)
text(43,382,'Commercial terms',18,navy,True)
for i,s in enumerate(['Quantity: 3 stands','Quoted price: USD 240 per stand','Production budget: USD 750']):
    rect(43,406+i*48,505,48,line,'#EFF7F6' if i==1 else '#FFFFFF')
    text(58,435+i*48,s,13,navy,True)
text(43,600,'Compare production prices before tax. Do not include optional services.')
text(43,626,'All sizes are in millimetres unless specified otherwise.')
rule(43,759,551,759,line)
text(43,790,'FICTIONAL EXAMPLE    /    01',10,gray,True)
c.showPage()
c.save()

start('drawing.pdf', landscape(A1), 'K-02 | Front elevation')
rect(32,32,W-64,H-64,navy,None,3)
text(83,112,'K-02    /    VISITOR INFORMATION STAND',38,navy,True)
text(83,158,'FRONT ELEVATION     /     All dimensions in mm     /     Not to scale',22,gray)
rule(32,204,W-32,204,navy,2)
rect(245,330,875,1090,navy,'#F4F9F9',5)
rect(295,400,775,123,green,green)
text(351,485,'INFORMATION',59,'#FFFFFF',True)
for idx in range(4):
    x=310+(idx%2)*398
    y=587+(idx//2)*385
    rect(x,y,342,318,navy,'#FFFFFF',3)
    rect(x+36,y+30,270,260,line,'#F5F7F7',1)
    text(x+134,y+171,'P'+str(idx+1),38,green,True)
    rule(x,y+238,x+342,y+238,navy,3)
rect(190,1420,985,41,navy,'#DFEBEC',4)
rule(245,254,1120,254)
for x in (245,1120):
    rule(x,234,x,312)
    rule(x-9,263,x+9,245,navy,3)
text(642,243,'820',20,navy,True)
rule(168,330,168,1420)
for y in (330,1420):
    rule(149,y,222,y)
    rule(159,y+9,177,y-9,navy,3)
text(83,880,'1720',22,navy,True)
rect(1360,330,851,690,navy,None,3)
text(1406,393,'DETAIL A    /    POCKET EDGE',26,green,True)
rect(1550,471,518,406,navy,'#ECF3F5',3)
rect(1632,578,370,245,navy,'#FFFFFF',3)
rule(1550,925,1632,925,navy,2)
for x in (1550,1632):
    rule(x,886,x,947)
    rule(x-8,933,x+8,917,navy,3)
text(1662,934,'EDGE GAP  14 mm',20,navy,True)
text(1365,1125,'NOTES',24,navy,True)
text(1365,1174,'01    Verify dimensions against K-01 before production.',21)
text(1365,1220,'02    Pocket inserts are removable.',21)
text(1365,1266,'03    Dimensions govern over scale.',21)
rule(32,H-154,W-32,H-154,navy,2)
text(84,H-87,'FIELDWORK    /    FICTIONAL EXAMPLE',22,gray,True)
text(1440,H-87,'K-02      |      ISSUE 03      |      SHEET 1 OF 1',26,navy,True)
c.showPage()
c.save()

# Raster-only copy for checking the visual path when no text layer exists.
doc=pdf.PdfDocument(base/'drawing.pdf')
page=doc[0]
im=page.render(scale=1.25).to_pil().convert('RGB')
im.save(base/'drawing.png',optimize=True)
page.close()
doc.close()
start('scan.pdf',landscape(A1),'K-02 | Raster copy')
c.drawImage(ImageReader(im),0,0,width=W,height=H)
c.showPage()
c.save()
