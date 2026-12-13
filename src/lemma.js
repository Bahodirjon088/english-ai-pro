// ENGLISH AI PRO — tokenizer and rule-based lemmatizer (offline, no dependencies)
(function (root) {
  // Words may contain internal apostrophes (don't, I'm, children's) and hyphens (well-known).
  var LET = 'A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF';
  var WORD_RE = new RegExp('(?<![0-9])[' + LET + ']+(?:[\'\u2019][' + LET + ']+)*(?:-[' + LET + ']+(?:[\'\u2019][' + LET + ']+)*)*', 'g');

  var IRREGULAR = {
    am:"be",is:"be",are:"be",was:"be",were:"be",been:"be",being:"be",
    has:"have",had:"have",having:"have",does:"do",did:"do",done:"do",
    went:"go",died:"die",lying:"lie",woke:"wake",woken:"wake",shrank:"shrink",shrunk:"shrink",fed:"feed",sang:"sing",swum:"swim",arose:"arise",arisen:"arise",gone:"go",goes:"go",came:"come",ate:"eat",eaten:"eat",drank:"drink",drunk:"drink",
    made:"make",took:"take",taken:"take",gave:"give",given:"give",got:"get",gotten:"get",
    saw:"see",seen:"see",said:"say",says:"say",told:"tell",thought:"think",bought:"buy",brought:"bring",
    taught:"teach",caught:"catch",fought:"fight",sought:"seek",knew:"know",known:"know",grew:"grow",grown:"grow",
    wrote:"write",written:"write",spoke:"speak",spoken:"speak",broke:"break",broken:"break",chose:"choose",chosen:"choose",
    began:"begin",begun:"begin",ran:"run",sat:"sit",stood:"stand",understood:"understand",felt:"feel",kept:"keep",
    left:"leave",meant:"mean",met:"meet",paid:"pay",read:"read",sent:"send",slept:"sleep",spent:"spend",
    found:"find",heard:"hear",held:"hold",led:"lead",lost:"lose",built:"build",sold:"sell",
    became:"become",forgot:"forget",forgotten:"forget",won:"win",wore:"wear",worn:"wear",flew:"fly",flown:"fly",
    drove:"drive",driven:"drive",rode:"ride",ridden:"ride",rose:"rise",risen:"rise",fell:"fall",fallen:"fall",
    swam:"swim",sang:"sing",sung:"sing",threw:"throw",thrown:"throw",hid:"hide",hidden:"hide",
    children:"child",men:"man",women:"woman",people:"person",feet:"foot",teeth:"tooth",mice:"mouse",
    lives:"life",wives:"wife",knives:"knife",leaves:"leaf",halves:"half",selves:"self",
    better:"good",best:"good",worse:"bad",worst:"bad",further:"far",farther:"far",
    i:"I","i'm":"I","i'd":"I","i've":"I","i'll":"I",
    "don't":"do","doesn't":"do","didn't":"do","can't":"can","won't":"will","isn't":"be","aren't":"be",
    "wasn't":"be","weren't":"be","haven't":"have","hasn't":"have","couldn't":"could","shouldn't":"should",
    "it's":"it","that's":"that","there's":"there","let's":"let","we're":"we","they're":"they","you're":"you",
    "he's":"he","she's":"she","what's":"what",
    data:"data",news:"news",series:"series",species:"species",analyses:"analysis",phenomena:"phenomenon",
    criteria:"criterion",hypotheses:"hypothesis",theses:"thesis",crises:"crisis",
    us:"we",him:"he",her:"she",them:"they",me:"I",
    its:"its",this:"this",his:"his",was_:"be",
    thus:"thus",always:"always",perhaps:"perhaps",whereas:"whereas",
    across:"across",less:"less",unless:"unless",yes:"yes",bus:"bus",gas:"gas",plus:"plus",
    process:"process",business:"business",progress:"progress",success:"success",access:"access",
    focus:"focus",bonus:"bonus",status:"status",campus:"campus",virus:"virus",
    hemisphere:"hemisphere",
    "Registan":"Registan"
  };

  function norm(w) {
    return w.replace(/’/g, "'").toLowerCase();
  }

  // Produces candidate base forms, most likely first.
  function candidates(word) {
    var w = norm(word);
    var out = [];
    function add(x) { if (x && out.indexOf(x) < 0) out.push(x); }
    add(w);
    if (IRREGULAR.hasOwnProperty(w)) add(IRREGULAR[w]);
    // possessive
    if (/'s$/.test(w)) { var b = w.slice(0, -2); add(b); if (IRREGULAR[b]) add(IRREGULAR[b]); }
    if (/s'$/.test(w)) add(w.slice(0, -2));
    if (/n't$/.test(w)) add(w.slice(0, -3));
    if (/'(ll|re|ve|d|m)$/.test(w)) add(w.replace(/'(ll|re|ve|d|m)$/, ""));
    var dbl = /([bcdfgklmnprstvz])\1$/;
    // plural / 3rd person
    if (/ies$/.test(w) && w.length > 4) add(w.slice(0, -3) + "y");
    if (/(ches|shes|sses|xes|zes|oes)$/.test(w)) add(w.slice(0, -2));
    if (/ses$/.test(w)) add(w.slice(0, -2));
    if (/men$/.test(w) && w.length > 4) add(w.slice(0, -3) + 'man');
    if (/ves$/.test(w)) { add(w.slice(0, -3) + "f"); add(w.slice(0, -3) + "fe"); }
    if (/s$/.test(w) && !/ss$/.test(w) && w.length > 3) add(w.slice(0, -1));
    // past tense
    if (/ied$/.test(w)) add(w.slice(0, -3) + "y");
    if (/ed$/.test(w) && w.length > 3) {
      var s = w.slice(0, -2);
      if (dbl.test(s)) add(s.slice(0, -1));
      add(s + "e"); add(s); add(w.slice(0, -1));
    }
    // -ing
    if (/ing$/.test(w) && w.length > 4) {
      var g = w.slice(0, -3);
      if (dbl.test(g)) add(g.slice(0, -1));
      add(g); add(g + "e");
      if (/y$/.test(g)) add(g.slice(0, -1) + "ie");
    }
    // comparative / superlative
    if (/ier$/.test(w)) add(w.slice(0, -3) + "y");
    if (/iest$/.test(w)) add(w.slice(0, -4) + "y");
    if (/er$/.test(w) && w.length > 4) { var c = w.slice(0, -2); if (dbl.test(c)) add(c.slice(0, -1)); add(c); add(c + "e"); }
    if (/est$/.test(w) && w.length > 5) { var e = w.slice(0, -3); if (dbl.test(e)) add(e.slice(0, -1)); add(e); add(e + "e"); }
    // adverbs
    if (/ily$/.test(w)) add(w.slice(0, -3) + "y");
    if (/ly$/.test(w) && w.length > 4) { add(w.slice(0, -2)); add(w.slice(0, -2) + "e"); if (/bly$/.test(w)) add(w.slice(0, -1) + "e"); }
    return out;
  }

  // dictHas(lemma) -> boolean. Returns best known lemma or the normalized word itself.
  function lemmatize(word, dictHas) {
    var c = candidates(word);
    if (dictHas) for (var i = 0; i < c.length; i++) if (dictHas(c[i])) return c[i];
    var w = norm(word);
    return IRREGULAR[w] || w;
  }

  function tokenize(text) {
    var out = [], m;
    WORD_RE.lastIndex = 0;
    while ((m = WORD_RE.exec(text))) out.push({ w: m[0], i: m.index });
    return out;
  }

  var api = { tokenize: tokenize, lemmatize: lemmatize, candidates: candidates, norm: norm, WORD_RE: WORD_RE };
  if (typeof module !== "undefined") module.exports = api; else root.EAPLemma = api;
})(this);
