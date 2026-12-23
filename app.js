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
  document.querySelectorAll(".mode-tab").forEach(btn=>btn.addEventListener("click",()=>{const mode=btn.dataset.mode;document.querySelectorAll(".mode-tab").forEach(b=>b.classList.toggle("active",b===btn));$("vocab-view").classList.toggle("hidden",mode!=="vocab");$("grammar-view").classList.toggle("hidden",mode!=="grammar")}));
  categorySelect.addEventListener("change",setupCards);directionSelect.addEventListener("change",()=>{renderCard();if(!$("quiz-panel").classList.contains("hidden"))startQuiz()});
  unitSelect.addEventListener("change",()=>{const available=Boolean(window.FRENCH_DATA.units[unitSelect.value]);if(!available){unitSelect.value="1";toast("Für diese Unité fehlen noch die Buchseiten.");return}setupCards();startGrammar();toast("Unité "+unitSelect.value+" ausgewählt")});
  $("reset-progress").addEventListener("click",()=>{points=0;correctTotal=0;stats();toast("Fortschritt zurückgesetzt")});
  setupCards();startGrammar();stats();
})();
