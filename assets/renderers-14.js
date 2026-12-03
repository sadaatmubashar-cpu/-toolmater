/* ToolMater renderers 14 — Math Solver, freelancer calculators, screen/voice
   recording, hashtags, speech to text and QR scanning (browser-only). */
RENDER["math-solver"]=function(e){
  var hist=[];
  e.innerHTML='<label class="flabel" for="msExpr">Your expression or equation</label>'
  +'<input type="text" id="msExpr" placeholder="e.g. 2*(7-3), sqrt(144), sin(45 deg), 3^2+4^2" autocomplete="off">'
  +'<div class="btns"><button class="btn" id="msGo">Solve</button><button class="btn ghost" id="msClear">Clear</button></div>'
  +'<p id="msMsg"></p><div id="msOut"></div>'
  +'<h3 class="ph3">Recent calculations</h3><div id="msHist"><p class="hint">Nothing yet — your solved expressions will appear here.</p></div>'
  +'<p class="hint">Tip: use * for multiply, / for divide, ^ or pow(x,y) for powers, sqrt() for roots, and deg for degrees, e.g. sin(45 deg). Your expression is sent to the free math.js API to be evaluated; this solver gives answers, not step-by-step working.</p>';
  function renderHist(){
    var h=$("msHist"); if(!h) return;
    if(!hist.length){h.innerHTML='<p class="hint">Nothing yet — your solved expressions will appear here.</p>';return;}
    h.innerHTML=hist.map(function(it,i){return '<div class="stat" style="text-align:left;cursor:pointer" data-hi="'+i+'"><b>'+esc(it.r)+'</b><span>'+esc(it.q)+'</span></div>';}).join("");
    h.querySelectorAll("[data-hi]").forEach(function(n){n.addEventListener("click",function(){$("msExpr").value=hist[+n.getAttribute("data-hi")].q;solve();});});
  }
  function solve(){
    var q=$("msExpr").value.trim(), msg=$("msMsg"), out=$("msOut");
    if(!q){msg.innerHTML=errBox("Type an expression first — for example 2*(7-3).");return;}
    msg.innerHTML=""; out.innerHTML='<p class="hint">Solving…</p>';
    fetch("https://api.mathjs.org/v4/?expr="+encodeURIComponent(q)).then(function(r){return r.json();}).then(function(d){
      if(d&&d.error){out.innerHTML=errBox("math.js could not solve that: "+d.error+" Check brackets and function names, e.g. sqrt(144).");return;}
      var res=(d&&("result" in d))?d.result:d;
      var txt=(typeof res==="object")?JSON.stringify(res):String(res);
      out.innerHTML='<div class="stats"><div class="stat"><b>'+esc(txt)+'</b><span>'+esc(q)+'</span></div></div>';
      hist.unshift({q:q,r:txt}); if(hist.length>10)hist.length=10; renderHist();
    }).catch(function(){out.innerHTML=errBox("Could not reach the math.js API. Check your internet connection and try again.");});
  }
  $("msGo").onclick=solve;
  $("msExpr").addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();solve();}});
  $("msClear").onclick=function(){$("msExpr").value="";$("msOut").innerHTML="";$("msMsg").innerHTML="";$("msExpr").focus();};
};
RENDER["freelancer-rate-calculator"]=function(e){
  e.innerHTML='<div class="row"><div><label class="flabel" for="frExp">Monthly expenses (your currency)</label><input type="number" id="frExp" min="0" step="any" value="1500"></div>'
  +'<div><label class="flabel" for="frProfit">Monthly profit / savings you want to keep</label><input type="number" id="frProfit" min="0" step="any" value="1000"></div></div>'
  +'<div class="row"><div><label class="flabel" for="frHours">Billable hours per month</label><input type="number" id="frHours" min="1" step="any" value="100"></div>'
  +'<div><label class="flabel" for="frProj">Project length (hours) — for the per-project rate</label><input type="number" id="frProj" min="0" step="any" value="20"></div></div>'
  +'<p id="frMsg"></p><div id="frOut"></div>'
  +'<p class="hint">Billable hours are only the hours clients pay for — not admin, marketing or meetings. Most freelancers can bill 60–80% of their working time. This is an estimate from your own figures, before tax; real rates vary by skill and market.</p>';
  function calc(){
    var exp=num($("frExp").value), prof=num($("frProfit").value), hrs=num($("frHours").value), proj=num($("frProj").value);
    var msg=$("frMsg"), out=$("frOut");
    if(exp===null||prof===null||hrs===null||hrs<=0||exp<0||prof<0){msg.innerHTML=errBox("Enter your expenses and profit (0 or more) and at least 1 billable hour.");out.innerHTML="";return;}
    msg.innerHTML="";
    var monthly=exp+prof, hourly=monthly/hrs, daily=hourly*8;
    var cards=[["Hourly rate",fmtN(hourly,2)],["Daily rate (8 billable hrs)",fmtN(daily,2)],["Monthly income needed",fmtN(monthly,2)],["Yearly income at this rate",fmtN(monthly*12,2)]];
    if(proj!==null&&proj>0)cards.push(["Per-project rate ("+fmtN(proj,0)+" hrs)",fmtN(hourly*proj,2)]);
    out.innerHTML='<div class="stats">'+cards.map(function(c){return '<div class="stat"><b>'+c[1]+'</b><span>'+c[0]+'</span></div>';}).join("")+'</div>';
  }
  e.querySelectorAll("input").forEach(function(n){n.addEventListener("input",calc);});
  calc();
};
RENDER["upwork-fiverr-fee-calculator"]=function(e){
  e.innerHTML='<div class="row"><div><label class="flabel" for="ufAmt">Project amount (client pays)</label><input type="number" id="ufAmt" min="0" step="any" value="500"></div>'
  +'<div><label class="flabel" for="ufPlat">Platform</label><select id="ufPlat"><option value="10">Upwork — 10% fee</option><option value="20">Fiverr — 20% fee</option><option value="custom">Custom percentage</option></select></div></div>'
  +'<div id="ufCustomRow" class="hidden"><label class="flabel" for="ufCustom">Custom fee (%)</label><input type="number" id="ufCustom" min="0" max="90" step="any" value="15"></div>'
  +'<p id="ufMsg"></p><div id="ufOut"></div>'
  +'<p class="hint">Uses the platforms\u2019 standard fees (Upwork 10%, Fiverr 20%) as of November 2026. Fees can change — check the platform\u2019s current fee page before a large contract. Taxes and withdrawal charges are not included.</p>';
  function rate(){var v=$("ufPlat").value; if(v==="custom"){var c=num($("ufCustom").value); return (c===null||c<0||c>90)?null:c;} return parseFloat(v);}
  function calc(){
    var amt=num($("ufAmt").value), r=rate(), msg=$("ufMsg"), out=$("ufOut");
    $("ufCustomRow").classList.toggle("hidden",$("ufPlat").value!=="custom");
    if(amt===null||amt<0){msg.innerHTML=errBox("Enter a project amount of 0 or more.");out.innerHTML="";return;}
    if(r===null){msg.innerHTML=errBox("Enter a custom fee between 0% and 90%.");out.innerHTML="";return;}
    msg.innerHTML="";
    var fee=amt*r/100, net=amt-fee, gross=(r>=100)?0:amt/(1-r/100);
    out.innerHTML='<div class="stats">'
    +'<div class="stat"><b>'+fmtN(fee,2)+'</b><span>Platform fee ('+fmtN(r,1)+'%)</span></div>'
    +'<div class="stat"><b>'+fmtN(net,2)+'</b><span>You receive</span></div>'
    +'<div class="stat"><b>'+fmtN(gross,2)+'</b><span>Charge this to net '+fmtN(amt,2)+'</span></div></div>';
  }
  e.querySelectorAll("input,select").forEach(function(n){n.addEventListener("input",calc);n.addEventListener("change",calc);});
  calc();
};
RENDER["screen-recorder"]=function(e){
  var rec=null,chunks=[],stream=null;
  e.innerHTML='<p class="hint">Records your screen, a window or a tab using your browser\u2019s screen sharing. The recording is made on your device and is never uploaded. Works in Chrome, Edge and Firefox on desktop; system audio is only included when the browser offers it (Chrome can share tab audio).</p>'
  +'<div class="btns"><button class="btn" id="srStart">\u25CF Start Recording</button><button class="btn ghost" id="srStop" disabled>Stop Recording</button></div>'
  +'<p id="srMsg"></p><div id="srOut"></div>';
  function cleanup(){if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;}}
  $("srStart").onclick=function(){
    var msg=$("srMsg");
    if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){msg.innerHTML=errBox("Your browser does not support screen recording. Use Chrome, Edge or Firefox on a desktop computer.");return;}
    if(typeof MediaRecorder==="undefined"){msg.innerHTML=errBox("Your browser does not support MediaRecorder, so it cannot record the screen.");return;}
    msg.innerHTML=""; $("srOut").innerHTML=""; chunks=[];
    navigator.mediaDevices.getDisplayMedia({video:true,audio:true}).then(function(s){
      stream=s;
      var mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":(MediaRecorder.isTypeSupported("video/webm")?"video/webm":"");
      try{rec=new MediaRecorder(s,mime?{mimeType:mime}:undefined);}catch(err){rec=new MediaRecorder(s);}
      rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data);};
      rec.onstop=function(){
        cleanup(); $("srStart").disabled=false; $("srStop").disabled=true;
        var blob=new Blob(chunks,{type:"video/webm"}), url=URL.createObjectURL(blob);
        $("srOut").innerHTML='<video controls style="width:100%;border-radius:12px" src="'+url+'"></video><div class="btns"><button class="btn" id="srDl">\u2B07 Download Recording (WebM)</button></div><p class="hint">Preview your recording above, then download it. Nothing was uploaded — the file exists only in this page until you save it.</p>';
        $("srDl").onclick=function(){download("screen-recording.webm",blob);};
      };
      s.getVideoTracks()[0].addEventListener("ended",function(){if(rec&&rec.state!=="inactive")rec.stop();});
      rec.start(250); $("srStart").disabled=true; $("srStop").disabled=false;
      msg.innerHTML='<p class="hint">Recording\u2026 use Stop Recording here, or the browser\u2019s Stop sharing indicator, when you are done.</p>';
    }).catch(function(){msg.innerHTML=errBox("Screen sharing was cancelled or blocked. Press Start Recording and pick a screen, window or tab to share.");});
  };
  $("srStop").onclick=function(){if(rec&&rec.state!=="inactive")rec.stop();};
};
RENDER["hashtag-generator"]=function(e){
  var TAGS={
   fitness:["#fitness","#gym","#workout","#fitnessmotivation","#training","#healthylifestyle","#gymlife","#fitfam","#exercise","#muscle","#bodybuilding","#cardio","#strengthtraining","#fitnessjourney","#personaltrainer"],
   food:["#food","#foodie","#instafood","#foodphotography","#yummy","#delicious","#foodblogger","#homemade","#foodlover","#tasty","#cooking","#foodstagram","#healthyfood","#recipes","#dinner"],
   travel:["#travel","#travelgram","#instatravel","#wanderlust","#travelphotography","#vacation","#adventure","#explore","#travelblogger","#holiday","#trip","#naturelover","#traveltheworld","#backpacking","#citybreak"],
   fashion:["#fashion","#style","#ootd","#fashionblogger","#outfitoftheday","#instafashion","#fashionstyle","#streetstyle","#lookbook","#fashionista","#styleinspo","#clothing","#trendy","#outfitideas","#moda"],
   tech:["#technology","#tech","#innovation","#gadgets","#programming","#coding","#software","#ai","#artificialintelligence","#developer","#webdevelopment","#startup","#futuretech","#computerscience","#technews"],
   business:["#business","#entrepreneur","#smallbusiness","#marketing","#success","#hustle","#businessowner","#digitalmarketing","#branding","#startup","#leadership","#motivation","#businesstips","#socialmediamarketing","#growth"],
   photography:["#photography","#photooftheday","#photographer","#naturephotography","#portraitphotography","#streetphotography","#photographylovers","#instaphoto","#camera","#photoshoot","#landscapephotography","#travelphotography","#canonphotography","#lightroom","#shotoniphone"],
   music:["#music","#musician","#singer","#livemusic","#newmusic","#musicproducer","#guitar","#piano","#concert","#songwriter","#musicvideo","#instamusic","#musiclover","#band","#musiclife"],
   nature:["#nature","#naturephotography","#naturelovers","#wildlife","#landscape","#outdoors","#mountains","#forest","#sunset","#naturegram","#earthpix","#hiking","#adventuretime","#greenery","#scenic"],
   art:["#art","#artist","#artwork","#drawing","#painting","#illustration","#digitalart","#artistsoninstagram","#sketch","#artoftheday","#creative","#design","#contemporaryart","#artgallery","#instaart"],
   pets:["#pets","#dogsofinstagram","#catsofinstagram","#petlover","#doglover","#catlover","#puppy","#kitten","#petstagram","#doglovers","#catlife","#doglife","#animals","#cuteanimals","#petoftheday"],
   gaming:["#gaming","#gamer","#videogames","#gamingcommunity","#esports","#twitch","#gaminglife","#pcgaming","#playstation","#xbox","#nintendo","#gamerlife","#gameplay","#streamer","#retrogaming"],
   beauty:["#beauty","#makeup","#skincare","#beautyblogger","#makeuplover","#cosmetics","#glowingskin","#selfcare","#beautytips","#makeupartist","#naturalbeauty","#haircare","#nailart","#beautycommunity","#makeupoftheday"],
   sports:["#sports","#sport","#football","#soccer","#basketball","#cricket","#tennis","#running","#athlete","#sportslife","#fitnessgoals","#gameday","#trainingday","#sportsphotography","#marathon"]
  };
  var opts=Object.keys(TAGS).map(function(k){return '<option value="'+k+'">'+k.charAt(0).toUpperCase()+k.slice(1)+'</option>';}).join("");
  e.innerHTML='<div class="row"><div><label class="flabel" for="hgCat">Category</label><select id="hgCat">'+opts+'</select></div>'
  +'<div><label class="flabel" for="hgKey">Your keyword (optional)</label><input type="text" id="hgKey" placeholder="e.g. yoga, pizza, paris"></div></div>'
  +'<div class="btns"><button class="btn" id="hgGo">Generate Hashtags</button><button class="btn ghost" id="hgCopy">Copy Hashtags</button></div>'
  +'<p id="hgMsg"></p><label class="flabel" for="hgOut">Your hashtags</label><textarea id="hgOut" rows="5" readonly placeholder="Your hashtags will appear here\u2026"></textarea><p id="hgCount" class="hint"></p>'
  +'<p class="hint">These are curated, widely used hashtags — not live trending data. Check current trends on the platform itself, and keep only the tags that truly describe your post.</p>';
  function gen(){
    var cat=$("hgCat").value, list=TAGS[cat].slice();
    for(var i=list.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=list[i];list[i]=list[j];list[j]=t;}
    var out=list.slice(0,18), kw=$("hgKey").value.trim().toLowerCase().replace(/[^a-z0-9 ]/g,"").trim();
    if(kw){var base=kw.replace(/\s+/g,""); out.unshift("#"+base); out.unshift("#"+base+cat); out.push("#"+base+"daily","#"+base+"lover");}
    out=out.filter(function(v,ix){return out.indexOf(v)===ix;}).slice(0,30);
    $("hgOut").value=out.join(" ");
    $("hgCount").textContent=out.length+" hashtags ready — copy and paste them into your post.";
  }
  $("hgGo").onclick=gen;
  $("hgCopy").onclick=function(){if(!$("hgOut").value){$("hgMsg").innerHTML=errBox("Generate a set of hashtags first.");return;} $("hgMsg").innerHTML=""; copyText($("hgOut").value,this);};
  gen();
};
RENDER["speech-to-text"]=function(e){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  e.innerHTML='<p class="err" role="alert">Please read first: in Chrome, speech recognition is done by Google\u2019s speech service — your audio is sent to Google to be transcribed, so this is not fully offline or private. Do not dictate sensitive information. Works in Chrome and Edge; Firefox and Safari support is limited.</p>'
  +'<div class="row"><div><label class="flabel" for="stLang">Language you will speak</label><select id="stLang"><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="es-ES">Spanish</option><option value="fr-FR">French</option><option value="de-DE">German</option><option value="hi-IN">Hindi</option><option value="ur-PK">Urdu</option><option value="ar-SA">Arabic</option><option value="pt-BR">Portuguese (Brazil)</option><option value="it-IT">Italian</option></select></div></div>'
  +'<div class="btns"><button class="btn" id="stStart">\uD83C\uDFA4 Start Listening</button><button class="btn ghost" id="stStop" disabled>Stop</button><button class="btn ghost" id="stCopy">Copy Text</button><button class="btn ghost" id="stDl">Download .txt</button><button class="btn ghost" id="stClear">Clear</button></div>'
  +'<p id="stMsg"></p><label class="flabel" for="stOut">Your transcript</label><textarea id="stOut" rows="9" placeholder="Your words will appear here as you speak\u2026"></textarea><p id="stLive" class="hint"></p>';
  if(!SR){$("stMsg").innerHTML=errBox("Your browser does not support speech recognition. Open this page in Chrome or Edge to dictate.");$("stStart").disabled=true;return;}
  var rec=null,listening=false,wantOn=false;
  function start(){
    rec=new SR(); rec.lang=$("stLang").value; rec.continuous=true; rec.interimResults=true;
    rec.onresult=function(ev){
      var interim="",finals="";
      for(var i=ev.resultIndex;i<ev.results.length;i++){var r=ev.results[i]; if(r.isFinal)finals+=r[0].transcript; else interim+=r[0].transcript;}
      if(finals){var ta=$("stOut"); ta.value+=(ta.value&&!/[\s\n]$/.test(ta.value)?" ":"")+finals.trim()+" ";}
      $("stLive").textContent=interim?("Listening\u2026 "+interim):"";
    };
    rec.onerror=function(ev){if(ev.error==="not-allowed"||ev.error==="service-not-allowed"){$("stMsg").innerHTML=errBox("Microphone access was blocked. Allow microphone permission for this site in your browser settings, then try again.");wantOn=false;setUi();} };
    rec.onend=function(){if(wantOn){try{rec.start();}catch(err){}} else setUi();};
    try{rec.start(); wantOn=true; setUi(); $("stMsg").innerHTML="";}catch(err){}
  }
  function setUi(){$("stStart").disabled=listening||wantOn; $("stStop").disabled=!(listening||wantOn); if(!(listening||wantOn))$("stLive").textContent="";}
  $("stStart").onclick=function(){listening=true;start();setUi();};
  $("stStop").onclick=function(){wantOn=false;listening=false; if(rec){try{rec.stop();}catch(err){}} setUi();};
  $("stCopy").onclick=function(){copyText($("stOut").value,this);};
  $("stDl").onclick=function(){download("transcript.txt",$("stOut").value);};
  $("stClear").onclick=function(){$("stOut").value="";$("stLive").textContent="";};
};
RENDER["qr-code-scanner"]=function(e){
  var camStream=null,scanning=false;
  e.innerHTML='<p class="hint">Decoding runs in your browser with the jsQR library (loaded only for this tool) — your image is never uploaded. Clear, complete codes read best; blurry or damaged codes may not decode.</p>'
  +'<div class="btns"><label class="btn" for="qsFile" style="cursor:pointer">\uD83D\uDCC1 Upload Image</label><input type="file" id="qsFile" accept="image/*" class="hidden"><button class="btn ghost" id="qsCam">\uD83D\uDCF7 Use Camera</button><button class="btn ghost hidden" id="qsStop">Stop Camera</button></div>'
  +'<p id="qsMsg"></p><video id="qsVideo" playsinline muted style="width:100%;border-radius:12px" class="hidden"></video><canvas id="qsCanvas" class="hidden"></canvas>'
  +'<div id="qsOut"></div>';
  function showResult(txt){
    var isUrl=/^https?:\/\/\S+$/i.test(txt.trim());
    $("qsOut").innerHTML='<label class="flabel">Decoded result</label><textarea rows="3" readonly>'+esc(txt)+'</textarea>'
    +(isUrl?'<div class="btns"><a class="btn" href="'+esc(txt.trim())+'" target="_blank" rel="noopener noreferrer">Open Link</a><button class="btn ghost" id="qsCopy">Copy</button></div><p class="hint">Check the address carefully before opening it — only continue if it is the site you expected.</p>':'<div class="btns"><button class="btn ghost" id="qsCopy">Copy Result</button></div>');
    $("qsCopy").onclick=function(){copyText(txt,this);};
  }
  function decodeFromCanvas(cv){
    var ctx=cv.getContext("2d",{willReadFrequently:true});
    var img=ctx.getImageData(0,0,cv.width,cv.height);
    var code=window.jsQR?window.jsQR(img.data,cv.width,cv.height):null;
    return code?code.data:null;
  }
  function ensureLib(cb){
    if(window.jsQR){cb(true);return;}
    if(typeof loadLib==="function"){loadLib("jsqr").then(cb);} else cb(false);
  }
  $("qsFile").addEventListener("change",function(){
    var f=this.files&&this.files[0]; if(!f)return;
    $("qsMsg").innerHTML='<p class="hint">Reading image\u2026</p>';
    ensureLib(function(ok){
      if(!ok){$("qsMsg").innerHTML=errBox("The QR library could not load. Check your connection and try again.");return;}
      var img=new Image();
      img.onload=function(){
        var cv=$("qsCanvas"); var scale=Math.min(1,1600/Math.max(img.width,img.height));
        cv.width=Math.round(img.width*scale); cv.height=Math.round(img.height*scale);
        cv.getContext("2d",{willReadFrequently:true}).drawImage(img,0,0,cv.width,cv.height);
        URL.revokeObjectURL(img.src);
        var res=decodeFromCanvas(cv);
        if(res){$("qsMsg").innerHTML="";showResult(res);}
        else{$("qsOut").innerHTML="";$("qsMsg").innerHTML=errBox("No QR code found in that image. Try a sharper, closer photo with the whole code in frame.");}
      };
      img.onerror=function(){$("qsMsg").innerHTML=errBox("That file could not be read as an image.");};
      img.src=URL.createObjectURL(f);
    });
  });
  function stopCam(){scanning=false; if(camStream){camStream.getTracks().forEach(function(t){t.stop();});camStream=null;} $("qsVideo").classList.add("hidden"); $("qsStop").classList.add("hidden"); $("qsCam").classList.remove("hidden");}
  $("qsStop").onclick=stopCam;
  $("qsCam").onclick=function(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$("qsMsg").innerHTML=errBox("Your browser cannot access a camera here. Upload an image instead.");return;}
    ensureLib(function(ok){
      if(!ok){$("qsMsg").innerHTML=errBox("The QR library could not load. Check your connection and try again.");return;}
      navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){
        camStream=s; var v=$("qsVideo"); v.srcObject=s; v.classList.remove("hidden");
        $("qsStop").classList.remove("hidden"); $("qsCam").classList.add("hidden");
        $("qsMsg").innerHTML='<p class="hint">Hold the QR code steady in view\u2026</p>';
        v.play(); scanning=true;
        (function tick(){
          if(!scanning)return;
          if(v.readyState===v.HAVE_ENOUGH_DATA){
            var cv=$("qsCanvas"); cv.width=v.videoWidth; cv.height=v.videoHeight;
            cv.getContext("2d",{willReadFrequently:true}).drawImage(v,0,0,cv.width,cv.height);
            var res=cv.width?decodeFromCanvas(cv):null;
            if(res){$("qsMsg").innerHTML="";showResult(res);stopCam();return;}
          }
          requestAnimationFrame(tick);
        })();
      }).catch(function(){$("qsMsg").innerHTML=errBox("Camera access was blocked or no camera was found. Allow camera permission, or upload an image instead.");});
    });
  };
};
RENDER["voice-recorder"]=function(e){
  e.innerHTML='<div class="btns"><button class="btn" id="vrTabRec">\uD83C\uDFA4 Record Voice</button><button class="btn ghost" id="vrTabTrim">\u2702\uFE0F Trim Audio</button></div>'
  +'<div id="vrRecPane"><p class="hint">Recordings are made in your browser and never uploaded. In Chrome they download as WebM audio.</p>'
  +'<div class="btns"><button class="btn" id="vrStart">\u25CF Start Recording</button><button class="btn ghost" id="vrStop" disabled>Stop</button></div><p id="vrMsg"></p><div id="vrRecOut"></div></div>'
  +'<div id="vrTrimPane" class="hidden"><p class="hint">Upload an audio file, set the start and end seconds, and download the trimmed section as WAV. Basic start/end cutting only — no fades or effects.</p>'
  +'<label class="flabel" for="vrFile">Audio file</label><input type="file" id="vrFile" accept="audio/*">'
  +'<p id="vrDur" class="hint"></p><div class="row"><div><label class="flabel" for="vrStartS">Start (seconds)</label><input type="number" id="vrStartS" min="0" step="0.1" value="0"></div>'
  +'<div><label class="flabel" for="vrEndS">End (seconds)</label><input type="number" id="vrEndS" min="0" step="0.1" value="10"></div></div>'
  +'<div class="btns"><button class="btn" id="vrTrim">Trim &amp; Prepare Download</button></div><p id="vrTrimMsg"></p><div id="vrTrimOut"></div></div>';
  var tabR=$("vrTabRec"),tabT=$("vrTabTrim");
  function setMode(trim){$("vrRecPane").classList.toggle("hidden",trim);$("vrTrimPane").classList.toggle("hidden",!trim);tabR.className=trim?"btn ghost":"btn";tabT.className=trim?"btn":"btn ghost";}
  tabR.onclick=function(){setMode(false);}; tabT.onclick=function(){setMode(true);};
  // --- record mode ---
  var rec=null,chunks=[],mstream=null;
  $("vrStart").onclick=function(){
    var msg=$("vrMsg");
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){msg.innerHTML=errBox("Your browser does not support voice recording. Try Chrome or Edge.");return;}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
      mstream=s; chunks=[]; $("vrRecOut").innerHTML=""; msg.innerHTML="";
      try{rec=new MediaRecorder(s);}catch(err){rec=null;}
      if(!rec){msg.innerHTML=errBox("Recording could not start in this browser.");s.getTracks().forEach(function(t){t.stop();});return;}
      rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data);};
      rec.onstop=function(){
        s.getTracks().forEach(function(t){t.stop();});
        $("vrStart").disabled=false; $("vrStop").disabled=true;
        var type=rec.mimeType||"audio/webm", blob=new Blob(chunks,{type:type}), url=URL.createObjectURL(blob);
        $("vrRecOut").innerHTML='<audio controls style="width:100%" src="'+url+'"></audio><div class="btns"><button class="btn" id="vrDl">\u2B07 Download Recording</button></div>';
        $("vrDl").onclick=function(){download("voice-recording.webm",blob);};
      };
      rec.start(250); $("vrStart").disabled=true; $("vrStop").disabled=false;
      msg.innerHTML='<p class="hint">Recording\u2026 press Stop when you are done.</p>';
    }).catch(function(){msg.innerHTML=errBox("Microphone access was blocked. Allow microphone permission for this site, then try again.");});
  };
  $("vrStop").onclick=function(){if(rec&&rec.state!=="inactive")rec.stop();};
  // --- trim mode ---
  var audioBuf=null,actx=null;
  function wavEncode(buf){
    var nCh=buf.numberOfChannels,sr=buf.sampleRate,len=buf.length*nCh*2+44,out=new DataView(new ArrayBuffer(44+buf.length*nCh*2));
    function ws(off,s){for(var i=0;i<s.length;i++)out.setUint8(off+i,s.charCodeAt(i));}
    ws(0,"RIFF"); out.setUint32(4,36+buf.length*nCh*2,true); ws(8,"WAVEfmt "); out.setUint32(16,16,true); out.setUint16(20,1,true);
    out.setUint16(22,nCh,true); out.setUint32(24,sr,true); out.setUint32(28,sr*nCh*2,true); out.setUint16(32,nCh*2,true); out.setUint16(34,16,true);
    ws(36,"data"); out.setUint32(40,buf.length*nCh*2,true);
    var off=44,chans=[]; for(var c=0;c<nCh;c++)chans.push(buf.getChannelData(c));
    for(var i=0;i<buf.length;i++)for(var c2=0;c2<nCh;c2++){var v=Math.max(-1,Math.min(1,chans[c2][i])); out.setInt16(off,v<0?v*0x8000:v*0x7FFF,true); off+=2;}
    return new Blob([out],{type:"audio/wav"});
  }
  $("vrFile").addEventListener("change",function(){
    var f=this.files&&this.files[0]; if(!f)return;
    $("vrTrimMsg").innerHTML='<p class="hint">Reading audio\u2026</p>'; $("vrTrimOut").innerHTML=""; audioBuf=null;
    f.arrayBuffer().then(function(ab){
      actx=actx||new (window.AudioContext||window.webkitAudioContext)();
      return actx.decodeAudioData(ab);
    }).then(function(buf){
      audioBuf=buf;
      $("vrDur").textContent="Duration: "+fmtN(buf.duration,1)+" seconds. Set your start and end points below.";
      $("vrEndS").value=fmtN(Math.min(buf.duration,10),1);
      $("vrTrimMsg").innerHTML="";
    }).catch(function(){$("vrTrimMsg").innerHTML=errBox("That file could not be decoded as audio. Try an MP3, WAV, M4A or WebM audio file.");});
  });
  $("vrTrim").onclick=function(){
    var msg=$("vrTrimMsg");
    if(!audioBuf){msg.innerHTML=errBox("Upload an audio file first.");return;}
    var s=num($("vrStartS").value), en=num($("vrEndS").value);
    if(s===null||en===null||s<0||en<=s||s>=audioBuf.duration){msg.innerHTML=errBox("Enter a start second and an end second after it, inside the file\u2019s duration.");return;}
    en=Math.min(en,audioBuf.duration);
    var sr=audioBuf.sampleRate,nCh=audioBuf.numberOfChannels,frames=Math.floor((en-s)*sr);
    var off=new OfflineAudioContext(nCh,frames,sr),src=off.createBufferSource(); src.buffer=audioBuf; src.connect(off.destination); src.start(0,s,en-s);
    off.startRendering().then(function(rendered){
      var blob=wavEncode(rendered),url=URL.createObjectURL(blob);
      $("vrTrimOut").innerHTML='<audio controls style="width:100%" src="'+url+'"></audio><div class="btns"><button class="btn" id="vrTrimDl">\u2B07 Download Trimmed Audio (WAV)</button></div>';
      $("vrTrimDl").onclick=function(){download("trimmed-audio.wav",blob);};
      msg.innerHTML="";
    }).catch(function(){msg.innerHTML=errBox("Trimming failed in this browser. Try a shorter section or a different file.");});
  };
};

/* ToolMater renderers — YouTube creator tools (browser-only, template-based). */
RENDER["youtube-hashtag-generator"]=function(e){
  var TAGS={
   general:["#youtube","#video","#viral","#trending","#subscribe","#youtuber","#newvideo","#watchnow","#contentcreator","#vlog"],
   gaming:["#gaming","#gamer","#gameplay","#videogames","#gamingcommunity","#letsplay","#streamer","#pcgaming","#esports","#gaminglife"],
   tech:["#tech","#technology","#gadgets","#techreview","#innovation","#smartphone","#technews","#unboxing","#review","#techtips"],
   cooking:["#cooking","#recipe","#foodie","#homecooking","#easyrecipes","#foodlover","#yummy","#instafood","#homemade","#dinnerideas","#mealprep","#tasty"],
   fitness:["#fitness","#workout","#gym","#fitnessmotivation","#training","#healthylifestyle","#exercise","#fitfam","#homeworkout","#gymlife"],
   travel:["#travel","#travelvlog","#wanderlust","#travelgram","#adventure","#explore","#vacation","#travelphotography","#trip","#traveltheworld"],
   music:["#music","#newmusic","#musicvideo","#singer","#musician","#livemusic","#song","#cover","#musiclover","#instamusic"],
   education:["#education","#learning","#tutorial","#study","#onlineteaching","#edtech","#learnonline","#students","#knowledge","#howto"],
   beauty:["#beauty","#makeup","#skincare","#beautytips","#makeuptutorial","#glowingskin","#selfcare","#haircare","#beautyblogger","#makeuplover"],
   comedy:["#comedy","#funny","#funnyvideos","#humor","#lol","#memes","#funnymoments","#comedyvideos","#entertainment","#viralvideo"],
   sports:["#sports","#sport","#football","#cricket","#athlete","#gameday","#trainingday","#sportslife","#fitnessgoals","#matchday"],
   business:["#business","#entrepreneur","#smallbusiness","#marketing","#startup","#businesstips","#success","#digitalmarketing","#branding","#growth"]
  };
  var opts=Object.keys(TAGS).map(function(k){return '<option value="'+k+'">'+k.charAt(0).toUpperCase()+k.slice(1)+'</option>';}).join("");
  e.innerHTML='<div class="row"><div><label class="flabel" for="yhTopic">Video topic or main keyword</label><input type="text" id="yhTopic" placeholder="e.g. easy pasta recipe" autocomplete="off"></div>'
  +'<div><label class="flabel" for="yhCat">Video category</label><select id="yhCat">'+opts+'</select></div></div>'
  +'<div class="btns"><button class="btn" id="yhGo">Generate Hashtags</button><button class="btn ghost" id="yhCopy">Copy Hashtags</button></div>'
  +'<p id="yhMsg"></p><label class="flabel" for="yhOut">Your YouTube hashtags</label><textarea id="yhOut" rows="4" readonly placeholder="Your hashtags will appear here\u2026"></textarea><p id="yhCount" class="hint"></p>'
  +'<p class="hint">YouTube shows the first 3 hashtags above your video title, so the generator puts your topic tags first. YouTube allows up to 15 hashtags in a description \u2014 videos with more than 15 have all of them ignored. These are template-based suggestions from curated lists, not live YouTube search data.</p>';
  function gen(){
    var topic=$("yhTopic").value.trim().toLowerCase().replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ").trim();
    var cat=$("yhCat").value, out=[];
    if(topic){
      var words=topic.split(" "), base=words.join("");
      out.push("#"+base);
      if(words.length>1){ if(words[0].length>2&&out.indexOf("#"+words[0])<0)out.push("#"+words[0]); var last=words[words.length-1]; if(last.length>2&&out.indexOf("#"+last)<0)out.push("#"+last); }
    }
    TAGS[cat].forEach(function(t){ if(out.indexOf(t)<0&&out.length<15)out.push(t); });
    $("yhOut").value=out.join(" ");
    $("yhCount").textContent=out.length+" hashtags ready. The first 3 \u2014 "+out.slice(0,3).join(" ")+" \u2014 are the ones YouTube shows above your title.";
  }
  $("yhGo").onclick=gen;
  $("yhCopy").onclick=function(){ if(!$("yhOut").value){$("yhMsg").innerHTML=errBox("Generate a set of hashtags first.");return;} $("yhMsg").innerHTML=""; copyText($("yhOut").value,this); };
  gen();
};
RENDER["youtube-title-generator"]=function(e){
  var TPL={
   howto:["How to {T} (Step by Step)","How to {T} for Beginners","How to {T} Like a Pro","How to {T} in 10 Minutes a Day","The Easiest Way to {T}","How to {T}: A Complete Beginner's Guide","How to {T} Without Making Mistakes","{T} \u2014 Get Started Today","How to {T} Faster and Better","How to {T} \u2014 Full Tutorial"],
   list:["7 {T} Tips You Need to Know","10 {T} Ideas to Try Today","5 {T} Mistakes Everyone Makes","9 {T} Hacks That Actually Work","3 {T} Secrets Nobody Tells You","12 {T} Examples to Learn From","5 Best {T} Tools and Resources","7 {T} Lessons I Learned the Hard Way","10 Simple {T} Tricks for Beginners","6 {T} Myths You Should Stop Believing"],
   question:["Is {T} Worth It? My Honest Take","Why Does {T} Matter So Much?","What Is {T}? Explained Simply","Can You Really {T}?","What Nobody Tells You About {T}","Why Everyone Is Talking About {T}","How Does {T} Actually Work?","Is {T} Right for You?","What Happens When You Try {T}?","How Long Does {T} Really Take?"],
   beginner:["{T} for Beginners: Start Here","Beginner's Guide to {T}","{T} Basics: Everything You Need to Know","Your First {T}: A Simple Guide","{T} Explained for Complete Beginners","Learn {T} From Scratch","{T} 101: The Basics Explained","Starting {T}? Watch This First","The Beginner's Roadmap to {T}","{T} Made Simple for New Viewers"],
   review:["{T}: Honest Review and Results","I Tried {T} for 30 Days","{T} Review: What Worked and What Didn't","The Truth About {T}","{T} \u2014 Pros, Cons and My Verdict","I Tested {T} So You Don't Have To","{T} Results After One Month","Is This the Best Way to {T}?","{T} Uncovered: My Full Experience","What I Wish I Knew Before {T}"]
  };
  var opts=Object.keys(TPL).map(function(k){return '<option value="'+k+'">'+({howto:"How-To",list:"Lists & Tips",question:"Questions",beginner:"Beginner",review:"Review & Results"})[k]+'</option>';}).join("");
  e.innerHTML='<div class="row"><div><label class="flabel" for="ygTopic">Video topic or keyword</label><input type="text" id="ygTopic" placeholder="e.g. home workout" autocomplete="off"></div>'
  +'<div><label class="flabel" for="ygStyle">Title style</label><select id="ygStyle">'+opts+'</select></div></div>'
  +'<div class="btns"><button class="btn" id="ygGo">Generate Titles</button><button class="btn ghost" id="ygCopy">Copy All Titles</button></div>'
  +'<p id="ygMsg"></p><div id="ygOut"></div>'
  +'<p class="hint">Titles are built from proven title templates with your topic inserted \u2014 they are ideas to edit and make your own, not AI-generated and not based on YouTube search data. YouTube titles can be up to 100 characters; every suggestion shows its length.</p>';
  var titles=[];
  function cap(s){ return s.replace(/\b\w/g,function(c){return c.toUpperCase();}); }
  function gen(){
    var topic=$("ygTopic").value.trim().replace(/\s+/g," ");
    if(!topic){ $("ygMsg").innerHTML=errBox("Type your video topic or keyword first."); $("ygOut").innerHTML=""; titles=[]; return; }
    $("ygMsg").innerHTML="";
    var T=cap(topic);
    titles=TPL[$("ygStyle").value].map(function(t){ return t.replace(/\{T\}/g,T); });
    $("ygOut").innerHTML='<div class="stats">'+titles.map(function(t){ return '<div class="stat"><b>'+t.length+' chars</b><span>'+t.replace(/</g,"&lt;")+'</span></div>'; }).join("")+'</div>';
  }
  $("ygGo").onclick=gen;
  $("ygCopy").onclick=function(){ if(!titles.length){$("ygMsg").innerHTML=errBox("Generate a set of titles first.");return;} $("ygMsg").innerHTML=""; copyText(titles.join("\n"),this); };
};
RENDER["youtube-description-generator"]=function(e){
  e.innerHTML='<label class="flabel" for="ydTopic">Video title or topic</label><input type="text" id="ydTopic" placeholder="e.g. How to Bake Sourdough Bread at Home" autocomplete="off">'
  +'<div class="row"><div><label class="flabel" for="ydChannel">Your channel name</label><input type="text" id="ydChannel" placeholder="e.g. My Kitchen Lab" autocomplete="off"></div>'
  +'<div><label class="flabel" for="ydKeys">Key points or keywords (comma separated, optional)</label><input type="text" id="ydKeys" placeholder="e.g. sourdough starter, kneading, baking times" autocomplete="off"></div></div>'
  +'<div class="btns"><button class="btn" id="ydGo">Generate Description</button><button class="btn ghost" id="ydCopy">Copy Description</button></div>'
  +'<p id="ydMsg"></p><label class="flabel" for="ydOut">Your video description</label><textarea id="ydOut" rows="12" readonly placeholder="Your description will appear here\u2026"></textarea><p id="ydCount" class="hint"></p>'
  +'<p class="hint">The description is assembled from a fixed template with your topic, channel and keywords inserted \u2014 edit the chapter times, links and details before you publish. It is not AI-written and uses no YouTube data.</p>';
  function gen(){
    var topic=$("ydTopic").value.trim().replace(/\s+/g," ");
    if(!topic){ $("ydMsg").innerHTML=errBox("Type your video title or topic first."); return; }
    $("ydMsg").innerHTML="";
    var channel=$("ydChannel").value.trim()||"our channel";
    var keys=$("ydKeys").value.split(",").map(function(s){return s.trim();}).filter(function(s){return s;});
    var STOP={how:1,the:1,and:1,for:1,with:1,your:1,you:1,this:1,that:1,from:1,at:1,on:1,in:1,to:1,of:1,an:1};
    var words=topic.toLowerCase().replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ").trim().split(" ").filter(function(w){return w.length>2&&!STOP[w];});
    var base=words.join("");
    var bullets=keys.length?keys.map(function(k){return "\u2022 "+k.charAt(0).toUpperCase()+k.slice(1);}).join("\n"):"\u2022 The key idea behind "+topic+"\n\u2022 A step-by-step walkthrough you can follow along with\n\u2022 Common mistakes to avoid";
    var out=topic+"\n\nIn this video, we go through "+topic.toLowerCase()+" \u2014 step by step, in plain language, with practical tips you can use straight away. Watch to the end for the part most people get wrong.\n\nWHAT YOU WILL LEARN\n"+bullets+"\n\nCHAPTERS\n00:00 Introduction\n00:45 Getting started\n[Add your own chapter times here \u2014 YouTube turns a timestamp list like this into clickable chapters.]\n\nENJOYED THIS VIDEO?\nSubscribe to "+channel+" for more videos like this, and turn on notifications so you never miss an upload. Leave a comment below and tell us what you would like to see next.\n\nCONNECT\n[Add your website and social links here]\n\n#"+base+(words.length>1?" #"+words[0]+" #"+words[words.length-1]:"")+"\n\nThanks for watching!";
    $("ydOut").value=out;
    $("ydCount").textContent=out.length+" of 5,000 characters used \u2014 YouTube's description limit.";
  }
  $("ydGo").onclick=gen;
  $("ydCopy").onclick=function(){ if(!$("ydOut").value){$("ydMsg").innerHTML=errBox("Generate a description first.");return;} $("ydMsg").innerHTML=""; copyText($("ydOut").value,this); };
};
RENDER["youtube-video-tags-generator"]=function(e){
  e.innerHTML='<label class="flabel" for="yvKey">Main keyword or video topic</label><input type="text" id="yvKey" placeholder="e.g. sourdough bread" autocomplete="off">'
  +'<label class="flabel" for="yvExtra">Extra keywords (one per line or comma separated, optional)</label><textarea id="yvExtra" rows="3" placeholder="baking for beginners&#10;homemade bread"></textarea>'
  +'<div class="btns"><button class="btn" id="yvGo">Generate Tags</button><button class="btn ghost" id="yvCopy">Copy Tags</button></div>'
  +'<p id="yvMsg"></p><label class="flabel" for="yvOut">Your tags (paste into YouTube Studio)</label><textarea id="yvOut" rows="5" readonly placeholder="Your tags will appear here\u2026"></textarea><p id="yvCount" class="hint"></p>'
  +'<p class="hint">Tags are built from fixed keyword patterns around your topic \u2014 template-based suggestions, not data from YouTube search. YouTube allows 500 characters of tags in total; the generator trims the list to fit.</p>';
  function gen(){
    var key=$("yvKey").value.trim().toLowerCase().replace(/\s+/g," ");
    if(!key){ $("yvMsg").innerHTML=errBox("Type your main keyword or video topic first."); return; }
    $("yvMsg").innerHTML="";
    var tags=[key,"how to "+key,key+" tutorial",key+" guide",key+" tips","best "+key,key+" for beginners",key+" explained",key+" step by step"];
    $("yvExtra").value.split(/[\n,]/).map(function(s){return s.trim().toLowerCase();}).filter(function(s){return s;}).forEach(function(x){ if(tags.indexOf(x)<0)tags.push(x); });
    var kept=[],total=0;
    tags.forEach(function(t){ var add=t.length+(kept.length?2:0); if(total+add<=500){ kept.push(t); total+=add; } });
    $("yvOut").value=kept.join(", ");
    $("yvCount").textContent=kept.length+" tags \u00b7 "+total+" of 500 characters used.";
  }
  $("yvGo").onclick=gen;
  $("yvCopy").onclick=function(){ if(!$("yvOut").value){$("yvMsg").innerHTML=errBox("Generate a set of tags first.");return;} $("yvMsg").innerHTML=""; copyText($("yvOut").value,this); };
};
RENDER["youtube-character-counter"]=function(e){
  var LIMITS={title:["Video title",100],description:["Video description",5000],tags:["Tags (all tags together)",500],comment:["Comment",10000],playlist:["Playlist title",100],channel:["Channel name",100]};
  var opts=Object.keys(LIMITS).map(function(k){return '<option value="'+k+'">'+LIMITS[k][0]+' \u2014 max '+LIMITS[k][1].toLocaleString()+' characters</option>';}).join("");
  e.innerHTML='<label class="flabel" for="ycField">What are you writing?</label><select id="ycField">'+opts+'</select>'
  +'<label class="flabel" for="ycText">Your text</label><textarea id="ycText" rows="7" placeholder="Type or paste your text here\u2026"></textarea>'
  +'<div id="ycStats"></div><p id="ycMsg" class="hint">Counts update live as you type, using YouTube\u2019s published character limits.</p>';
  function upd(){
    var f=LIMITS[$("ycField").value], txt=$("ycText").value, n=txt.length, words=txt.trim()?txt.trim().split(/\s+/).length:0, left=f[1]-n, pct=Math.min(100,Math.round(n/f[1]*100));
    $("ycStats").innerHTML='<div class="stats"><div class="stat"><b>'+n.toLocaleString()+'</b><span>Characters used</span></div><div class="stat"><b>'+left.toLocaleString()+'</b><span>Characters left</span></div><div class="stat"><b>'+words.toLocaleString()+'</b><span>Words</span></div><div class="stat"><b>'+pct+'%</b><span>of the '+f[1].toLocaleString()+' limit</span></div></div>'
    +(left<0?'<p class="hint" style="color:#c0392b;font-weight:600">Over the limit by '+Math.abs(left).toLocaleString()+' characters \u2014 YouTube will not accept this '+f[0].toLowerCase()+' until you trim it.</p>':'<p class="hint">Within the limit for a YouTube '+f[0].toLowerCase()+'.</p>');
  }
  $("ycField").onchange=upd;
  $("ycText").oninput=upd;
  upd();
};

/* ===== Batch 170: 9 tools (renderers chunk 14) ===== */
RENDER["water-intake-calculator"]=function(e){
  e.innerHTML='<div class="row"><div><label class="flabel" for="wiWeight">Your body weight</label><input type="number" id="wiWeight" min="1" step="any" placeholder="e.g. 70"></div>'
  +'<div><label class="flabel" for="wiUnit">Weight unit</label><select id="wiUnit"><option value="kg" selected>Kilograms (kg)</option><option value="lb">Pounds (lb)</option></select></div></div>'
  +'<label class="flabel" for="wiAct">Activity level on a typical day</label><select id="wiAct"><option value="0" selected>Sedentary — desk work, little exercise (+0 ml)</option><option value="250">Light — exercise 1–2 days a week (+250 ml)</option><option value="500">Moderate — exercise 3–5 days a week (+500 ml)</option><option value="750">Active — exercise 6–7 days a week (+750 ml)</option><option value="1000">Very active — physical job or hard daily training (+1,000 ml)</option></select>'
  +'<div class="btns"><button class="btn" id="wiGo" type="button">Calculate Water Intake</button><button class="btn ghost" id="wiExample" type="button">Load an example</button></div>'
  +'<div id="wiMsg"></div><div id="wiOut"></div>';
  function calc(){
    var w=num($("wiWeight").value);
    if(w===null||w<=0){$("wiMsg").innerHTML=errBox("Enter your body weight first — a number above zero.");$("wiOut").innerHTML="";return}
    var kg=$("wiUnit").value==="lb"?w*0.45359237:w;
    var act=parseInt($("wiAct").value,10)||0;
    var base=Math.round(kg*35), total=base+act;
    var litres=(total/1000).toFixed(2), glasses=(total/250).toFixed(1), oz=(total/29.5735).toFixed(1);
    $("wiMsg").innerHTML="";
    $("wiOut").innerHTML='<div class="stats"><div class="stat"><b>'+fmtN(total,0)+' ml</b><span>Daily water target</span></div><div class="stat"><b>'+litres+' litres</b><span>Per day</span></div><div class="stat"><b>'+glasses+'</b><span>Glasses (250 ml)</span></div><div class="stat"><b>'+oz+' fl oz</b><span>US fluid ounces</span></div><div class="stat"><b>'+fmtN(base,0)+' ml</b><span>Base (35 ml × '+fmtN(kg,1)+' kg)</span></div><div class="stat"><b>+'+fmtN(act,0)+' ml</b><span>Activity allowance</span></div></div>'
    +'<p class="hint">Spread this across the day. Hot weather, heavy sweating, illness, pregnancy and some medical conditions change your real needs — see the Limitations below.</p>';
  }
  $("wiGo").onclick=calc;
  $("wiExample").onclick=function(){$("wiWeight").value="70";$("wiUnit").value="kg";$("wiAct").value="500";calc()};
};

RENDER["image-cropper"]=function(e){
  e.innerHTML='<label class="flabel" for="icFile">Choose an image (JPG, PNG or WebP)</label><input type="file" id="icFile" accept="image/*">'
  +'<div id="icInfo"></div>'
  +'<div id="icStage" style="display:none;position:relative;max-width:100%;margin:12px auto;touch-action:none;user-select:none;-webkit-user-select:none"><img id="icView" alt="Image being cropped" style="display:block;width:100%;height:auto"><div id="icSel" style="position:absolute;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(10,10,20,.5),0 0 0 3px rgba(67,56,202,.85);cursor:move;box-sizing:border-box"><div id="icHandle" style="position:absolute;right:-11px;bottom:-11px;width:22px;height:22px;border-radius:50%;background:#4338CA;border:2px solid #fff;cursor:nwse-resize;box-sizing:border-box"></div></div></div>'
  +'<div class="row"><div><label class="flabel" for="icX">X (px)</label><input type="number" id="icX" min="0" step="1"></div><div><label class="flabel" for="icY">Y (px)</label><input type="number" id="icY" min="0" step="1"></div><div><label class="flabel" for="icW">Width (px)</label><input type="number" id="icW" min="1" step="1"></div><div><label class="flabel" for="icH">Height (px)</label><input type="number" id="icH" min="1" step="1"></div></div>'
  +'<div class="row"><div><label class="flabel" for="icAspect">Aspect ratio</label><select id="icAspect"><option value="0" selected>Free</option><option value="1">1:1 (square)</option><option value="1.3333">4:3</option><option value="1.5">3:2</option><option value="1.7778">16:9</option></select></div>'
  +'<div><label class="flabel" for="icFmt">Download format</label><select id="icFmt"><option value="image/png" selected>PNG (lossless)</option><option value="image/jpeg">JPG (smaller)</option></select></div></div>'
  +'<p class="hint" id="icSize"></p><div class="btns"><button class="btn" id="icGo" type="button">⬇ Download Cropped Image</button></div><div id="icMsg"></div>';
  var img=new Image(), natW=0, natH=0, sel={x:0,y:0,w:0,h:0}, loaded=false;
  function stage(){return $("icStage")}
  function scale(){var v=$("icView");return natW?v.clientWidth/natW:1}
  function clampSel(){
    sel.w=Math.max(10,Math.min(sel.w,natW)); sel.h=Math.max(10,Math.min(sel.h,natH));
    sel.x=Math.max(0,Math.min(sel.x,natW-sel.w)); sel.y=Math.max(0,Math.min(sel.y,natH-sel.h));
  }
  function layout(){
    if(!loaded)return; clampSel(); var s=scale(), box=$("icSel");
    box.style.left=(sel.x*s)+"px"; box.style.top=(sel.y*s)+"px"; box.style.width=(sel.w*s)+"px"; box.style.height=(sel.h*s)+"px";
    $("icX").value=Math.round(sel.x); $("icY").value=Math.round(sel.y); $("icW").value=Math.round(sel.w); $("icH").value=Math.round(sel.h);
    $("icSize").textContent="Crop size: "+Math.round(sel.w)+" × "+Math.round(sel.h)+" px from a "+natW+" × "+natH+" image. The download is exactly this size, at full resolution.";
  }
  function ratio(){return parseFloat($("icAspect").value)||0}
  $("icFile").addEventListener("change",function(){
    var f=this.files&&this.files[0]; if(!f)return;
    var url=URL.createObjectURL(f);
    img.onload=function(){
      natW=img.naturalWidth; natH=img.naturalHeight; loaded=true;
      $("icView").src=url; stage().style.display="block";
      sel={x:Math.round(natW*0.15),y:Math.round(natH*0.15),w:Math.round(natW*0.7),h:Math.round(natH*0.7)};
      var r=ratio(); if(r)sel.h=Math.round(sel.w/r);
      $("icInfo").innerHTML='<p class="hint">Loaded '+esc(f.name)+' — '+natW+' × '+natH+' px. Drag the box to move it, pull the round handle to resize, or type exact pixels below.</p>';
      $("icMsg").innerHTML=""; layout();
    };
    img.onerror=function(){$("icMsg").innerHTML=errBox("That file could not be read as an image. Try a JPG, PNG or WebP file.")};
    img.src=url;
  });
  ["icX","icY","icW","icH"].forEach(function(id){$(id).addEventListener("input",function(){
    if(!loaded)return; var v=num(this.value); if(v===null)return;
    if(id==="icX")sel.x=v; if(id==="icY")sel.y=v;
    if(id==="icW"){sel.w=v; var r=ratio(); if(r)sel.h=Math.round(v/r)}
    if(id==="icH"){sel.h=v; var r2=ratio(); if(r2)sel.w=Math.round(v*r2)}
    layout();
  })});
  $("icAspect").addEventListener("change",function(){if(!loaded)return; var r=ratio(); if(r){sel.h=Math.round(sel.w/r); layout()}});
  var drag=null;
  function ptr(ev){var rect=$("icView").getBoundingClientRect();var s=scale();return{x:(ev.clientX-rect.left)/s,y:(ev.clientY-rect.top)/s}}
  $("icSel").addEventListener("pointerdown",function(ev){
    if(!loaded)return; ev.preventDefault();
    var mode=(ev.target&&ev.target.id==="icHandle")?"size":"move";
    var p=ptr(ev); drag={mode:mode,sx:p.x,sy:p.y,sel0:{x:sel.x,y:sel.y,w:sel.w,h:sel.h}};
    this.setPointerCapture(ev.pointerId);
  });
  $("icSel").addEventListener("pointermove",function(ev){
    if(!drag)return; var p=ptr(ev), dx=p.x-drag.sx, dy=p.y-drag.sy, r=ratio();
    if(drag.mode==="move"){sel.x=drag.sel0.x+dx; sel.y=drag.sel0.y+dy}
    else{sel.w=Math.max(10,drag.sel0.w+dx); if(r)sel.h=Math.round(sel.w/r); else sel.h=Math.max(10,drag.sel0.h+dy)}
    layout();
  });
  function endDrag(){drag=null}
  $("icSel").addEventListener("pointerup",endDrag); $("icSel").addEventListener("pointercancel",endDrag);
  window.addEventListener("resize",function(){layout()});
  $("icGo").onclick=function(){
    if(!loaded){$("icMsg").innerHTML=errBox("Choose an image first.");return}
    clampSel();
    var c=document.createElement("canvas"); c.width=Math.round(sel.w); c.height=Math.round(sel.h);
    var ctx=c.getContext("2d"); var fmt=$("icFmt").value;
    if(fmt==="image/jpeg"){ctx.fillStyle="#FFFFFF";ctx.fillRect(0,0,c.width,c.height)}
    ctx.drawImage(img,sel.x,sel.y,sel.w,sel.h,0,0,c.width,c.height);
    c.toBlob(function(b){
      if(!b){$("icMsg").innerHTML=errBox("The cropped image could not be built — the image may be too large for this device.");return}
      var a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download="cropped-image."+(fmt==="image/png"?"png":"jpg");
      document.body.appendChild(a); a.click(); a.remove();
      $("icMsg").innerHTML='<p class="hint">Downloaded a '+c.width+' × '+c.height+' px '+(fmt==="image/png"?"PNG":"JPG")+'. Your original image was never uploaded.</p>';
    },fmt,0.92);
  };
};

RENDER["period-calculator"]=function(e){
  e.innerHTML='<div class="row"><div><label class="flabel" for="pcLast">First day of your last period</label><input type="date" id="pcLast"></div>'
  +'<div><label class="flabel" for="pcCycle">Usual cycle length (days)</label><input type="number" id="pcCycle" min="21" max="45" step="1" value="28"></div></div>'
  +'<div class="btns"><button class="btn" id="pcGo" type="button">Calculate Cycle Dates</button><button class="btn ghost" id="pcExample" type="button">Load an example</button></div>'
  +'<div id="pcMsg"></div><div id="pcOut"></div>';
  function fmtD(d){return d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})}
  function calc(){
    var v=$("pcLast").value, cyc=parseInt($("pcCycle").value,10);
    if(!v){$("pcMsg").innerHTML=errBox("Enter the first day of your last period.");$("pcOut").innerHTML="";return}
    if(!cyc||cyc<21||cyc>45){$("pcMsg").innerHTML=errBox("Enter a cycle length between 21 and 45 days.");$("pcOut").innerHTML="";return}
    var p=v.split("-"), last=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
    function add(d,n){return new Date(d.getTime()+n*86400000)}
    var next=add(last,cyc), after=add(last,cyc*2), ov=add(next,-14), fS=add(ov,-5), fE=add(ov,1);
    $("pcMsg").innerHTML="";
    $("pcOut").innerHTML='<div class="stats"><div class="stat"><b>'+fmtD(next)+'</b><span>Next period expected</span></div><div class="stat"><b>'+fmtD(ov)+'</b><span>Estimated ovulation</span></div><div class="stat"><b>'+fmtD(fS)+' – '+fmtD(fE)+'</b><span>Fertile window</span></div><div class="stat"><b>'+fmtD(after)+'</b><span>Period after that</span></div></div>'
    +'<p class="hint">Estimate only, based on a regular '+cyc+'-day cycle. This is not medical advice and must not be used as contraception — see the Limitations below.</p>';
  }
  $("pcGo").onclick=calc;
  $("pcExample").onclick=function(){$("pcLast").value="2026-11-01";$("pcCycle").value="28";calc()};
};

RENDER["final-grade-calculator"]=function(e){
  e.innerHTML='<div class="row3"><div><label class="flabel" for="fgCur">Current grade (%)</label><input type="number" id="fgCur" min="0" max="100" step="any" placeholder="e.g. 82"></div>'
  +'<div><label class="flabel" for="fgWant">Grade you want (%)</label><input type="number" id="fgWant" min="0" max="100" step="any" placeholder="e.g. 85"></div>'
  +'<div><label class="flabel" for="fgWeight">Final exam weight (%)</label><input type="number" id="fgWeight" min="1" max="99" step="any" placeholder="e.g. 25"></div></div>'
  +'<div class="btns"><button class="btn" id="fgGo" type="button">Calculate Required Score</button><button class="btn ghost" id="fgExample" type="button">Load an example</button></div>'
  +'<div id="fgMsg"></div><div id="fgOut"></div>';
  function calc(){
    var cur=num($("fgCur").value), want=num($("fgWant").value), w=num($("fgWeight").value);
    if(cur===null||want===null||w===null){$("fgMsg").innerHTML=errBox("Fill in all three fields: current grade, target grade and exam weight.");$("fgOut").innerHTML="";return}
    if(cur<0||cur>100||want<0||want>100||w<=0||w>=100){$("fgMsg").innerHTML=errBox("Grades must be between 0% and 100%, and the exam weight between 1% and 99%.");$("fgOut").innerHTML="";return}
    var wf=w/100, req=(want-cur*(1-wf))/wf, best=cur*(1-wf)+100*wf;
    $("fgMsg").innerHTML="";
    var verdict;
    if(req>100)verdict='Not reachable: even 100% on the final gives '+best.toFixed(1)+'%. Aim at that instead.';
    else if(req<=0)verdict='Already secured: even 0% on the final keeps you at or above '+want+'%.';
    else verdict='Reachable — aim for at least '+req.toFixed(1)+'% on the final.';
    $("fgOut").innerHTML='<div class="stats"><div class="stat"><b>'+(req<=0?"0":req.toFixed(1))+'%</b><span>Score needed on the final</span></div><div class="stat"><b>'+best.toFixed(1)+'%</b><span>Best possible overall (100% final)</span></div><div class="stat"><b>'+(cur*(1-wf)).toFixed(1)+'%</b><span>Points banked so far, of the overall grade</span></div></div><p class="hint">'+verdict+'</p>';
  }
  $("fgGo").onclick=calc;
  $("fgExample").onclick=function(){$("fgCur").value="82";$("fgWant").value="85";$("fgWeight").value="25";calc()};
};

RENDER["split-bill-calculator"]=function(e){
  e.innerHTML='<div class="row3"><div><label class="flabel" for="sbBill">Bill amount</label><input type="number" id="sbBill" min="0" step="any" placeholder="e.g. 120"></div>'
  +'<div><label class="flabel" for="sbTip">Tip (%)</label><input type="number" id="sbTip" min="0" step="any" value="15"></div>'
  +'<div><label class="flabel" for="sbPeople">Number of people</label><input type="number" id="sbPeople" min="1" step="1" value="4"></div></div>'
  +'<div class="btns"><button class="btn ghost" type="button" data-tip="10">Tip 10%</button><button class="btn ghost" type="button" data-tip="15">Tip 15%</button><button class="btn ghost" type="button" data-tip="20">Tip 20%</button><button class="btn ghost" type="button" data-tip="25">Tip 25%</button></div>'
  +'<div class="btns"><button class="btn" id="sbGo" type="button">Split the Bill</button><button class="btn ghost" id="sbExample" type="button">Load an example</button></div>'
  +'<div id="sbMsg"></div><div id="sbOut"></div>';
  function calc(){
    var bill=num($("sbBill").value), tip=num($("sbTip").value), ppl=parseInt($("sbPeople").value,10);
    if(bill===null||bill<0){$("sbMsg").innerHTML=errBox("Enter the bill amount (0 or more).");$("sbOut").innerHTML="";return}
    if(tip===null||tip<0){$("sbMsg").innerHTML=errBox("Enter a tip percentage of 0 or more — use 0 for no tip.");$("sbOut").innerHTML="";return}
    if(!ppl||ppl<1){$("sbMsg").innerHTML=errBox("Enter at least 1 person.");$("sbOut").innerHTML="";return}
    var tipAmt=bill*tip/100, total=bill+tipAmt, each=total/ppl, tipEach=tipAmt/ppl;
    $("sbMsg").innerHTML="";
    $("sbOut").innerHTML='<div class="stats"><div class="stat"><b>'+money(each)+'</b><span>Each person pays</span></div><div class="stat"><b>'+money(total)+'</b><span>Total (bill + tip)</span></div><div class="stat"><b>'+money(tipAmt)+'</b><span>Tip total</span></div><div class="stat"><b>'+money(tipEach)+'</b><span>Tip per person</span></div></div>'
    +'<p class="hint">Split evenly between '+ppl+(ppl===1?" person":" people")+'. Shares are rounded to the nearest cent.</p>';
  }
  e.querySelectorAll("[data-tip]").forEach(function(b){b.onclick=function(){$("sbTip").value=b.getAttribute("data-tip");calc()}});
  $("sbGo").onclick=calc;
  $("sbExample").onclick=function(){$("sbBill").value="120";$("sbTip").value="15";$("sbPeople").value="4";calc()};
};

RENDER["url-encoder-decoder"]=function(e){
  e.innerHTML='<label class="flabel" for="ueText">Your URL or text</label><textarea id="ueText" rows="4" placeholder="Paste a URL or text here…"></textarea>'
  +'<div class="row"><div><label class="flabel" for="ueDir">Direction</label><select id="ueDir"><option value="enc" selected>Encode → percent-encoded</option><option value="dec">Decode → readable text</option></select></div>'
  +'<div><label class="flabel" for="ueMode">Mode</label><select id="ueMode"><option value="comp" selected>Component — for a value inside a query string</option><option value="full">Full URL — keep : / ? &amp; = structure</option></select></div></div>'
  +'<div class="btns"><button class="btn" id="ueGo" type="button">Convert</button><button class="btn ghost" id="ueExample" type="button">Load an example</button></div>'
  +'<div id="ueMsg"></div><label class="flabel" for="ueOut">Result</label><textarea id="ueOut" readonly rows="4" placeholder="The converted text will appear here…"></textarea>';
  function conv(){
    var t=$("ueText").value;
    if(!t){$("ueMsg").innerHTML=errBox("Paste a URL or some text first — or press Load an example.");$("ueOut").value="";return}
    try{
      var out;
      if($("ueDir").value==="enc")out=$("ueMode").value==="comp"?encodeURIComponent(t):encodeURI(t);
      else out=$("ueMode").value==="comp"?decodeURIComponent(t):decodeURI(t);
      $("ueMsg").innerHTML=""; $("ueOut").value=out;
    }catch(err){
      $("ueOut").value=""; $("ueMsg").innerHTML=errBox("That text is not valid percent-encoding — a % is not followed by two hex digits, or the sequence is incomplete. Check the pasted text is whole and try again.");
    }
  }
  $("ueGo").onclick=conv;
  $("ueExample").onclick=function(){$("ueText").value="https://example.com/search?q=hello world&lang=en";$("ueDir").value="enc";$("ueMode").value="comp";conv()};
};

RENDER["unix-timestamp-converter"]=function(e){
  e.innerHTML='<label class="flabel" for="utTs">Unix timestamp (seconds or milliseconds)</label><input type="text" id="utTs" inputmode="numeric" placeholder="e.g. 1767225600">'
  +'<div class="btns"><button class="btn" id="utGo" type="button">Convert Timestamp</button><button class="btn ghost" id="utNow" type="button">Current Timestamp</button><button class="btn ghost" id="utExample" type="button">Load an example</button></div>'
  +'<div id="utMsg"></div><div id="utOut"></div>'
  +'<label class="flabel" for="utDate">Or convert a date and time (your local time)</label><input type="datetime-local" id="utDate" step="1">'
  +'<div class="btns"><button class="btn" id="utGo2" type="button">Convert Date to Timestamp</button></div><div id="utOut2"></div>';
  function fmtUTC(d){return d.toLocaleString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false,timeZone:"UTC"})+" UTC"}
  function fmtLoc(d){return d.toLocaleString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false})+" (your local time)"}
  function showTs(ms){
    var d=new Date(ms);
    if(isNaN(d.getTime())){$("utMsg").innerHTML=errBox("That timestamp is outside the range a browser can convert.");$("utOut").innerHTML="";return}
    $("utMsg").innerHTML="";
    $("utOut").innerHTML='<div class="stats"><div class="stat"><b>'+fmtUTC(d)+'</b><span>In UTC</span></div><div class="stat"><b>'+fmtLoc(d)+'</b><span>In your local time</span></div><div class="stat"><b>'+d.toISOString()+'</b><span>ISO 8601</span></div><div class="stat"><b>'+Math.floor(ms/1000)+'</b><span>Seconds</span></div><div class="stat"><b>'+ms+'</b><span>Milliseconds</span></div></div>';
  }
  function fromInput(){
    var raw=$("utTs").value.trim().replace(/,/g,"");
    if(!/^-?\d+$/.test(raw)){$("utMsg").innerHTML=errBox("Enter a whole-number timestamp — digits only, e.g. 1767225600.");$("utOut").innerHTML="";return}
    var n=Number(raw), digits=raw.replace("-","").length;
    var ms=digits>=12?n: n*1000;
    var kind=digits>=12?"milliseconds":"seconds";
    showTs(ms);
    if(!$("utMsg").innerHTML)$("utOut").innerHTML+='<p class="hint">Read as '+kind+' ('+digits+' digits).</p>';
  }
  $("utGo").onclick=fromInput;
  $("utExample").onclick=function(){$("utTs").value="1767225600";fromInput()};
  $("utNow").onclick=function(){var ms=Date.now();$("utTs").value=String(ms);showTs(ms);$("utOut").innerHTML+='<p class="hint">The current timestamp, in milliseconds. In seconds it is '+Math.floor(ms/1000)+'.</p>'};
  $("utGo2").onclick=function(){
    var v=$("utDate").value; if(!v){$("utOut2").innerHTML=errBox("Pick a date and time first.");return}
    var d=new Date(v);
    if(isNaN(d.getTime())){$("utOut2").innerHTML=errBox("That date could not be read.");return}
    $("utOut2").innerHTML='<div class="stats"><div class="stat"><b>'+Math.floor(d.getTime()/1000)+'</b><span>Unix timestamp (seconds)</span></div><div class="stat"><b>'+d.getTime()+'</b><span>Milliseconds</span></div><div class="stat"><b>'+fmtUTC(d)+'</b><span>That moment in UTC</span></div></div>';
  };
};

RENDER["timezone-converter"]=function(e){
  var FALLBACK=["UTC","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Mexico_City","America/Sao_Paulo","Europe/London","Europe/Paris","Europe/Berlin","Europe/Moscow","Africa/Cairo","Africa/Lagos","Asia/Dubai","Asia/Karachi","Asia/Kolkata","Asia/Dhaka","Asia/Bangkok","Asia/Singapore","Asia/Shanghai","Asia/Tokyo","Asia/Seoul","Australia/Sydney","Pacific/Auckland"];
  var zones=FALLBACK;
  try{if(Intl.supportedValuesOf){var sv=Intl.supportedValuesOf("timeZone");if(sv&&sv.length>50)zones=sv}}catch(err){}
  function opts(sel){return zones.map(function(z){return '<option value="'+z+'"'+(z===sel?" selected":"")+'>'+z.replace(/_/g," ")+"</option>"}).join("")}
  var local="UTC"; try{local=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(err){}
  if(zones.indexOf(local)<0)local="UTC";
  e.innerHTML='<label class="flabel" for="tzWhen">Date and time to convert</label><input type="datetime-local" id="tzWhen" step="60">'
  +'<div class="row"><div><label class="flabel" for="tzFrom">From timezone</label><select id="tzFrom">'+opts(local)+'</select></div>'
  +'<div><label class="flabel" for="tzTo">To timezone</label><select id="tzTo">'+opts("Asia/Karachi"===local?"UTC":"Asia/Karachi")+'</select></div></div>'
  +'<div class="btns"><button class="btn" id="tzGo" type="button">Convert Time</button><button class="btn ghost" id="tzExample" type="button">Load an example</button><button class="btn ghost" id="tzSwap" type="button">⇄ Swap zones</button></div>'
  +'<div id="tzMsg"></div><div id="tzOut"></div>';
  function partsIn(d,tz){
    var dtf=new Intl.DateTimeFormat("en-US",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
    var o={}; dtf.formatToParts(d).forEach(function(p){o[p.type]=p.value});
    return o;
  }
  function offsetMs(d,tz){
    var o=partsIn(d,tz);
    var asUTC=Date.UTC(+o.year,+o.month-1,+o.day,+(o.hour%24),+o.minute,+o.second);
    return asUTC-d.getTime();
  }
  function wallToUTC(y,mo,da,h,mi,tz){
    var guess=Date.UTC(y,mo,da,h,mi,0);
    var utc=guess-offsetMs(new Date(guess),tz);
    utc=guess-offsetMs(new Date(utc),tz);
    return new Date(utc);
  }
  function fmtIn(d,tz){
    return new Intl.DateTimeFormat("en-GB",{timeZone:tz,weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}).format(d);
  }
  function dayKey(d,tz){var o=partsIn(d,tz);return o.year+"-"+o.month+"-"+o.day}
  function conv(){
    var v=$("tzWhen").value;
    if(!v){$("tzMsg").innerHTML=errBox("Enter the date and time to convert.");$("tzOut").innerHTML="";return}
    var m=v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if(!m){$("tzMsg").innerHTML=errBox("That date and time could not be read.");$("tzOut").innerHTML="";return}
    var from=$("tzFrom").value,to=$("tzTo").value;
    var utc=wallToUTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],from);
    var diffH=(offsetMs(utc,to)-offsetMs(utc,from))/3600000;
    var diffTxt=(diffH>=0?"+":"−")+Math.abs(diffH).toFixed(Math.abs(diffH)%1?1:0).replace(/\.0$/,"")+" hours";
    var dk1=dayKey(utc,from),dk2=dayKey(utc,to);
    var shift=dk1===dk2?"the same calendar day":(dk2>dk1?"the next calendar day":"the previous calendar day");
    $("tzMsg").innerHTML="";
    $("tzOut").innerHTML='<div class="stats"><div class="stat"><b>'+fmtIn(utc,from)+'</b><span>In '+esc(from.replace(/_/g," "))+'</span></div><div class="stat"><b>'+fmtIn(utc,to)+'</b><span>In '+esc(to.replace(/_/g," "))+'</span></div><div class="stat"><b>'+diffTxt+'</b><span>Difference (to − from)</span></div></div>'
    +'<p class="hint">The converted time falls on '+shift+' in '+esc(to.replace(/_/g," "))+'. Daylight saving is applied for the date you chose.</p>';
  }
  $("tzGo").onclick=conv;
  $("tzSwap").onclick=function(){var a=$("tzFrom").value;$("tzFrom").value=$("tzTo").value;$("tzTo").value=a;if($("tzWhen").value)conv()};
  $("tzExample").onclick=function(){
    if(zones.indexOf("America/New_York")>=0)$("tzFrom").value="America/New_York";
    if(zones.indexOf("Asia/Karachi")>=0)$("tzTo").value="Asia/Karachi";
    $("tzWhen").value="2026-01-15T09:00"; conv();
  };
};

RENDER["fixed-deposit-calculator"]=function(e){
  e.innerHTML='<div class="row"><div><label class="flabel" for="fdP">Deposit amount (principal)</label><input type="number" id="fdP" min="0" step="any" placeholder="e.g. 100000"></div>'
  +'<div><label class="flabel" for="fdR">Annual interest rate (%)</label><input type="number" id="fdR" min="0" step="any" placeholder="e.g. 10"></div></div>'
  +'<div class="row"><div><label class="flabel" for="fdT">Tenure</label><input type="number" id="fdT" min="0" step="any" value="1"></div>'
  +'<div><label class="flabel" for="fdUnit">Tenure unit</label><select id="fdUnit"><option value="y" selected>Years</option><option value="m">Months</option></select></div>'
  +'<div><label class="flabel" for="fdFreq">Compounding</label><select id="fdFreq"><option value="4" selected>Quarterly (FD standard)</option><option value="12">Monthly</option><option value="2">Half-yearly</option><option value="1">Yearly</option></select></div></div>'
  +'<div class="btns"><button class="btn" id="fdGo" type="button">Calculate Maturity</button><button class="btn ghost" id="fdExample" type="button">Load an example</button></div>'
  +'<div id="fdMsg"></div><div id="fdOut"></div>';
  function calc(){
    var P=num($("fdP").value), r=num($("fdR").value), t=num($("fdT").value);
    if(P===null||P<=0){$("fdMsg").innerHTML=errBox("Enter the deposit amount (above zero).");$("fdOut").innerHTML="";return}
    if(r===null||r<0){$("fdMsg").innerHTML=errBox("Enter the annual interest rate (0 or more).");$("fdOut").innerHTML="";return}
    if(t===null||t<=0){$("fdMsg").innerHTML=errBox("Enter a tenure above zero.");$("fdOut").innerHTML="";return}
    var years=$("fdUnit").value==="m"?t/12:t, n=parseInt($("fdFreq").value,10);
    var A=P*Math.pow(1+(r/100)/n,n*years), interest=A-P, eff=(Math.pow(1+(r/100)/n,n)-1)*100;
    $("fdMsg").innerHTML="";
    $("fdOut").innerHTML='<div class="stats"><div class="stat"><b>'+money(A)+'</b><span>Maturity amount</span></div><div class="stat"><b>'+money(interest)+'</b><span>Interest earned</span></div><div class="stat"><b>'+eff.toFixed(2)+'%</b><span>Effective annual yield</span></div><div class="stat"><b>'+money(P)+'</b><span>You deposit</span></div></div>'
    +'<p class="hint">Before tax and fees, assuming the rate stays fixed and the deposit runs its full tenure — see the Limitations below.</p>';
  }
  $("fdGo").onclick=calc;
  $("fdExample").onclick=function(){$("fdP").value="100000";$("fdR").value="10";$("fdT").value="1";$("fdUnit").value="y";$("fdFreq").value="4";calc()};
};
