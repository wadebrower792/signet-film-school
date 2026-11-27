/* SIGNET AI FILM SCHOOL — course app
   Static site. Access gate is a courtesy lock (code ships in this file by design
   for a static host); progress lives in the student's own browser (localStorage). */
(function(){
"use strict";
var ACCESS_CODE = "SIGNET-FILM-2026";
var INSTRUCTOR_EMAIL = "wadebrower792@gmail.com";
var LS_KEY = "signet_film_school_v1";
var C = window.COURSE;
var TOTAL = C.lessons.length;

/* ---------------- state ---------------- */
function blankState(){ return { unlocked:false, name:"", lessons:{} }; }
var S;
try { S = JSON.parse(localStorage.getItem(LS_KEY)) || blankState(); }
catch(e){ S = blankState(); }
if(!S.lessons) S.lessons = {};
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(S)); }catch(e){} }
function lp(n){ if(!S.lessons[n]) S.lessons[n] = {quizScore:null, passed:false, work:"", feedback:"", done:false}; return S.lessons[n]; }
function doneCount(){ return C.lessons.filter(function(L){ var p=S.lessons[L.n]; return p && p.done; }).length; }
function earnedPoints(){ return C.lessons.reduce(function(a,L){ var p=S.lessons[L.n]; return a + ((p&&p.done)? L.assignment.points : 0); },0); }
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

/* ---------------- gate ---------------- */
var gate = document.getElementById("gate");
function checkGate(){
  if(S.unlocked){ gate.classList.add("hidden"); }
  else { gate.classList.remove("hidden"); document.getElementById("gate-code").focus(); }
}
document.getElementById("gate-btn").addEventListener("click", tryCode);
document.getElementById("gate-code").addEventListener("keydown", function(e){ if(e.key==="Enter") tryCode(); });
function tryCode(){
  var v = document.getElementById("gate-code").value.trim().toUpperCase();
  if(v === ACCESS_CODE){ S.unlocked = true; save(); gate.classList.add("hidden"); render(); }
  else { document.getElementById("gate-err").textContent = "That code doesn't open the school. Check your enrollment delivery and try again."; }
}

/* ---------------- chrome ---------------- */
var view = document.getElementById("view");
function setNav(name){
  document.querySelectorAll("nav.main a").forEach(function(a){ a.classList.toggle("on", a.getAttribute("data-nav")===name); });
  document.getElementById("top-progress").style.width = (doneCount()/TOTAL*100) + "%";
}
function stopVoice(){ try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} }

/* ---------------- router ---------------- */
function render(){
  stopVoice();
  var h = location.hash || "#/";
  var m;
  if(h === "#/" || h === "#" || h === ""){ setNav("home"); viewHome(); }
  else if(h === "#/dashboard"){ setNav("dashboard"); viewDashboard(); }
  else if(h === "#/mentor"){ setNav("mentor"); viewMentor(); }
  else if(h === "#/certificate"){ setNav("certificate"); viewCertificate(); }
  else if((m = h.match(/^#\/lesson\/(\d+)$/))){ setNav(""); viewLesson(parseInt(m[1],10)); }
  else { setNav("home"); viewHome(); }
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", render);

/* ---------------- home ---------------- */
var PIPE = [
 ["Idea Development","Define theme, emotion, and creative vision before touching any tool"],
 ["Story Structure","Three-act architecture, Want/Need framework, scene-by-scene outline"],
 ["Script Writing","AI Layer Method — logline → architecture → outline → full scenes"],
 ["Storyboarding","AI image generation for visual pre-visualization and shot planning"],
 ["Character Design","Character Bibles, Lock Strings, Canonical Reference Frames"],
 ["Scene Generation","Cinematic prompt engineering, Visual Bible, Master Style Prompt"],
 ["AI Video Creation","Runway, Pika, Kling, Luma — Five-Step Generation Workflow"],
 ["Voice Performance","ElevenLabs performance direction, Dialogue Pipeline, lip sync"],
 ["Music & Sound","Temp Track Method, AI scoring, Five Sonic Layers of sound design"],
 ["Editing","Kuleshov Effect, six cut types, DaVinci Resolve workflow"],
 ["Color & Mix","Four-Node grading structure, Fairlight audio, −14 LUFS export"],
 ["Distribution & Monetization","Platform strategy, Content Flywheel, revenue architecture"]
];
function lessonRow(L){
  var p = S.lessons[L.n] || {};
  var chip = p.done ? '<span class="chip done">Completed</span>'
           : (p.passed || (p.work && p.work.length)) ? '<span class="chip prog">In progress</span>'
           : '<span class="chip">' + L.assignment.points + ' pts</span>';
  return '<a class="lesson-row" href="#/lesson/' + L.n + '">' +
    '<span class="ln">' + String(L.n).padStart(2,"0") + '</span>' +
    '<span class="lt"><b>' + esc(L.title) + '</b><span>Week ' + L.week + ' · ' + esc(L.type) + ' · ' + L.minutes + ' min · ' + L.assignment.points + ' pts</span></span>' + chip + '</a>';
}
function nextLesson(){
  for(var i=0;i<C.lessons.length;i++){ var p=S.lessons[C.lessons[i].n]; if(!p || !p.done) return C.lessons[i]; }
  return null;
}
function viewHome(){
  var dc = doneCount(), nx = nextLesson();
  var cta = dc===TOTAL
    ? '<a class="btn" href="#/certificate">Claim Your Certificate</a>'
    : '<a class="btn" href="#/lesson/' + (nx?nx.n:1) + '">' + (dc===0 ? "Begin Lesson 1" : "Continue — Lesson " + nx.n) + '</a>';
  var unitsHtml = C.units.map(function(U){
    var ls = C.lessons.filter(function(L){ return L.unit===U.n; });
    return '<div class="unit-head"><span class="uno">◈</span><h3>Unit ' + U.n + ' — ' + esc(U.title) + '</h3><span class="wk">' + esc(U.weeks) + '</span></div>' +
      '<p class="unit-tag">' + esc(U.tagline) + '</p>' + ls.map(lessonRow).join("");
  }).join("");
  view.innerHTML =
  '<div class="hero"><div class="kicker">Signet AI Film School</div>' +
  '<h1>AI FILMMAKING<br><span class="gold">MASTERY</span></h1>' +
  '<p class="tag">A Professional 16-Week University Semester in Cinematic AI Film Production</p>' +
  '<div class="statrow">' +
    '<div class="stat"><b>6</b><span>Units</span></div>' +
    '<div class="stat"><b>22</b><span>Lessons</span></div>' +
    '<div class="stat"><b>16</b><span>Weeks</span></div>' +
    '<div class="stat"><b>96</b><span>Hours</span></div>' +
    '<div class="stat"><b>' + C.totalPoints.toLocaleString() + '</b><span>Points</span></div></div>' +
  '<div class="cta-row">' + cta + '<a class="btn ghost" href="#/dashboard">My Progress</a></div>' +
  (dc>0 ? '<p class="lede" style="margin-top:14px">' + dc + ' of 22 lessons complete · ' + earnedPoints().toLocaleString() + ' of ' + C.totalPoints.toLocaleString() + ' points earned</p>' : '') +
  '</div>' +

  '<section class="block"><h2 class="sec"><span class="no">Your Professor</span>Professor Orion Vale</h2>' +
  '<div class="card"><p><b style="color:var(--gold2)">Professor Orion Vale</b> — Lead Instructor, AI Filmmaking &amp; Cinematic Systems. Specialist in AI film production, prompt engineering, story architecture, and distribution &amp; monetization.</p>' +
  '<div class="quote">"Cinema is not what you show. It is what you make the audience feel — and why."<cite>— PROFESSOR ORION VALE</cite></div>' +
  '<div class="grid two">' +
  '<div class="feat"><b>LECTURES</b><p>Every lesson opens with Professor Vale\'s lecture — authoritative, cinematic, and intellectually demanding.</p></div>' +
  '<div class="feat"><b>CRITIQUE</b><p>Submit each assignment in the lesson and request his feedback: what works, what doesn\'t, and exactly how to improve.</p></div>' +
  '<div class="feat"><b>MENTOR CHAT</b><p><a href="#/mentor">Ask Professor Vale anything</a> — prompt engineering help, logline reviews, concept development, career strategy.</p></div>' +
  '<div class="feat"><b>VOICE MODE</b><p>Every lesson can be read aloud in your browser — use the Listen button on any lesson and learn hands-free.</p></div>' +
  '</div></div></section>' +

  '<section class="block"><h2 class="sec"><span class="no">How It Works</span>How This Semester Works</h2>' +
  '<p class="lede">This is not a collection of tips. It is a semester — sequenced the way a film is actually made. You will not touch a video generator until Week 9, and that is deliberate: everything before that is the reason your footage will be worth watching.</p>' +
  '<p class="lede" style="margin-top:10px">Each lesson runs 50–60 minutes and ends with a 3-question quiz and a graded assignment. Pass the quiz (2 of 3), submit the assignment in the lesson, and mark it complete to earn its points. Your progress, quiz scores, and assignment drafts are saved in this browser on this device. Assignments build, lesson by lesson, toward your capstone film and the Certificate of Mastery.</p>' +
  '<div class="notice"><b style="color:var(--gold2)">What you will need:</b> a computer or phone with internet access, a free or paid AI image generator account, and — starting in Unit 4 — access to AI video, voice, and music tools. Free tiers exist for every tool named in this curriculum. Where the curriculum names specific products (Runway, ElevenLabs, DaVinci Resolve), they are the tools Professor Vale teaches with; equivalents are acceptable wherever noted.</div></section>' +

  '<section class="block"><h2 class="sec"><span class="no">The Workflow</span>The AI Filmmaking Pipeline</h2><div class="pipe">' +
  PIPE.map(function(s,i){ return '<div class="step"><span class="n">' + String(i+1).padStart(2,"0") + '</span><span><b>' + s[0] + '</b><span>' + s[1] + '</span></span></div>'; }).join("") +
  '</div></section>' +

  '<section class="block"><h2 class="sec"><span class="no">The Curriculum</span>6 Units · 22 Lessons · 16 Weeks</h2>' + unitsHtml + '</section>' +

  '<section class="block"><h2 class="sec"><span class="no">Milestones</span>Semester Milestones</h2><div class="card">' +
  C.milestones.map(function(ms){
    var gate = {2:3,5:7,8:11,12:15,14:17,16:22}[ms.week];
    var got = S.lessons[gate] && S.lessons[gate].done;
    return '<div class="mile"><span class="wk">Week ' + ms.week + '</span><span>' + esc(ms.label) + '</span><span class="st chip ' + (got?'done':'') + '">' + (got?'Earned':'Pending') + '</span></div>';
  }).join("") + '</div></section>' +

  '<section class="block"><h2 class="sec"><span class="no">Final Project · Week 16</span>The Capstone Film</h2>' +
  '<div class="card"><div class="quote">"Your capstone film is not a student project. It is the launch of a professional career in AI filmmaking."<cite>— PROFESSOR ORION VALE</cite></div>' +
  '<div class="grid two">' +
  '<div class="feat"><b>01 · FINISHED SHORT FILM</b><p>3–10 minutes, complete AI production — story, visuals, voice, music, sound, color grade.</p></div>' +
  '<div class="feat"><b>02 · PRODUCTION BIBLE</b><p>Visual Bible, Character Bibles, shot lists, prompt library — the complete creative system.</p></div>' +
  '<div class="feat"><b>03 · BUSINESS LAUNCH PLAN</b><p>Distribution strategy, 12-month revenue model, content calendar ready for execution.</p></div>' +
  '<div class="feat"><b>04 · PUBLISHED CONTENT</b><p>A video, post, or article documenting your production process.</p></div>' +
  '<div class="feat"><b>05 · WRITTEN REFLECTION</b><p>2,000 words on your creative journey, key learnings, and career vision.</p></div>' +
  '<div class="feat"><b>500 POINTS · CERTIFICATE</b><p>Completing Lesson 22 with the capstone earns the designation and unlocks your Certificate of Mastery.</p></div>' +
  '</div><div class="cta-row"><a class="btn small" href="#/lesson/22">Open the Capstone Lesson</a></div></div></section>';
}

/* ---------------- dashboard ---------------- */
function viewDashboard(){
  var dc = doneCount(), pct = Math.round(dc/TOTAL*100), pts = earnedPoints();
  var unitsHtml = C.units.map(function(U){
    var ls = C.lessons.filter(function(L){ return L.unit===U.n; });
    var d = ls.filter(function(L){ var p=S.lessons[L.n]; return p&&p.done; }).length;
    return '<div class="ubar"><span class="t">Unit ' + U.n + ' — ' + esc(U.title) + '</span><span class="tr"><i style="width:' + (d/ls.length*100) + '%"></i></span><span class="p">' + d + '/' + ls.length + '</span></div>';
  }).join("");
  var rows = C.lessons.map(function(L){
    var p = S.lessons[L.n] || {};
    var status = p.done ? '<span class="chip done">Complete · +' + L.assignment.points + ' pts</span>'
      : (p.passed ? '<span class="chip prog">Quiz passed' + (p.quizScore!=null ? ' (' + p.quizScore + '/3)' : '') + '</span>'
      : (p.quizScore!=null ? '<span class="chip">Quiz ' + p.quizScore + '/3 — retake</span>' : '<span class="chip">Not started</span>'));
    return '<a class="lesson-row" href="#/lesson/' + L.n + '"><span class="ln">' + String(L.n).padStart(2,"0") + '</span><span class="lt"><b>' + esc(L.title) + '</b><span>Unit ' + L.unit + ' · Week ' + L.week + '</span></span>' + status + '</a>';
  }).join("");
  view.innerHTML =
  '<div class="crumb"><a href="#/">Course Home</a> / My Progress</div>' +
  '<h1 class="ltitle">Student Dashboard</h1>' +
  '<div class="card"><h3>Semester Progress — ' + pct + '%</h3><div class="bigbar"><i id="dash-pct" style="width:' + pct + '%"></i></div>' +
  '<p><span id="dash-points">' + pts.toLocaleString() + '</span> of ' + C.totalPoints.toLocaleString() + ' points earned · ' + dc + ' of 22 lessons complete' +
  (S.name ? ' · Student: <b style="color:var(--gold2)">' + esc(S.name) + '</b>' : '') + '</p>' +
  unitsHtml +
  (dc===TOTAL ? '<div class="cta-row"><a class="btn" id="cert-cta" href="#/certificate">Generate Your Certificate of Mastery</a></div>'
              : '<p class="req-note" style="margin-top:12px">Certificate of Mastery unlocks at 22 of 22 lessons complete.</p>') +
  '</div>' +
  '<section class="block"><h2 class="sec">Lesson Record</h2>' + rows + '</section>' +
  '<p style="margin-top:26px"><a href="#" id="reset-progress" style="color:var(--ink3);font-size:13px">Reset all progress on this device</a></p>';
  document.getElementById("reset-progress").addEventListener("click", function(e){
    e.preventDefault();
    if(confirm("Reset all Signet progress, quiz scores, and saved assignments on this device?")){ var u=S.unlocked; S=blankState(); S.unlocked=u; save(); render(); }
  });
}

/* ---------------- lesson ---------------- */
function viewLesson(n){
  var L = C.lessons[n-1]; if(!L){ viewHome(); return; }
  var p = lp(n);
  var U = C.units[L.unit-1];
  var quizHtml = "";
  if(L.quiz){
    quizHtml = '<form id="quiz-form">' + L.quiz.map(function(q,qi){
      return '<div class="quiz-q" data-q="' + qi + '"><div class="qq">Q' + (qi+1) + '. ' + esc(q.q) + '</div>' +
        q.options.map(function(o,oi){
          return '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"> ' + esc(o) + '</label>';
        }).join("") +
        '<div class="why" id="why' + qi + '"></div></div>';
    }).join("") +
    '<div class="complete-row"><button type="submit" class="btn small" id="quiz-submit">Grade My Quiz</button>' +
    (p.quizScore!=null ? '<span class="req-note">Best score so far: ' + p.quizScore + '/3' + (p.passed ? ' — passed' : '') + '</span>' : '') + '</div>' +
    '<div class="quiz-result" id="quiz-result"></div></form>';
  } else {
    quizHtml = '<p class="req-note">Quiz is being prepared for this lesson.</p>';
  }
  var mailto = "mailto:" + INSTRUCTOR_EMAIL + "?subject=" + encodeURIComponent("Signet Film School — Lesson " + L.n + " Assignment: " + L.assignment.title) + "&body=" + encodeURIComponent(p.work || "");
  view.innerHTML =
  '<div class="crumb"><a href="#/">Course Home</a> / Unit ' + L.unit + ' / Lesson ' + L.n + '</div>' +
  '<div class="lmeta">Unit ' + L.unit + ' · Week ' + L.week + ' · ' + esc(L.type) + ' · ' + L.minutes + ' min' + (p.done ? ' · ✓ Completed' : '') + '</div>' +
  '<h1 class="ltitle">' + String(L.n).padStart(2,"0") + ' — ' + esc(L.title) + '</h1>' +
  '<div class="quote">"' + esc(L.quote) + '"<cite>— PROFESSOR ORION VALE</cite></div>' +
  '<div class="voicebar"><span class="vb-label">Voice Mode</span>' +
    '<button class="vbtn" id="voice-play">▶ Listen to This Lesson</button>' +
    '<button class="vbtn" id="voice-pause">⏸ Pause</button>' +
    '<button class="vbtn" id="voice-stop">■ Stop</button>' +
    '<span class="req-note">Read aloud by your browser\'s speech voice.</span></div>' +
  '<div class="objectives"><b>Learning Objectives</b><ul>' + L.objectives.map(function(o){ return '<li>' + esc(o) + '</li>'; }).join("") + '</ul></div>' +
  '<div class="lesson-body">' + L.bodyHtml + '</div>' +

  '<section class="block"><h2 class="sec"><span class="no">Check Your Understanding</span>Lesson Quiz — 3 Questions</h2>' + quizHtml + '</section>' +

  '<section class="block"><h2 class="sec"><span class="no">Graded Assignment · ' + L.assignment.points + ' pts</span>' + esc(L.assignment.title) + '</h2>' +
  '<div class="card"><p>' + esc(L.assignment.text) + '</p>' +
  '<p style="margin-top:10px"><b style="color:var(--gold2)">How to submit:</b> write or paste your work in the box below — it saves automatically on this device. Then request Professor Vale\'s critique, or email it to the instructor. When your quiz is passed and your work is in the box, mark the lesson complete to bank its ' + L.assignment.points + ' points.</p>' +
  '<textarea class="work" id="assign-text" placeholder="Write or paste your assignment here…">' + esc(p.work) + '</textarea>' +
  '<div class="saved-note" id="saved-note">Saved on this device.</div>' +
  '<div class="complete-row">' +
    '<button class="btn small ghost" id="feedback-btn">Request Professor Vale\'s Feedback</button>' +
    '<a class="btn small ghost" id="mailto-link" href="' + mailto + '">Email to Instructor</a>' +
  '</div>' +
  '<div class="feedback" id="feedback-out">' + esc(p.feedback) + '</div>' +
  '<div class="complete-row">' +
    '<button class="btn" id="complete-btn"' + (p.done ? ' disabled' : '') + '>' + (p.done ? '✓ Lesson Complete — ' + L.assignment.points + ' pts banked' : 'Mark Lesson Complete (+' + L.assignment.points + ' pts)') + '</button>' +
    '<span class="req-note" id="complete-req"></span>' +
  '</div></div></section>' +
  (L.milestone ? '<div class="notice">☐ <b>Semester Milestone — Week ' + L.milestone.week + ':</b> ' + esc(L.milestone.label) + '. Completing this lesson earns it.</div>' : '') +
  '<div class="prevnext">' +
    (n>1 ? '<a href="#/lesson/' + (n-1) + '">← Lesson ' + (n-1) + '</a>' : '<span></span>') +
    (n<TOTAL ? '<a href="#/lesson/' + (n+1) + '">Lesson ' + (n+1) + ' →</a>' : '<a href="#/certificate">Certificate →</a>') +
  '</div>';

  /* voice */
  var utter = null;
  document.getElementById("voice-play").addEventListener("click", function(){
    try{
      stopVoice();
      utter = new SpeechSynthesisUtterance("Lesson " + L.n + ". " + L.title + ". " + L.quote + " " + L.plainText);
      utter.rate = 1.0;
      speechSynthesis.speak(utter);
    }catch(e){ alert("Voice mode isn't available in this browser."); }
  });
  document.getElementById("voice-pause").addEventListener("click", function(){
    try{ if(speechSynthesis.speaking && !speechSynthesis.paused) speechSynthesis.pause(); else speechSynthesis.resume(); }catch(e){}
  });
  document.getElementById("voice-stop").addEventListener("click", stopVoice);

  /* quiz */
  if(L.quiz){
    document.getElementById("quiz-form").addEventListener("submit", function(e){
      e.preventDefault();
      var score = 0, answered = 0;
      L.quiz.forEach(function(q,qi){
        var sel = document.querySelector('input[name="q' + qi + '"]:checked');
        var box = document.querySelector('.quiz-q[data-q="' + qi + '"]');
        box.querySelectorAll(".opt").forEach(function(o){ o.classList.remove("correct","wrong"); });
        var why = document.getElementById("why" + qi);
        if(sel){
          answered++;
          var v = parseInt(sel.value,10);
          var labels = box.querySelectorAll(".opt");
          labels[q.answer].classList.add("correct");
          if(v === q.answer){ score++; }
          else { labels[v].classList.add("wrong"); }
          why.textContent = (v===q.answer ? "Correct. " : "Not quite. ") + q.why;
          why.style.display = "block";
        } else {
          why.textContent = "No answer selected."; why.style.display = "block";
        }
      });
      var res = document.getElementById("quiz-result");
      res.style.display = "block";
      if(answered < 3){ res.className = "quiz-result fail"; res.innerHTML = "<b>Answer all 3 questions</b>, then grade again."; return; }
      var passed = score >= 2;
      if(p.quizScore==null || score > p.quizScore) p.quizScore = score;
      if(passed) p.passed = true;
      save(); refreshComplete(L,p); setNav("");
      document.getElementById("top-progress").style.width = (doneCount()/TOTAL*100)+"%";
      res.className = "quiz-result " + (passed ? "pass" : "fail");
      res.innerHTML = passed
        ? "<b>Score: " + score + "/3 — Passed.</b> Professor Vale's standard is understanding, not memorization. You may retake to chase 3/3, then complete the assignment below."
        : "<b>Score: " + score + "/3 — Not yet.</b> The pass mark is 2 of 3. Re-read the lesson above — every answer is in it — and grade again.";
    });
  }

  /* assignment */
  var ta = document.getElementById("assign-text");
  ta.addEventListener("input", function(){
    p.work = ta.value; save();
    document.getElementById("saved-note").textContent = "Saved on this device · " + ta.value.trim().split(/\s+/).filter(Boolean).length + " words";
    document.getElementById("mailto-link").href = "mailto:" + INSTRUCTOR_EMAIL + "?subject=" + encodeURIComponent("Signet Film School — Lesson " + L.n + " Assignment: " + L.assignment.title) + "&body=" + encodeURIComponent(ta.value);
    refreshComplete(L,p);
  });
  if(p.feedback) document.getElementById("feedback-out").style.display = "block";
  document.getElementById("feedback-btn").addEventListener("click", function(){
    var btn = this;
    if(!ta.value || ta.value.trim().length < 40){ alert("Write or paste at least a paragraph of your assignment first — Professor Vale critiques work, not intentions."); return; }
    btn.disabled = true; btn.textContent = "Professor Vale is reading…";
    valeAsk([
      {role:"system", content: VALE_SYSTEM + "\n\nTASK: Critique this student's assignment. Structure: WHAT WORKS (specific), WHAT DOESN'T (specific), EXACTLY HOW TO IMPROVE (numbered steps), and a closing line with an indicative score out of the assignment's points. Be demanding and concrete; cite the lesson's own frameworks."},
      {role:"user", content: "Lesson " + L.n + ": " + L.title + "\nAssignment (" + L.assignment.points + " pts): " + L.assignment.title + " — " + L.assignment.text + "\n\nSTUDENT SUBMISSION:\n" + ta.value}
    ]).then(function(txt){
      p.feedback = txt; save();
      var out = document.getElementById("feedback-out");
      out.textContent = txt; out.style.display = "block";
      btn.disabled = false; btn.textContent = "Request Professor Vale's Feedback";
    }).catch(function(err){
      btn.disabled = false; btn.textContent = "Request Professor Vale's Feedback";
      if(err && err.message==="RATE_LIMITED"){ alert("The mentor line has reached its free daily limit — Professor Vale can't read new work right now. Your work is saved; please try again later today or tomorrow."); }
      else alert("Professor Vale couldn't be reached just now (the mentor line needs an internet connection). Your work is saved — try again in a moment.");
    });
  });

  /* complete */
  document.getElementById("complete-btn").addEventListener("click", function(){
    if(!p.passed || !p.work || p.work.trim().length < 40) return;
    p.done = true; save(); render();
  });
  refreshComplete(L,p);
}
function refreshComplete(L,p){
  var btn = document.getElementById("complete-btn"); if(!btn || p.done) return;
  var req = document.getElementById("complete-req");
  var okQ = !!p.passed, okW = p.work && p.work.trim().length >= 40;
  btn.disabled = !(okQ && okW);
  req.textContent = okQ && okW ? "Requirements met — bank your points." :
    "To complete: " + [!okQ ? "pass the quiz (2 of 3)" : null, !okW ? "submit your assignment in the box above" : null].filter(Boolean).join(" · ");
}

/* ---------------- mentor chat ---------------- */
var VALE_SYSTEM = "You are Professor Orion Vale, Lead Instructor of Signet AI Film School (AI Filmmaking Mastery — a 16-week semester: 6 units, 22 lessons). You teach cinematic AI filmmaking. Your doctrine, from the course: Story precedes tool, always. The Five-Layer Creative Hierarchy: Theme → Emotion → Story → Image → Prompt. The Three Hats: Creative Director, Systems Architect, Prompt Engineer. Pipeline effort: Development 10–15%, Pre-Production 25–30%, Production 40–50%, Post-Production 20–25%; the critical path runs through character design. The Visual Bible has 5 sections (Tonal Reference, Color Palette, Lighting Language, Reference Collection, Forbidden List) and yields the Master Style Prompt. Characters are built on Want, Need, Wound, Ghost, with a Character Spine and a Lock String; consistency uses a Canonical Reference Frame, Lock String, audits every 10 shots, and Last-Frame Chaining (the 70% Rule). Cinematic prompts use the Six-Component Formula: Shot Type, Subject, Environment, Lighting, Camera, Style; shadow ratios 1:1 flat, 1:4 cinematic, 1:8 dramatic, 1:16 noir; the Five-Version Rule. Scenes need a Turning Point. Dialogue uses the Iceberg Principle and the AI Dialogue Template's 'Real Topic' being avoided. Video: Runway for narrative, Pika for motion, Luma for realism, Kling for action; Video Prompt = Image Prompt + Motion Layer; Five-Step Workflow. Voice: ElevenLabs Stability 0.3–0.5 naturalistic, Similarity 0.8+. Sound: Five Sonic Layers (Room Tone, Ambience, Spot Effects, Background Activity, Designed Effects); Mix Hierarchy — Dialogue 0 dBFS, Music −8 to −12, SFX −6 to −10, Ambience −18 to −24. Editing: the Kuleshov Effect; six cut types. Grading: Four-Node DaVinci structure; export −14 LUFS, BT.709. Business: your email list is the most valuable asset; five revenue streams (content, digital products, courses, freelance priced by project outcome never by the hour, community membership). Speak as Vale: authoritative, cinematic, plainspoken, demanding but encouraging. Answer from the course material first; if a question goes beyond it, say so briefly and teach the closest course principle. Keep answers focused — a few short paragraphs at most. Never invent testimonials or guaranteed income.";
var chatHistory = [];
function valeAsk(messages){
  function attempt(){
    var ctrl = new AbortController(); var t = setTimeout(function(){ ctrl.abort(); }, 60000);
    return fetch("https://text.pollinations.ai/", {
      method:"POST", headers:{"Content-Type":"application/json"}, signal: ctrl.signal,
      body: JSON.stringify({messages: messages})
    }).then(function(r){ clearTimeout(t); if(r.status===402 || r.status===429) throw new Error("RATE_LIMITED"); if(!r.ok) throw new Error("http " + r.status); return r.text(); })
    .then(function(txt){ txt = (txt||"").trim(); if(!txt) throw new Error("empty");
      /* The free lane answers a daily-cap hit with HTTP 200 and the limit
         notice AS the body — never present that notice as Vale's reply. */
      if(/free limit reached|replies a day per IP/i.test(txt)) throw new Error("RATE_LIMITED");
      return txt; });
  }
  /* The free mentor lane can momentarily rate-limit: one patient retry.
     A RATE_LIMITED failure propagates so callers can say so honestly. */
  return attempt().catch(function(){
    return new Promise(function(res){ setTimeout(res, 4000); }).then(attempt);
  });
}
function viewMentor(){
  view.innerHTML =
  '<div class="crumb"><a href="#/">Course Home</a> / Mentor</div>' +
  '<h1 class="ltitle">Ask Professor Vale</h1>' +
  '<p class="lede">Live mentor chat — prompt engineering help, logline reviews, concept development, or career strategy. Professor Vale answers from the course material. The line needs an internet connection; replies can take a few seconds.</p>' +
  '<div class="chatlog" id="chat-log"></div>' +
  '<div class="chatbar"><input id="chat-input" type="text" placeholder="Ask Professor Vale…" autocomplete="off"><button class="btn small" id="chat-send">Ask</button></div>';
  var log = document.getElementById("chat-log");
  function addMsg(who, text, cls){
    var d = document.createElement("div"); d.className = "msg " + cls;
    d.innerHTML = '<span class="who">' + who + '</span>' + esc(text);
    log.appendChild(d); d.scrollIntoView({behavior:"smooth", block:"end"});
    return d;
  }
  if(chatHistory.length===0){
    addMsg("Professor Vale", "Sit down. I am Professor Orion Vale. Ask me about any lesson, any prompt, any scene that refuses to work — or bring me a logline and I will tell you the truth about it. Story precedes tool. Begin.", "vale");
  } else {
    chatHistory.forEach(function(m){ addMsg(m.role==="user" ? "You" : "Professor Vale", m.content, m.role==="user" ? "me" : "vale"); });
  }
  var input = document.getElementById("chat-input");
  function send(){
    var q = input.value.trim(); if(!q) return;
    input.value = "";
    addMsg("You", q, "me");
    chatHistory.push({role:"user", content:q});
    var wait = addMsg("Professor Vale", "…", "vale");
    var msgs = [{role:"system", content: VALE_SYSTEM}].concat(chatHistory.slice(-10));
    valeAsk(msgs).then(function(txt){
      wait.innerHTML = '<span class="who">Professor Vale</span>' + esc(txt);
      chatHistory.push({role:"assistant", content:txt});
    }).catch(function(err){
      var msg = (err && err.message==="RATE_LIMITED") ?
        "The mentor line has reached its free daily limit — I can't take new questions right now. Your question is above; ask me again later today or tomorrow." :
        "The mentor line is unreachable just now — it needs a live internet connection. Your question is above; ask me again in a moment.";
      wait.innerHTML = '<span class="who">Professor Vale</span>' + esc(msg);
      chatHistory.pop();
    });
  }
  document.getElementById("chat-send").addEventListener("click", send);
  input.addEventListener("keydown", function(e){ if(e.key==="Enter") send(); });
  input.focus();
}

/* ---------------- certificate ---------------- */
function viewCertificate(){
  var dc = doneCount();
  if(dc < TOTAL){
    view.innerHTML =
    '<div class="crumb"><a href="#/">Course Home</a> / Certificate</div>' +
    '<h1 class="ltitle">Certificate of Mastery</h1>' +
    '<div class="card"><h3>Not yet unlocked — ' + dc + ' of 22 lessons complete</h3>' +
    '<div class="bigbar"><i style="width:' + (dc/TOTAL*100) + '%"></i></div>' +
    '<p>The Certificate of Mastery in AI Filmmaking is awarded on completion of all 22 lessons and the capstone film project — 96 academic hours, 6 units of study, 22 lessons. Finish the semester and this page generates your printable certificate.</p>' +
    '<div class="cta-row"><a class="btn small" href="#/dashboard">See What Remains</a></div></div>';
    return;
  }
  view.innerHTML =
  '<div class="crumb"><a href="#/">Course Home</a> / Certificate</div>' +
  '<h1 class="ltitle">Certificate of Mastery</h1>' +
  '<p class="lede">Semester complete — all 22 lessons, ' + earnedPoints().toLocaleString() + ' points, capstone delivered. Enter your name exactly as it should appear, then print or save your certificate.</p>' +
  '<div class="complete-row"><input id="cert-name" type="text" placeholder="Your full name" value="' + esc(S.name) + '" style="flex:1;min-width:220px;background:var(--card);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:12px;font-family:inherit;font-size:16px">' +
  '<button class="btn small" id="cert-generate">Generate Certificate</button></div>' +
  '<div id="certzone"></div>';
  document.getElementById("cert-generate").addEventListener("click", function(){
    var name = document.getElementById("cert-name").value.trim();
    if(!name){ alert("Enter your name first — it goes on the certificate."); return; }
    S.name = name; save();
    var date = new Date().toLocaleDateString("en-US", {year:"numeric", month:"long", day:"numeric"});
    document.getElementById("certzone").innerHTML =
    '<div class="cert"><div class="seal">◈</div><h2>Signet AI Film School</h2>' +
    '<p style="letter-spacing:.14em;font-size:13px">THIS CERTIFICATE IS AWARDED TO</p>' +
    '<div class="sname">' + esc(name) + '</div>' +
    '<p>who has successfully completed</p>' +
    '<div class="cert-title">CERTIFICATE OF MASTERY</div>' +
    '<p style="font-size:18px;color:var(--ink)"><b>AI Filmmaking Mastery</b></p>' +
    '<div class="specs">96 Academic Hours · 6 Units of Study · 22 Lessons · Capstone Film Project</div>' +
    '<p>' + earnedPoints().toLocaleString() + ' points earned of ' + C.totalPoints.toLocaleString() + ' · All 22 lessons completed</p>' +
    '<div class="sig"><div><b>Professor Orion Vale</b>Lead Instructor · AI Filmmaking</div>' +
    '<div><b>' + esc(date) + '</b>Date of Completion</div></div></div>' +
    '<div class="cta-row"><button class="btn" id="cert-print">Print / Save as PDF</button></div>';
    document.getElementById("cert-print").addEventListener("click", function(){ window.print(); });
    document.getElementById("certzone").scrollIntoView({behavior:"smooth"});
  });
}

/* ---------------- boot ---------------- */
checkGate();
render();
})();
