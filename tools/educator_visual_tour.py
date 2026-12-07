from pathlib import Path
from io import BytesIO
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from PIL import Image
import re

ROOT="http://127.0.0.1:8765/v03/"
OUT=Path("showcase-output"); OUT.mkdir(exist_ok=True)
PAGES=[
 ("01","Educator showcase","Two connected experiences for accessible instrumental learning.","demo.html","body .cards",["Student experience: structured lessons, free practice and Arcade.","Teacher workspace: lesson design, assignments and formative evidence."]),
 ("02","Student dashboard","An individualized path from the next assignment to independent practice.","student.html?classroom=1","#dashboard:not([hidden])",["Instrument and avatar identify the learner's current profile.","Lessons show completion and lead students into assigned activities."]),
 ("02a","Student lesson","See the activities in an assigned lesson and how completion is tracked.","assigned-activity.html?id=demo-assignment-2&playerId=Maya","#work:not([hidden])",["The activity sequence and clear directions organize the student's next steps.","Completed activities are marked; students can practice them again."]),
 ("03","Free Practice","Read, Listen, Play and Create: independent access to musical skills.","student.html?classroom=1#practice","#practice:not([hidden])",["Students choose activities by musical purpose.","Practice settings carry into each activity."]),
 ("04","Note Detective","Connect staff position, solfège and note recognition.","student-note.html?instrument=Flute&pitches=0%2C1%2C2","body",["Students identify notes on the unified staff.","Color and optional audio supports can be adjusted."]),
 ("04a","Finger Finder","Connect staff notation to instrument-specific fingering.","student-fingering.html?instrument=Flute&mode=note&pitches=0%2C1%2C2","body",["Match notes to fingerings using the shared musical vocabulary."]),
 ("05","Rhythm Echo","Listen and reproduce short rhythmic patterns.","student-rhythm.html?instrument=Flute&mode=echo&rhythms=ta%2Ctadi%2Crest","body",["Rhythm practice supports repeated attempts.","Students work with quarter notes, paired eighths and rests."]),
 ("06","Melody Maker","Create musical ideas using the accessible notation system.","melody-maker.html?instrument=Flute","body",["Students place rhythms and pitches on a staff.","Playback connects the written composition to sound."]),
 ("07","Pitch Runner","An interactive arcade game reinforcing pitch recognition.","student.html?classroom=1#arcade-pitch-runner",".ub-arcade-frame",["Choose a level and answer using solfège or instrument fingerings.","The arcade stays within the student dashboard."]),
 ("08","Classroom workspace","Manage a fictional roster and access individual learning profiles.","teacher-classroom.html","#workspace:not([hidden])",["Teachers can manage student access and review assignments.","All displayed accounts and records in this demo are fictional."]),
 ("09","Classroom skills","Review evidence for pitches, rhythms and fingerings.","teacher-classroom.html","#workspace:not([hidden])",["Class-level summaries highlight areas for reinforcement.","Sample scores are synthetic and are not student assessment results."]),
 ("09a","Student learning profile","Explore one learner's pitch, rhythm and fingering evidence.","teacher-classroom.html","#workspace:not([hidden])",["Individual skill summaries cover all five pitches and five rhythm types.","Open detailed reports, review progress over time or create targeted practice."]),
 ("10","Teacher Studio","Configure activity sequences and learning supports.","teacher-studio.html","body",["Select musical vocabulary, activity length and success goals.","Build a reusable sequence and assign it to a class or individual."]),
 ("11","Teaching Library","Save, edit and reuse instructional resources.","teaching-library.html","#items",["Organize lessons, activities and adapted music.","Export and import reusable teaching content."]),
 ("12","Music Designer","Adapt notation for accessible repertoire practice.","music-designer.html","body",["Import supported MusicXML material and select an excerpt.","Use adapted music for practice and lesson planning."]),
]
def go(page,url,selector):
 page.goto(ROOT+url,wait_until="domcontentloaded")
 page.locator(selector).first.wait_for(state="visible",timeout=15000)
 page.wait_for_timeout(700)
 page.evaluate("document.fonts.ready")
 page.evaluate("window.scrollTo(0,0)")
def snap(page,item):
 num,title,sub,url,selector,notes=item
 go(page,url,selector)
 if num=="09":
  page.get_by_role("button",name="Skills",exact=True).click(timeout=10000)
  page.wait_for_timeout(700)
 if num=="09a":
  page.get_by_role("button",name="View learning profile for Maya",exact=True).first.click(timeout=10000)
  page.locator(".teacher-profile-heading").wait_for(state="visible",timeout=10000)
  page.wait_for_timeout(500)
 if num in ("09","09a"):
  page.locator(".teacher-overview-grid").wait_for(state="visible",timeout=10000)
  assert page.locator(".teacher-overview-item").count()==15, "Expected all 15 skill cells"
  assert page.locator(".teacher-overview-unassessed").count()==0, "Missing skill evidence"
  if num=="09":
   assert "8 active students" in page.locator(".teacher-overview-context").first.inner_text(), "Expected eight fictional learners"
  # Frame the full skills report instead of cutting off lower rows.
  page.set_viewport_size({"width":1440,"height":1020})
  page.wait_for_timeout(200)
  heading=page.locator(".teacher-profile-heading" if num=="09a" else ".teacher-overview-heading")
  heading.evaluate("(el)=>window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+window.scrollY-85))")
  page.wait_for_timeout(200)
  bottom=page.locator(".teacher-overview-grid").evaluate("(el)=>el.getBoundingClientRect().bottom")
  if bottom>1010:
   page.set_viewport_size({"width":1440,"height":max(1020,int(bottom+35))})
   page.wait_for_timeout(200)
  assert page.locator(".teacher-overview-grid").evaluate("(el)=>el.getBoundingClientRect().bottom<=innerHeight"), "Skills report cropped"
 else:
  page.set_viewport_size({"width":1440,"height":900})
 if num=="02a":
  assert page.locator("#activitySteps article").count()==3, "Lesson sequence did not load"
  assert page.locator("#activitySteps article.done").count()==1, "Lesson completion marker missing"
 if num=="04a":
  page.wait_for_timeout(500)
 if num=="07":
  frame=page.frame_locator(".ub-arcade-frame")
  frame.locator("#go").wait_for(state="visible",timeout=12000)
  frame.locator("#go").click(timeout=5000)
  page.wait_for_timeout(500)
 if num=="11":
  page.locator(".library-item").first.wait_for(state="visible",timeout=8000)
 assert not re.search(r"rezonate",page.locator("body").inner_text(),re.I),title+" contains old branding"
 if num in ("02","03","08","09") and page.locator("#login").count() and page.locator("#login").is_visible(): raise RuntimeError("Unexpected sign-in screen: "+title)
 page.screenshot(path=str(OUT/(num+".png")),animations="disabled",full_page=False)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
 page=browser.new_page(viewport={"width":1440,"height":900},device_scale_factor=1.5)
 for item in PAGES:
  snap(page,item)
 browser.close()
pdf=canvas.Canvas(str(OUT/"Unified_Band_Visual_Tour_Expanded.pdf"),pagesize=(960,680))
pdf.setTitle("Unified Band | Educator Visual Tour")
for page_number,(num,title,sub,url,selector,notes) in enumerate(PAGES,1):
 pdf.setFillColorRGB(.96,.97,.99);pdf.rect(0,0,960,680,fill=1,stroke=0)
 pdf.setFillColorRGB(.08,.15,.25);pdf.rect(0,596,960,84,fill=1,stroke=0)
 pdf.setFillColorRGB(1,.68,.32);pdf.setFont("Helvetica-Bold",11);pdf.drawString(28,655,"UNIFIED BAND  /  EDUCATOR VISUAL TOUR")
 pdf.setFillColorRGB(1,1,1);pdf.setFont("Helvetica-Bold",24);pdf.drawString(28,624,title)
 pdf.setFillColorRGB(.82,.88,.96);pdf.setFont("Helvetica",11);pdf.drawString(28,606,sub)
 img=Image.open(OUT/(num+".png"))
 scale=min(900/img.width,465/img.height);w,h=img.width*scale,img.height*scale
 pdf.setFillColorRGB(.82,.86,.91);pdf.roundRect((960-w)/2-3,119+(465-h)/2-3,w+6,h+6,5,fill=1,stroke=0)
 pdf.drawImage(ImageReader(img),(960-w)/2,119+(465-h)/2,width=w,height=h)
 for i,n in enumerate(notes):
  pdf.setFillColorRGB(.96,.48,.12);pdf.circle(32,91-i*21,3,fill=1,stroke=0)
  pdf.setFillColorRGB(.08,.15,.25);pdf.setFont("Helvetica",12);pdf.drawString(44,87-i*21,n)
 pdf.setFillColorRGB(.30,.39,.49);pdf.setFont("Helvetica",9);pdf.drawString(28,20,"ACTUAL BROWSER CAPTURE  |  DEMONSTRATION BUILD  |  FICTIONAL DATA ONLY")
 pdf.drawRightString(932,20,str(page_number).zfill(2)+" / "+str(len(PAGES)).zfill(2));pdf.showPage()
pdf.save()
print("Created "+str(len(PAGES))+" browser screenshots and visual tour PDF.")
