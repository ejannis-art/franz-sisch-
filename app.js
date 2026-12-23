(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const unitSelect=$("unit-select"), categorySelect=$("category-select"), directionSelect=$("direction-select");
  const unitData=()=>window.FRENCH_DATA.units[unitSelect.value] || window.FRENCH_DATA.units["1"];
  let points=0, correctTotal=0, cards=[], cardIndex=0, quiz=[], quizIndex=0, grammarDeck=[], grammarIndex=0;
  let cardRevealed=false, quizAnswered=false, grammarAnswered=false;
  const shuffle = arr => [...arr].sort(()=>Math.random()-.5);
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200)}
  function stats(){ $("points").textContent=points;$("streak").textContent=correctTotal;$("overall-progress").style.width=Math.min(100,correctTotal/20*100)+"%";$("progress-caption").textContent=correctTotal?correctTotal+" richtige Antworten gesammelt. Weiter so!":"Starte eine Übung und sammle deine ersten Punkte." }
  function award(){points+=2;correctTotal++;stats()}
  function filteredWords(){const category=categorySelect.value;return unitData().words.filter(w=>category==="all"||w[2]===category)}
  function direction(){return directionSelect.value}
  function setupCards(){cards=shuffle(filteredWords());cardIndex=0;$("word-count").textContent=cards.length+" Wörter";renderCard()}
  function renderCard(){
    if(!cards.length){$("card-front").textContent="Keine Wörter in diesem Thema.";return}
    const word=cards[cardIndex],fr=direction()==="fr-de";cardRevealed=false;
    $("card-position").textContent="KARTE "+(cardIndex+1)+" / "+cards.length;
    $("card-instruction").textContent=fr?"Übersetze ins Deutsche":"Übersetze ins Französische";
    $("card-front").textContent=fr?word[0]:word[1];$("card-back").textContent=fr?word[1]:word[0];
    $("card-back").classList.add("hidden");$("reveal-card").classList.remove("hidden");$("card-rating").classList.add("hidden");
  }
  function moveCard(step){if(!cards.length)return;cardIndex=(cardIndex+step+cards.length)%cards.length;renderCard()}
  $("reveal-card").addEventListener("click",()=>{cardRevealed=true;$("card-back").classList.remove("hidden");$("reveal-card").classList.add("hidden");$("card-rating").classList.remove("hidden")});
  $("card-known").addEventListener("click",()=>{if(!cardRevealed)return;award();moveCard(1);toast("Très bien! +2 Punkte")});
  $("card-again").addEventListener("click",()=>moveCard(1));
  $("card-prev").addEventListener("click",()=>moveCard(-1));$("card-next").addEventListener("click",()=>moveCard(1));
  function setPractice(practice){document.querySelectorAll(".small-tab").forEach(b=>b.classList.toggle("active",b.dataset.practice===practice));$("cards-panel").classList.toggle("hidden",practice!=="cards");$("quiz-panel").classList.toggle("hidden",practice!=="quiz");if(practice==="quiz")startQuiz()}
  document.querySelectorAll(".small-tab").forEach(b=>b.addEventListener("click",()=>setPractice(b.dataset.practice)));
  function startQuiz(){quiz=shuffle(filteredWords()).slice(0,Math.min(10,filteredWords().length));quizIndex=0;renderQuiz()}
  function renderQuiz(){
    quizAnswered=false;$("quiz-feedback").innerHTML="";$("quiz-next").classList.add("hidden");
    if(!quiz.length){$("quiz-word").textContent="Keine Wörter verfügbar";$("quiz-options").innerHTML="";return}
    const word=quiz[quizIndex],fr=direction()==="fr-de",answer=fr?word[1]:word[0];
    $("quiz-position").textContent="Frage "+(quizIndex+1)+" / "+quiz.length;$("quiz-progress").style.width=(quizIndex/quiz.length*100)+"%";
    $("quiz-prompt").textContent=fr?"Was bedeutet dieses Wort?":"Wie heißt das auf Französisch?";$("quiz-word").textContent=fr?word[0]:word[1];
    const options=shuffle([answer,...shuffle(unitData().words.filter(w=>w!==word)).slice(0,3).map(w=>fr?w[1]:w[0])]);
    $("quiz-options").innerHTML="";
    options.forEach(option=>{const btn=document.createElement("button");btn.className="option";btn.textContent=option;btn.addEventListener("click",()=>answerQuiz(btn,option,answer));$("quiz-options").append(btn)});
  }
  function answerQuiz(button,choice,answer){
    if(quizAnswered)return;quizAnswered=true;const ok=choice===answer;
    [...$("quiz-options").children].forEach(btn=>{btn.disabled=true;if(btn.textContent===answer)btn.classList.add("correct")});
    if(ok){award();$("quiz-feedback").innerHTML='<p class="feedback-good">✓ Richtig! +2 Punkte</p>'}else{button.classList.add("wrong");$("quiz-feedback").innerHTML='<p class="feedback-bad">Noch nicht ganz. Richtig ist: <b>'+escapeHtml(answer)+'</b></p>'}
    $("quiz-next").classList.remove("hidden");
  }
  $("quiz-next").addEventListener("click",()=>{quizIndex++;if(quizIndex>=quiz.length){$("quiz-progress").style.width="100%";$("quiz-word").textContent="Quiz geschafft! 🎉";$("quiz-options").innerHTML="";$("quiz-feedback").innerHTML='<p class="feedback-good">Du hast alle '+quiz.length+' Fragen bearbeitet.</p>';$("quiz-next").classList.add("hidden")}else renderQuiz()});
  $("quiz-restart").addEventListener("click",startQuiz);
  function filteredGrammar(){const filter=$("grammar-filter").value;return unitData().grammar.filter(q=>filter==="all"||q.t===filter)}
  function startGrammar(){grammarDeck=shuffle(filteredGrammar());grammarIndex=0;renderGrammar()}
  function renderGrammar(){
    grammarAnswered=false;$("grammar-feedback").innerHTML="";$("grammar-next").classList.add("hidden");
    if(!grammarDeck.length){$("grammar-question").textContent="Keine Aufgaben vorhanden.";return}
    const q=grammarDeck[grammarIndex];$("grammar-number").textContent="AUFGABE "+(grammarIndex+1)+" / "+grammarDeck.length;$("grammar-question").textContent=q.q;$("grammar-options").innerHTML="";
    q.a.forEach((answer,index)=>{const btn=document.createElement("button");btn.className="option";btn.textContent=answer;btn.addEventListener("click",()=>answerGrammar(btn,index,q));$("grammar-options").append(btn)});
  }
  function answerGrammar(button,index,q){
    if(grammarAnswered)return;grammarAnswered=true;const ok=index===q.c;
    [...$("grammar-options").children].forEach((btn,i)=>{btn.disabled=true;if(i===q.c)btn.classList.add("correct")});
    if(ok){award();$("grammar-feedback").innerHTML='<p class="feedback-good">✓ Richtig! +2 Punkte<br>'+escapeHtml(q.e)+'</p>'}else{button.classList.add("wrong");$("grammar-feedback").innerHTML='<p class="feedback-bad">Nicht ganz. '+escapeHtml(q.e)+'</p>'}
    $("grammar-next").classList.remove("hidden");
  }
  $("grammar-next").addEventListener("click",()=>{grammarIndex=(grammarIndex+1)%grammarDeck.length;renderGrammar()});
  $("grammar-filter").addEventListener("change",startGrammar);
  document.querySelectorAll(".mode-tab").forEach(btn=>btn.addEventListener("click",()=>{const mode=btn.dataset.mode;document.querySelectorAll(".mode-tab").forEach(b=>b.classList.toggle("active",b===btn));$("vocab-view").classList.toggle("hidden",mode!=="vocab");$("grammar-view").classList.toggle("hidden",mode!=="grammar");$("test-view").classList.toggle("hidden",mode!=="test");if(mode==="test"&&(!activeCloze.length||testFinished))startClozeTest()}));
  categorySelect.addEventListener("change",setupCards);directionSelect.addEventListener("change",()=>{renderCard();if(!$("quiz-panel").classList.contains("hidden"))startQuiz()});
  unitSelect.addEventListener("change",()=>{const available=Boolean(window.FRENCH_DATA.units[unitSelect.value]);if(!available){unitSelect.value="1";toast("Für diese Unité fehlen noch die Buchseiten.");return}setupCards();startGrammar();toast("Unité "+unitSelect.value+" ausgewählt")});
  $("reset-progress").addEventListener("click",()=>{points=0;correctTotal=0;stats();toast("Fortschritt zurückgesetzt")});

  const clozeBank=[
    {pre:"Cette année, j’ai beaucoup de ",answer:"projets",post:".",hint:"projets = Projekte"},
    {pre:"Mon grand ",answer:"rêve",post:" est de créer un groupe.",hint:"rêve = Traum"},
    {pre:"Après la ",answer:"rentrée",post:", je veux commencer une nouvelle activité.",hint:"rentrée = Schuljahresbeginn"},
    {pre:"J’ai envie ",answer:"de",post:" faire du karaté.",hint:"avoir envie de + Infinitiv"},
    {pre:"Nous commençons ",answer:"à",post:" travailler ensemble.",hint:"commencer à + Infinitiv"},
    {pre:"Elle continue ",answer:"à",post:" apprendre le français.",hint:"continuer à + Infinitiv"},
    {pre:"Il arrête ",answer:"de",post:" jouer aux jeux vidéo.",hint:"arrêter de + Infinitiv"},
    {pre:"Tu risques ",answer:"de",post:" rater le concours.",hint:"risquer de + Infinitiv"},
    {pre:"Je veux ",answer:"réussir",post:" cette année.",hint:"réussir = Erfolg haben"},
    {pre:"Après les cours, nous prenons ",answer:"l’air",post:" au parc.",hint:"prendre l’air = an die frische Luft gehen"},
    {pre:"Aujourd’hui, Paul est de bonne ",answer:"humeur",post:".",hint:"être de bonne humeur = guter Laune sein"},
    {pre:"Ce projet est très ",answer:"important",post:" pour moi.",hint:"important = wichtig"},
    {pre:"Je ne connais ",answer:"personne",post:" dans ce groupe.",hint:"ne … personne = niemanden"},
    {pre:"",answer:"Personne",post:" ne veut arrêter le projet.",hint:"Personne ne … = Niemand …"},
    {pre:"Je ne veux ",answer:"rien",post:" oublier.",hint:"ne … rien = nichts"},
    {pre:"Moi, je ne suis pas stressé. Et toi ? – Moi ",answer:"non plus",post:".",hint:"ne … pas non plus = auch nicht"},
    {pre:"Nous ",answer:"partageons",post:" nos idées avec la classe.",hint:"partager – nous partageons"},
    {pre:"Elle ",answer:"rêve",post:" de devenir auteure.",hint:"rêver de = davon träumen"},
    {pre:"Mes amis sont très ",answer:"motivés",post:" pour le concours.",hint:"motivés = motiviert (Plural)"},
    {pre:"À mon ",answer:"avis",post:", le français est intéressant.",hint:"à mon avis = meiner Meinung nach"},
    {pre:"Il faut ",answer:"continuer",post:" à apprendre pour progresser.",hint:"continuer à faire qc = weitermachen"},
    {pre:"Nous avons beaucoup d’",answer:"énergie",post:" aujourd’hui.",hint:"énergie = Energie"}
  ];
  let activeCloze=[],testFinished=false;
  function startClozeTest(){
    const count=Number($("test-length").value);
    activeCloze=shuffle(clozeBank).slice(0,count);testFinished=false;
    $("test-results").innerHTML="";$("submit-test").disabled=false;$("submit-test").classList.remove("hidden");
    $("test-progress-label").textContent="0 / "+activeCloze.length+" ausgefüllt";$("test-progress").style.width="0%";
    $("cloze-questions").innerHTML="";
    activeCloze.forEach((q,i)=>{
      const row=document.createElement("div");row.className="cloze-row";
      const number=document.createElement("span");number.className="cloze-number";number.textContent=(i+1)+".";
      const sentence=document.createElement("div");sentence.className="cloze-sentence";
      const before=document.createElement("span");before.textContent=q.pre;
      const input=document.createElement("input");input.className="cloze-input";input.type="text";input.autocomplete="off";input.spellcheck=false;input.setAttribute("aria-label","Lücke "+(i+1));input.dataset.index=String(i);
      input.addEventListener("input",()=>updateClozeProgress());
      const after=document.createElement("span");after.textContent=q.post;
      sentence.append(before,input,after);row.append(number,sentence);$("cloze-questions").append(row);
    });
    $("test-work").classList.remove("hidden");$("test-work").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function updateClozeProgress(){
    const inputs=[...document.querySelectorAll(".cloze-input")],filled=inputs.filter(i=>i.value.trim()).length;
    $("test-progress-label").textContent=filled+" / "+inputs.length+" ausgefüllt";
    $("test-progress").style.width=(filled/inputs.length*100)+"%";
  }
  function normalizeAnswer(s){return s.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.!?;:,]/g,"").replace(/\s+/g," ")}
  function submitClozeTest(){
    if(testFinished)return;
    const inputs=[...document.querySelectorAll(".cloze-input")];let score=0;
    inputs.forEach((input,i)=>{
      const q=activeCloze[i],ok=normalizeAnswer(input.value)===normalizeAnswer(q.answer);
      if(ok){score++;award();input.classList.add("cloze-correct")}else{input.classList.add("cloze-wrong")}
      input.disabled=true;
      const correction=document.createElement("p");correction.className="cloze-feedback "+(ok?"is-correct":"is-wrong");
      correction.textContent=(ok?"✓ Richtig":"✗ Lösung: "+q.answer)+" · "+q.hint;
      input.parentElement.parentElement.append(correction);
    });
    testFinished=true;$("submit-test").disabled=true;$("test-progress").style.width="100%";
    const percent=Math.round(score/activeCloze.length*100);
    const result=document.createElement("div");result.className="test-score";
    const heading=document.createElement("h3");heading.textContent=score+" von "+activeCloze.length+" richtig – "+percent+" %";
    const message=document.createElement("p");message.textContent=percent>=85?"Excellent ! Sehr gut vorbereitet.":percent>=60?"Bien joué ! Schau dir die markierten Lücken noch einmal an.":"Weiter üben lohnt sich – lies die Lösungen und starte einen neuen Versuch.";
    result.append(heading,message);$("test-results").append(result);
    $("submit-test").textContent="Ausgewertet";toast("Probe-Test beendet: "+score+"/"+activeCloze.length+" richtig");
  }
  $("test-length").addEventListener("change",()=>{if(!$("test-view").classList.contains("hidden"))startClozeTest()});
  $("submit-test").addEventListener("click",submitClozeTest);
\n  setupCards();startGrammar();stats();
})();
