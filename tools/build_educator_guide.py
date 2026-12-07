
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from PIL import Image
from pathlib import Path
D=Path('showcase-input')
OUT='v03/Unified_Band_Educator_Guide.pdf'
for n,f in [('Regular','Lato-Regular.ttf'),('Bold','Lato-Bold.ttf'),('Heavy','Lato-Heavy.ttf'),('Italic','Lato-Italic.ttf')]:pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/lato/'+f))
pdfmetrics.registerFontFamily('Regular',normal='Regular',bold='Bold',italic='Italic',boldItalic='Bold')
NAVY='#101e34'; BLUE='#203e62'; GOLD='#ffda75'; ORANGE='#c65a00'; BRIGHT='#f58a23'; TEXT='#182b42'; MUTED='#52667e'; RULE='#d6dee8'; PALE='#edf2f7'
URL='https://demo-educator-showcase.unified-band.pages.dev/v03/demo.html'
W,H=612,792; M=36; CW=540; FOOT=43
c=canvas.Canvas(OUT,pagesize=(W,H),pageCompression=1);c.setTitle('Unified Band | Educator Guide');c.setAuthor('Unified Band')
styles={}
for key,size,leading,font,col in [('body',12,16,'Regular',TEXT),('intro',13,18,'Regular',TEXT),('small',10.5,14,'Regular',MUTED),('caption',10,13,'Regular',MUTED),('sub',12,16,'Regular',MUTED),('h2',15,18,'Bold',NAVY),('call',11.5,15,'Regular',NAVY)]:styles[key]=ParagraphStyle(key,fontName=font,fontSize=size,leading=leading,textColor=HexColor(col),spaceBefore=0,spaceAfter=0)
def fill(color):c.setFillColor(HexColor(color))
def rect(x,y,w,h,col,r=0):
 fill(col)
 if r:c.roundRect(x,y,w,h,r,fill=1,stroke=0)
 else:c.rect(x,y,w,h,fill=1,stroke=0)
def text(x,y,s,size=11,font='Regular',col=TEXT):
 fill(col);c.setFont(font,size);c.drawString(x,y,s)
def para(s,x,y,w=CW,style='body',gap=0):
 p=Paragraph(s,styles[style]);_,h=p.wrap(w,1000);p.drawOn(c,x,y-h);return y-h-gap
def logo(x,y,size=33):
 rect(x,y,size,size,'#14263e',size*13/64)
 for bx,by,bw,bh in [(10,23,8,18),(22,16,8,31),(34,9,8,45),(46,19,8,26)]:
  c.saveState(); path=c.beginPath();path.roundRect(x+bx*size/64,y+(64-by-bh)*size/64,bw*size/64,bh*size/64,bw*size/128);c.clipPath(path,stroke=0,fill=0)
  for j in range(16):
   t=j/15;c.setFillColor(Color((245+10*t)/255,(138+77*t)/255,(35+71*t)/255));c.rect(x+bx*size/64,y+j*size/16,bw*size/64,size/16+.1,fill=1,stroke=0)
  c.restoreState()
def base(n,section):
 rect(0,0,W,H,'#ffffff');rect(0,H-64,W,64,NAVY);rect(0,H-66,W,2,GOLD)
 logo(M,H-50,34);text(M+45,H-29,'Unified Band',18,'Heavy','#ffffff');text(M+46,H-43,'EDUCATOR GUIDE',8,'Bold','#d4e0ef')
 c.setFont('Bold',9);fill(GOLD);c.drawRightString(W-M,H-37,section.upper())
 c.setStrokeColor(HexColor(RULE));c.line(M,FOOT,W-M,FOOT)
 text(M,27,'UNIFIED BAND  /  EDUCATOR SHOWCASE',8,'Bold',MUTED);c.setFont('Regular',8.5);fill(MUTED);c.drawRightString(W-M,27,f'{n:02d} / 10')
def title(n,section,name,deck):
 base(n,section);y=H-91
 text(M,y,name,26,'Heavy',NAVY);y-=13
 return para(deck,M,y,style='sub',gap=14)
def heading(s,y):return para(s,M,y,style='h2',gap=5)
def figure(key,y,label,crop=None,maxh=250):
 im=Image.open(D/(key+'.png')).convert('RGB')
 if crop:
  a,b,d,e=crop;im=im.crop((round(a*im.width),round(b*im.height),round(d*im.width),round(e*im.height)))
 scale=min(CW/im.width,maxh/im.height);w=im.width*scale;h=im.height*scale;x=M+(CW-w)/2
 c.setStrokeColor(HexColor(RULE));c.setLineWidth(.8);c.roundRect(x-1,y-h-1,w+2,h+2,3,fill=0,stroke=1)
 c.drawImage(ImageReader(im),x,y-h,w,h)
 return para(label,M,y-h-7,style='caption',gap=13)
def insight(y,eyebrow,body):
 p=Paragraph(body,styles['call']);_,ph=p.wrap(CW-28,500);h=ph+39
 rect(M,y-h,CW,h,PALE,7);rect(M,y-h,4,h,BRIGHT)
 text(M+14,y-16,eyebrow.upper(),9,'Bold',ORANGE);p.drawOn(c,M+14,y-23-ph)
 return y-h-12
def finish(y):
 print('page',c.getPageNumber(),'bottom',round(y,1))
 if y<FOOT+2: raise RuntimeError('page overflow '+str(y))
 c.showPage()
base(1,'The approach');y=H-103
text(M,y,'Different pathways.',32,'Heavy',NAVY);text(M,y-37,'Meaningful musicianship.',30,'Heavy',NAVY);y-=57
y=para('An accessible approach to beginning instrumental music education',M,y,style='intro',gap=20)
sections=[
('Who Unified Band is for','Unified Band was developed for middle school learners, primarily students in sub-separate autism programs, who may encounter barriers when conventional instrumental instruction requires multiple complex skills at once. The approach is designed to support meaningful participation in music while recognizing variability across learners. Its principles can also inform differentiated instruction in beginning band, orchestra and other inclusive ensembles.'),
('A shared musical language','The Unified Clef uses a consistent five-line staff and movable-Do solfège across instruments: DO is concert B-flat on the second line. Boomwhacker-inspired pitch colors and instrument-specific fingering references connect what students see, hear, say and do. Standard rhythmic symbols are taught from the beginning. In this program, flute, trumpet, alto saxophone and violin share the notation system; the violin is tuned a half step higher in this program.'),
('Learning the parts of musicianship, then connecting them','Students can develop note recognition, rhythm reading, listening, fingerings and physical technique through focused learning experiences, then connect these skills in performance and creative work. Flexible supports can be maintained, adjusted or gradually faded as appropriate. The objective is independent music-making and meaningful ensemble participation, with a pathway toward conventional notation when that supports the learner’s goals.'),
('What the digital platform adds','The platform extends this pedagogy through structured lessons, independent practice, accessible composition and musical games. Educators can create differentiated activities, assign them to students and use formative practice evidence to identify specific areas for reinforcement. Digital scores inform instruction; they do not replace observation of students playing real instruments.')]
for h,p in sections:y=heading(h,y);y=para(p,M,y,gap=15)
y=insight(y,'The guiding principle','Access is part of instructional design, not an add-on. The goal is not simply to make music easier, but to create more ways for students to become musicians.')
finish(y)
Y=title(2,'Student experience','A common language for music','Consistent pitch representations let students connect staff position, solfège and instrumental action across the ensemble.')
Y=figure('04',Y,'Note Detective: students recognize a note using the shared five-line staff and color-supported solfège choices.',crop=(.15,0,.998,.64),maxh=216)
Y=figure('04a',Y,'Finger Finder: the same staff position is matched to a fingering for the student’s selected instrument.',crop=(.15,0,.998,.65),maxh=216)
Y=insight(Y,'Scaffold toward independence','Color, solfège labels, fingering references and optional audio cues can be adjusted. Supports can be faded when helpful or retained when they enable independent musicianship.')
finish(Y)
Y=title(3,'Student experience','A clear path through a lesson','A personalized dashboard reduces navigational demands and directs students toward the next assigned learning experience.')
Y=figure('02',Y,'Maya’s student homepage identifies her instrument and presents the next lesson with a clear continuation button.',crop=(0,0,1,.53),maxh=181)
Y=figure('02a',Y,'Assigned lesson: students see the activity sequence, instructions, completion markers and a progress indicator.',crop=(0,0,1,.60),maxh=204)
Y=insight(Y,'Support without constant prompting','A predictable sequence, short directions and visible progress help students navigate tasks at their own pace. Repeated practice remains available after completion.')
finish(Y)
Y=title(4,'Student experience','Read, listen, play and create','Free Practice provides multiple entry points into musicianship, organized around musical purposes rather than a single linear sequence.')
Y=figure('03',Y,'Free Practice: four activity categories help students choose how to engage with musical concepts.',crop=(0,0,1,.69),maxh=207)
Y=figure('05',Y,'Rhythm Echo: listening and tapping are practiced separately from pitch reading and instrumental technique.',crop=(.15,0,.998,.76),maxh=219)
Y=insight(Y,'Isolate skills; then integrate them','Reading, aural recognition and rhythmic coordination can be practiced independently, so one area of difficulty need not prevent a learner from making progress in another.')
finish(Y)
Y=title(5,'Student experience','Make music. Play music.','Students are composers, listeners and performers as well as readers. Creative tools and games provide engaging ways to apply musical knowledge.')
Y=figure('06',Y,'Melody Maker: students arrange musical ideas on the staff and hear their compositions through playback.',crop=(.15,0,1,.65),maxh=181)
Y=figure('07',Y,'Pitch Runner: Crystal Moon levels connect real pitch and rhythm vocabulary to musical arcade gameplay.',maxh=300)
Y=para('Games complement instrument instruction rather than replacing it. Pitch Runner reinforces note and fingering recognition through time-sensitive musical decisions.',M,Y,style='body',gap=0)
finish(Y)
Y=title(6,'Teacher workspace','Design differentiated lessons','Teachers select the musical vocabulary, supports, activity sequence and success goals rather than requiring every learner to follow the same pathway.')
Y=figure('10',Y,'Teacher Studio: configure an activity, assemble a lesson and choose classroom or individual recipients.',crop=(.15,0,.998,.99),maxh=280)
Y=figure('11',Y,'Teaching Library: save and reuse lesson sequences and other instructional resources.',crop=(.15,0,.998,.81),maxh=190)
Y=para('Reusable materials make differentiation more manageable: revise a lesson, create a targeted version or assign it again without rebuilding the resource.',M,Y,style='body')
finish(Y)
Y=title(7,'Teacher workspace','Manage the learning environment','An educator can organize classrooms, view assignment progress and connect a student’s profile to the next instructional decision.')
Y=figure('08',Y,'Demo Beginning Band: roster, instrument and avatar information, assignment progress and access to learning profiles. The visible cards show part of the eight-student roster.',maxh=338)
Y=heading('An eight-student demonstration classroom',Y)
Y=para('Maya and Leo (flute), Jordan and Amara (trumpet), Sofia and Zoe (alto saxophone), and Eli and Nico (violin). Each fictional learner has a distinct set of practice results across pitches, rhythms and fingerings.',M,Y,gap=15)
Y=insight(Y,'Manageable differentiation','Assign activities to a class, an individual or a targeted group. The classroom view links directly to each learning profile so teachers can plan what comes next.')
finish(Y)
Y=title(8,'Teacher workspace','See patterns across the class','The classroom skills dashboard aggregates detailed practice evidence, making it easier to identify concepts that may need additional instruction.')
Y=figure('09',Y,'Classroom skills: all eight fictional students have evidence for five pitches, five rhythm types and five corresponding fingerings.',crop=(.163,.057,.985,.727),maxh=376)
Y=heading('From evidence to instruction',Y)
Y=para('In this illustrative class, SOL and half rests have lower match rates than the earlier pitch and rhythm vocabulary. An educator could open the detailed report, compare task and support conditions, and assign targeted reinforcement.',M,Y,gap=13)
Y=insight(Y,'Interpret carefully','These are sample first-response practice results across recorded tasks, not proficiency grades or measurements of physical instrumental performance. Class summaries weight assessed students equally.')
finish(Y)
Y=title(9,'Teacher workspace','Understand one learner','An individual learning profile helps educators distinguish between broad areas of musicianship and the specific concepts that need reinforcement.')
Y=figure('09a',Y,'Maya’s learning profile: skill-level evidence, detailed reports, targeted activity creation and additional performance history.',crop=(.165,.055,.985,.85),maxh=389)
Y=heading('A more precise next step',Y)
Y=para('Maya’s fictional profile suggests that SOL fingerings and half rests may need further attention. The teacher can create a focused activity rather than assign more generic practice, then examine subsequent evidence alongside in-person instrumental observation.',M,Y,gap=12)
Y=insight(Y,'Formative, not summative','Review results in context: musical supports, task settings and number of attempts can all affect performance. A score is a starting point for instructional inquiry.')
finish(Y)
Y=title(10,'Teacher workspace','Extend the repertoire','Music Designer and the Teaching Library support the creation and reuse of accessible practice materials for repertoire that matters to the ensemble.')
Y=figure('12',Y,'Music Designer: import supported MusicXML notation and adapt it for accessible practice materials.',crop=(0,0,1,.77),maxh=250)
Y=heading('Try the educator showcase',Y)
Y=para('The prototype is designed for a guided conversation with music educators. Open the student homepage, enter an assigned lesson, explore Free Practice or Arcade, then switch to Teacher Studio and the classroom learning profiles.',M,Y,gap=14)
rect(M,Y-44,CW,44,NAVY,8);text(M+14,Y-17,'OPEN THE INTERACTIVE DEMO',10,'Bold',GOLD);text(M+14,Y-33,'Unified Band Educator Showcase',14,'Bold','#ffffff');c.linkURL(URL,(M,Y-44,W-M,Y),relative=0,thickness=0);Y-=56
Y=para('<link href="'+URL+'" color="#203e62">demo-educator-showcase.unified-band.pages.dev/v03/demo.html</link>',M,Y,style='small',gap=11)
Y=para('The showcase runs with fictional records and browser-local changes. Live student services are disabled. It is for educator review only, not student use. All screenshots are actual captures from the demonstration build; instructional impact remains to be evaluated through classroom implementation.',M,Y,style='small')
finish(Y)
c.save();print(OUT)
