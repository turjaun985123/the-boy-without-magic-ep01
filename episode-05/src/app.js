    "use strict";
    /* =====================================================================
       THE BOY WITHOUT MAGIC — Episode 05 — The Promise That Remains, in 3D
       4320 frames · 24 fps · 180.000 s · 1920x1080 · 34 beats (127f)
       Finale: key turned, archive witnessed open, morning bridge.
       The acting and subtitle tracks of the painted film, driving
       a real-time Three.js scene. Deterministic: same frame, same rain.
       ===================================================================== */
    var W = 1920, H = 1080, FPS = 24, FRAMES = 4320;
    /* Output frame rate for the WebM render (?fps=30). The timeline is
       authored at 24 fps, but scene state is a continuous function of
       frame position, so rendering at 30 fps evaluates 5400 genuinely
       distinct states at t = i/30 — not duplicated 24 fps frames. */
    var RENDER_FPS = (function () {
      var m = /[?&]fps=(24|30)\b/.exec(location.search || "");
      return m ? +m[1] : FPS;
    })();
    window.__bwmRenderFps = RENDER_FPS;
    /* SHORT mode (docs/episode-02/SHORT-9x16.md): 9:16, 60 s, 12
       segments x 150 frames at 30 fps, each segment evaluating one
       source beat's 120 authored frames at fractional positions
       (f = (beat-1)*120 + 1 + i*0.8) — a pure function, like the
       ?fps=30 path. Enabled by ?short=1 or a *short*.html filename
       (episode-02/short.html, delivered episode-03-short.html), so
       the offline Short player opens as the Short. Off = the film
       behaves exactly as before. */
    var SHORT = false; /* Episode 5 has no Short edition */
    var SHORT_BEATS = [1, 6, 8, 13, 16, 17, 20, 25, 28, 29, 32, 36];
    var SHORT_FRAMES = 1800, SHORT_FPS = 30;
    var _shortFrame = 1;
    if (SHORT) {
      W = 1080; H = 1920;
      window.__bwmRenderFps = SHORT_FPS;
      if (document.body) document.body.classList.add("short");
    }
    function shortSegOf(sf) { return clamp(Math.floor((sf - 1) / 150), 0, 11); }
    function shortSourceFrame(sf) {
      sf = clamp(sf, 1, SHORT_FRAMES);
      var seg = shortSegOf(sf), i = (sf - 1) - seg * 150;
      return (SHORT_BEATS[seg] - 1) * 120 + 1 + i * 0.8;
    }
    function shortBeatSeg(beat1) { return SHORT_BEATS.indexOf(beat1); }

    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function ss(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
    function easeInOut(t) { t = clamp(t, 0, 1); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    /* keyframe track: K(f, [[frame, value], ...]) with smooth interpolation */
    function K(f, keys) {
      if (f <= keys[0][0]) return keys[0][1];
      for (var i = 1; i < keys.length; i++) {
        if (f <= keys[i][0]) {
          var a = keys[i - 1], b = keys[i];
          return lerp(a[1], b[1], ss((f - a[0]) / (b[0] - a[0])));
        }
      }
      return keys[keys.length - 1][1];
    }
    /* linear track (rain, camera dolly — no ease pulsing between keys) */
    function KL(f, keys) {
      if (f <= keys[0][0]) return keys[0][1];
      for (var i = 1; i < keys.length; i++) {
        if (f <= keys[i][0]) {
          var a = keys[i - 1], b = keys[i];
          return lerp(a[1], b[1], (f - a[0]) / (b[0] - a[0]));
        }
      }
      return keys[keys.length - 1][1];
    }
    function rng(seed) {
      var s = seed >>> 0;
      return function () {
        s |= 0; s = s + 0x6D2B79F5 | 0;
        var t = Math.imul(s ^ s >>> 15, 1 | s);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    /* blink envelope: 1 = open, dips to 0.06 at each listed frame */
    function blink(f, at) {
      var o = 1;
      for (var i = 0; i < at.length; i++) {
        var d = Math.abs(f - at[i]);
        if (d < 3) o = Math.min(o, 0.06 + 0.94 * ss(d / 3));
      }
      return o;
    }


    /* ---------- Episode 05: 34 beats, 127 frames each ---------- */
    var BEAT_RANGES = [[1,127],[128,254],[255,381],[382,508],[509,635],[636,762],[763,889],[890,1016],[1017,1144],[1145,1271],[1272,1398],[1399,1525],[1526,1652],[1653,1779],[1780,1906],[1907,2033],[2034,2160],[2161,2287],[2288,2414],[2415,2541],[2542,2668],[2669,2795],[2796,2922],[2923,3049],[3050,3176],[3177,3304],[3305,3431],[3432,3558],[3559,3685],[3686,3812],[3813,3939],[3940,4066],[4067,4193],[4194,4320]];
    var BEATS = [
      ["The Choice Is Yours", "Key inserted and unturned; shutters descend; Kael's fingers tremble, then relax."],
      ["Choose Freely", "Kael asks everyone to witness freely, not because he commands them."],
      ["I Will Witness It", "Mira steps forward and accepts witness, including responsibility for her past."],
      ["The Token Beside the Lock", "Aurel places her crescent token beside the lock and renews her witness."],
      ["Little Keeper", "The moon-fox limps forward and sits beside Kael; bandage and limp remain."],
      ["They Will Think I Have Changed", "Everyone looks to Lucien; he studies the names and his dark gemstone."],
      ["Witnessing Is Not Forgiveness", "Aurel says witnessing means refusing to hide the truth; she does not excuse him."],
      ["Never Look Past Me", "Lucien admits he wanted the Gate because he feared being powerless and forgotten."],
      ["By Erasing Everyone Else", "Kael says Lucien cannot force people to see him by erasing others."],
      ["What I Tried to Destroy", "Lucien places his hand on the stone, not on the key, and chooses to witness."],
      ["No One Above Another", "Aurel asks all witnesses to stand equally around the lock; no hierarchy."],
      ["Three Stone Clicks", "Mira, Aurel and Lucien place hands on separate carved points; the fox rests its uninjured paw nearby."],
      ["The People Whose Names Are Here", "Kael asks whether the archive belongs to the people whose names it carries."],
      ["The Key Turns", "Kael turns the key slowly with ordinary physical effort; the lock turns mechanically."],
      ["Every Shutter Opens", "Every archive shutter opens, revealing countless names and memory alcoves; no throne or weapon."],
      ["Ordinary Memories", "Peaceful memories: a child learning, neighbours sharing food, a family repairing a roof, a healer returning home."],
      ["Time to Rest", "Aurel's strength fades; she sits, exhausted but peaceful; Kael helps her."],
      ["Stay a Person", "Aurel tells Kael he need not become a legend; he should stay a person."],
      ["No Orders", "Two royal guards arrive; Lucien chooses not to command them."],
      ["I Don't Know", "Lucien asks if Kael hates him; Kael will remember but not let hatred define him."],
      ["Start With the Names", "Mira plans to restore the archive records and the names removed by the royal court."],
      ["The Buried Road Exit", "Kael, Mira and the fox leave; Aurel rests among the names; Lucien stays to face the guards."],
      ["Morning Forest", "The trio emerges into morning forest; birds begin calling."],
      ["A Goodbye Owed", "Mira asks what Kael will do; he will return to the bridge to say goodbye to the past."],
      ["No Hurry", "The fox tests its injured paw; stronger, but still limping. Kael slows and waits."],
      ["Find Me", "At the forest fork Mira chooses the village road; she and Kael part respectfully."],
      ["Ready, Not Abandoned", "Mira walks away; Kael watches until she disappears, then turns toward the bridge."],
      ["Moon Bridge Again", "Kael reaches the same stone bridge from Episode 1; rain has stopped and the river shines."],
      ["Only a Memory", "A brief desaturated memory of Elara leaving crosses the composition, then dissolves."],
      ["Enough to Begin Again", "Kael removes his hand from the railing and turns toward town, with a small genuine smile."],
      ["The Long Road", "The fox nudges Kael's boot; Kael adjusts the loose bandage carefully. No magical healing."],
      ["Toward the Waking Town", "Kael and the fox walk toward the waking town; the fox keeps pace with a slight limp."],
      ["The Empty Bridge", "The empty bridge and flowing river, now simply part of the road."],
      ["The Promise That Remains", "Final title card: THE BOY WITHOUT MAGIC \u2014 a story about the power to choose. Fade to black."]
    ];
    function beatOf(f) {
      f = clamp(Math.round(f), 1, 4320);
      for (var i = 0; i < 34; i++) if (f <= BEAT_RANGES[i][1]) return i;
      return 33;
    }
    function beatProg(f) {
      var b = beatOf(f), r = BEAT_RANGES[b];
      return clamp((f - r[0]) / Math.max(1, r[1] - r[0]), 0, 1);
    }
    /* The 30 lines of the script, timed in seconds on the full
       180-second timeline. Speaker is kept only so the right mouth
       moves; subtitles themselves never carry a name. */
    var SUBS_RAW = [
      [0.35, 2.3, "aurel", "The choice is yours."],
      [5.6417, 9.0917, "kael", "I won't ask anyone to follow me. Choose freely."],
      [10.9333, 15.3333, "mira", "I will witness it. And I will tell the truth about what I did."],
      [16.225, 19.975, "aurel", "I witnessed the first promise. I will witness its return."],
      [21.5167, 23.4667, "kael", "You too, little keeper."],
      [26.8083, 30.5583, "lucien", "If I stand here, they will think I have changed."],
      [32.1, 34.05, "aurel", "Witnessing is not forgiveness."],
      [37.3917, 41.4417, "lucien", "I wanted a kingdom that could never look past me again."],
      [42.6833, 46.4333, "kael", "You cannot make people see you by erasing everyone else."],
      [48.0167, 51.1667, "lucien", "I will witness what I tried to destroy."],
      [53.3083, 56.4583, "aurel", "No one above another. No one beneath another."],
      [63.8917, 67.6417, "kael", "Does this belong to the people whose names are here?"],
      [67.9217, 68.7133, "aurel", "It always did."],
      [79.7667, 84.1167, "aurel", "A kingdom is not its crown. It is the lives it remembers."],
      [85.0583, 86.7083, "kael", "You should rest."],
      [86.9883, 89.88, "aurel", "I have waited a long time to do that."],
      [90.35, 93.5, "aurel", "Do not become a symbol. Stay a person."],
      [95.6417, 96.9917, "guard", "My lord?"],
      [97.2717, 99.2217, "lucien", "No orders. Not today."],
      [100.9333, 102.8833, "lucien", "Can you forgive me?"],
      [103.1633, 105.755, "kael", "I don't know. But I won't let this decide who I become."],
      [106.225, 109.075, "mira", "There is a lot to put right."],
      [109.355, 111.0467, "kael", "Start with the names."],
      [122.1, 124.05, "mira", "Where will you go?"],
      [124.33, 126.9217, "kael", "Back to the bridge. I owe myself a goodbye."],
      [127.3917, 128.7417, "kael", "No hurry."],
      [132.6833, 135.8333, "mira", "If you need the truth recorded, find me."],
      [136.1133, 137.4633, "kael", "I will."],
      [153.8917, 156.4417, "kael", "I was enough to begin again."],
      [159.1833, 162.6333, "kael", "Come on, little keeper. We have a long road."]
    ];
    var SUBS = SUBS_RAW.map(function (s) {
      return { from: Math.round(s[0] * FPS) + 1, to: Math.round(s[1] * FPS), who: s[2], text: s[3] };
    });
    /* Short subtitles: exact SUBS lines for the chosen beats, retimed
       to the 60 s timeline (cue offset inside its beat, shifted to the
       segment; B6's second line clamped to the segment end). Mouth
       envelopes below still follow the source cue. */
    var SHORT_SUBS = [];
    SHORT_BEATS.forEach(function (beat, seg) {
      var b0 = (beat - 1) * 5;
      SUBS_RAW.forEach(function (c) {
        var cs = c[0], ce = c[1];
        if (cs >= b0 && cs < b0 + 5)
          SHORT_SUBS.push({ start: seg * 5 + (cs - b0),
            end: Math.min(seg * 5 + 5, seg * 5 + (ce - b0)),
            who: c[2], text: c[3] });
      });
    });
    function shortSubtitleAt(sf) {
      var t = (sf - 1) / SHORT_FPS, sub = null;
      SHORT_SUBS.forEach(function (c) {
        if (t >= c.start && t < c.end)
          sub = { text: c.text, who: c.who,
                  from: Math.round(c.start * SHORT_FPS) + 1,
                  to: Math.round(c.end * SHORT_FPS) };
      });
      return sub;
    }
    window.__bwmShort = SHORT ? { beats: SHORT_BEATS, frames: SHORT_FRAMES,
      fps: SHORT_FPS, subs: SHORT_SUBS, sourceFrame: shortSourceFrame } : null;
    /* mouth envelope that follows a subtitle line: syllable pulses,
       a held breath where the line trails off, lips with mass */
    function mouthFor(f, who) {
      for (var i = 0; i < SUBS.length; i++) {
        var s = SUBS[i];
        if (s.who !== who || f < s.from || f > s.to) continue;
        var n = f - s.from, dur = s.to - s.from;
        var env = ss(n / 4) * ss((dur - n) / 6);
        var syl = Math.pow(Math.abs(Math.sin(n * 1.42 + Math.sin(n * .61) * 1.35)), .72);
        var pause = 1 - .82 * Math.exp(-Math.pow((n / dur - .34) / .07, 2));
        return clamp(env * pause * (.16 + .82 * syl), 0, .94);
      }
      return 0;
    }
    function blinkEvery(f, off, cycle) {
      var n = ((f + off) % cycle + cycle) % cycle;
      var d = Math.min(n, cycle - n);
      return d < 3 ? .06 + .94 * ss(d / 3) : 1;
    }

    /* ===== Wave 2: canonical character system (docs/CHARACTER-DESIGN.md) ===== */
    var CHAR = {
      kael:   { height: 1.88, heads: 6.6, amp: 1.00, rootScale: 1.0 },
      elara:  { height: 1.86, heads: 6.6, amp: 0.70, rootScale: 0.975 },
      lucien: { height: 2.01, heads: 6.9, amp: 0.35, rootScale: 1.045 },
      fox:    { height: 0.52, earTip: 0.71 },
      mira:   { height: 1.78, heads: 6.5, amp: 0.85, rootScale: 0.985 },
      aurel:  { height: 1.68, heads: 6.4, amp: 0.55, rootScale: 0.96 },
      watcher:{ height: 2.07, peak: 2.23 }
    };
    /* 13-expression presets: browLift, browKnit, lid, mouth, round, sad, jaw, headX, shoulder */
    var EXPR = {
      neutral:{browLift:0,browKnit:.1,lid:1,mouth:0,round:0,sad:0,jaw:0,headX:0,shoulder:0},
      happiness:{browLift:.35,browKnit:0,lid:.92,mouth:.18,round:0,sad:-.7,jaw:.08,headX:-.02,shoulder:-.01},
      sadness:{browLift:.55,browKnit:.45,lid:.82,mouth:.04,round:0,sad:1,jaw:0,headX:.09,shoulder:.05},
      anger:{browLift:-.3,browKnit:1,lid:.78,mouth:.12,round:0,sad:.25,jaw:.12,headX:.03,shoulder:-.02},
      fear:{browLift:1,browKnit:.7,lid:1.14,mouth:.42,round:.55,sad:.5,jaw:.3,headX:-.04,shoulder:.06},
      surprise:{browLift:1,browKnit:.1,lid:1.16,mouth:.55,round:.8,sad:0,jaw:.42,headX:-.05,shoulder:.03},
      confusion:{browLift:.45,browKnit:.65,lid:.94,mouth:.08,round:.25,sad:.35,jaw:.05,headX:.04,shoulder:.02},
      disappointment:{browLift:.3,browKnit:.5,lid:.8,mouth:.03,round:0,sad:.85,jaw:0,headX:.11,shoulder:.06},
      determination:{browLift:-.12,browKnit:.72,lid:.96,mouth:.02,round:0,sad:.1,jaw:.04,headX:-.01,shoulder:-.015},
      breakdown:{browLift:.9,browKnit:.95,lid:.68,mouth:.5,round:.3,sad:1,jaw:.36,headX:.16,shoulder:.09},
      subtleSmile:{browLift:.18,browKnit:0,lid:.95,mouth:.1,round:0,sad:-.45,jaw:.03,headX:.01,shoulder:0},
      crying:{browLift:.85,browKnit:.9,lid:.6,mouth:.46,round:.2,sad:1,jaw:.3,headX:.14,shoulder:.08},
      concentration:{browLift:-.05,browKnit:.6,lid:.9,mouth:.01,round:0,sad:.05,jaw:.02,headX:.05,shoulder:.01}
    };
    function exprAt(name, amp) {
      var e = EXPR[name] || EXPR.neutral, o = {}, k;
      for (k in e) o[k] = e[k] * (amp == null ? 1 : amp);
      o.lid = 1 + (e.lid - 1) * (amp == null ? 1 : amp);
      return o;
    }
    function blendExpr(a, b, t) {
      var o = {}, k; t = clamp(t, 0, 1);
      for (k in a) o[k] = lerp(a[k], b[k] == null ? a[k] : b[k], t);
      return o;
    }
    /* viseme from mouth envelope + roundness: closed/open/wide/rounded/teeth */
    function visemeOf(mouth, round) {
      if (mouth < .06) return "closed";
      if (round > .45) return "rounded";
      if (mouth > .62) return "open";
      if (mouth > .3) return "wide";
      return "teeth";
    }
    /* deterministic saccades: small gaze steps, frame-keyed, no randomness */
    function saccade(f, seed) {
      var slot = Math.floor(f / 17), ph = (f % 17) / 17;
      var r = rng(seed + slot * 131)(), r2 = rng(seed + slot * 131 + 7)();
      var jump = ss(clamp(ph / .18, 0, 1));
      var prev = rng(seed + (slot - 1) * 131)(), prev2 = rng(seed + (slot - 1) * 131 + 7)();
      return { x: (lerp(prev, r, jump) - .5) * 1.6, y: (lerp(prev2, r2, jump) - .5) * .9 };
    }
    /* two-bone IK: returns elbow bend + shoulder pitch to reach (fwd,down) */
    function ik2(fwd, down, l1, l2, bendSign) {
      var d = clamp(Math.hypot(fwd, down), .05, (l1 + l2) * .999);
      var cosE = clamp((l1*l1 + l2*l2 - d*d) / (2*l1*l2), -1, 1);
      var elbow = Math.PI - Math.acos(cosE);
      var cosS = clamp((l1*l1 + d*d - l2*l2) / (2*l1*d), -1, 1);
      var shoulder = Math.atan2(fwd, down) - (bendSign || 1) * Math.acos(cosS);
      return { shoulder: shoulder, elbow: (bendSign || 1) * elbow, reach: d / (l1 + l2) };
    }
    /* secondary motion: deterministic lag/settle spring sampled by frame */
    function lagged(f, fn, lagFrames, settle) {
      var a = fn(Math.max(1, f - lagFrames)), b = fn(f);
      return lerp(a, b, settle == null ? .55 : settle);
    }

    /* Mouth envelopes, frame by frame, so lips move with the subtitle
       lines. Elara's line starts at F145 (1.0 s into Shot 002), Kael's at F195 (3.1 s). */
    var ELARA_MOUTH = [.23,.62,.85,1,1,.45,.36,.72,.43,.52,.47,.32,.45,.51,.34,.05,.04,.07,
                       .23,.24,.22,.16,.08,.01,0,0,0,.61,1,.89,.26,.27,.36,.3,.05,.18,.3,.31,.14,.11,.1,.07,.01,0];
    var KAEL2_MOUTH = [.17,.31,.69,.7,.61,.6,.53,.33,.61,.63,.3,.2,1,1,.91,.85,.66,.45,
                       .08,0,0,0,0,0,0,.07,.15,.25,.3,.37,.33,.67,.32,.26,.62,.82,.37,.06,.04,.03,.01,0];
    function mouthAt(f, from, arr) {
      var i = f - from;
      if (i < 0 || i >= arr.length) return 0;
      var v = arr[i] * .68 + (arr[i - 1] || 0) * .32; /* lips have mass */
      return clamp(v * 1.35, 0, .96);
    }

    /* ---------------- KAEL ----------------
       messy black hair · blue-grey eyes · dark brown tunic · charcoal
       trousers · leather boots · old brown shoulder cloak · no aura   */
    function kaelState(f) {
      return {
        f: f,
        lean: K(f, [[1, .012], [24, .02], [48, .045], [64, .075], [96, .07], [110, .045], [120, .035], [150, .04], [180, .055], [198, .095], [216, .1], [240, .068]]),
        head: K(f, [[1, .075], [11, .035], [24, .01], [40, -.02], [72, -.012], [96, .03], [110, .1], [120, .14], [138, .09], [158, .015], [166, .05], [175, .02], [196, -.012], [218, .05], [240, .135]]),
        browLift: K(f, [[1, 0], [25, 0], [34, 1], [48, .85], [64, .7], [96, .55], [110, .25], [120, .2], [148, .45], [166, .85], [196, 1], [218, .9], [240, .38]]),
        browKnit: K(f, [[1, .15], [30, .3], [53, 1], [72, .9], [96, .6], [110, .18], [120, .12], [155, .35], [180, .7], [202, .98], [222, .7], [240, .28]]),
        eyeWide: K(f, [[1, .92], [30, .95], [36, 1.12], [64, 1.08], [96, 1], [112, .82], [120, .78], [150, .88], [166, 1.12], [176, 1], [200, 1.08], [224, .95], [240, .8]]),
        pupilX: K(f, [[1, 1], [20, 1.5], [28, 5], [72, 5.5], [96, 6], [104, 6.5], [114, 3], [120, 2], [140, 4.5], [160, 6], [216, 6.5], [240, 6]]),
        gazeY: K(f, [[1, 1], [28, -1], [96, -1], [112, 2], [120, 3.5], [146, 1], [166, -1], [216, -1], [240, 1.6]]),
        /* mouth timed to the subtitle lines, phoneme by phoneme */
        mouth: Math.max(K(f, [[1, 0], [29, 0], [31, .22], [33, .78], [35, .38], [37, .92], [39, .5],
                     [41, .14], [43, 0], [48, .06], [50, .55], [52, .3], [54, .04], [56, .85],
                     [59, .36], [61, .62], [64, .2], [66, .52], [69, .28], [71, .9], [74, .55],
                     [77, .14], [80, 0], [240, 0]]), mouthAt(f, 195, KAEL2_MOUTH)),
        round: K(f, [[1, 0], [48, 0], [50, .9], [53, .3], [56, .15], [64, .1], [66, .85], [70, .1], [193, 0], [198, .65], [204, .1], [218, 0], [223, .75], [230, .15], [240, 0]]),
        breath: Math.sin(f / FPS * Math.PI * 2 / 3.6) * .5 +
                K(f, [[1, 0], [31, 0], [36, 1], [44, .2], [48, .9], [58, .2], [96, .1], [110, -.6], [120, -.8], [155, -.35], [184, .1], [191, .85], [212, .1], [240, -.95]]),
        shoulder: K(f, [[1, 0], [31, 0], [36, -5], [48, -4], [72, -3], [103, -2], [108, 5], [114, 11], [120, 13], [158, 10], [166, 3], [175, 11], [192, 5], [216, 8], [240, 17]]),
        ex: K(f, [[1, 0], [43, 0], [48, 16], [58, 78], [66, 86], [103, 86], [108, 76], [114, 60], [120, 57], [182, 57], [198, 74], [210, 86], [218, 87], [240, 71]]),
        ey: K(f, [[1, -348], [43, -348], [48, -362], [58, -398], [66, -402], [103, -402], [108, -394], [114, -372], [120, -367], [182, -367], [210, -402], [218, -403], [240, -380]]),
        wx: K(f, [[1, 16], [43, 16], [48, 42], [58, 148], [66, 160], [103, 160], [108, 152], [114, 124], [120, 119], [182, 119], [200, 146], [212, 164], [220, 165], [240, 142]]) + Math.sin(f * 2.3) * K(f, [[1, 0], [120, 0], [129, 1.7], [165, 1.2], [190, 2.3], [218, 2.7], [240, 1.3]]),
        wy: K(f, [[1, -276], [43, -276], [48, -316], [58, -394], [66, -400], [103, -400], [108, -392], [114, -340], [120, -331], [182, -331], [212, -404], [220, -405], [240, -360]]) + Math.sin(f * 3.1 + 1) * K(f, [[1, 0], [120, 0], [129, 1.7], [165, 1.2], [190, 2.3], [218, 2.7], [240, 1.3]]) * .85,
        handAng: K(f, [[1, 1.32], [43, 1.3], [50, .55], [60, -.14], [103, -.12], [108, .12], [114, .78], [120, .92], [182, .9], [212, -.1], [220, -.06], [240, .58]]),
        curl: K(f, [[1, .78], [14, .76], [22, .5], [45, .36], [58, .1], [72, .06], [103, .06],
                    [105, .2], [108, .34], [114, .52], [120, .58], [138, .8], [160, .84],
                    [184, .72], [202, .3], [214, .1], [226, .24], [240, .5]])
              + Math.sin(f * 2.7 + .6) * K(f, [[1, 0], [185, 0], [205, .045], [240, .02]]),
        spread: K(f, [[1, .1], [22, .3], [46, .55], [60, 1], [103, 1], [110, .5], [120, .3], [155, .14], [202, .72], [216, 1], [240, .42]]),
        cheekDrop: K(f, [[1, 0], [28, 0], [30, .08], [44, 1], [52, 1.2], [120, 1.2]]),
        tear: K(f, [[1, 0], [109, 0], [111, .1], [120, 1], [240, 1]]),
        handWater: K(f, [[1, 0], [58, 0], [60, .1], [74, 1], [82, 1.15], [120, 1.15]]),
        palmLight: 0, /* G-01: Kael has NO magic — palm glow removed, never renders */
        /* the one unsteady half-step, F184-198 — then he never moves again */
        x: K(f, [[1, 0], [183, 0], [190, 10], [198, 37], [240, 37]]),
        stepLift: K(f, [[1, 0], [183, 0], [188, .75], [192, 1], [197, .12], [199, 0], [240, 0]]),
        stepSettle: K(f, [[1, 0], [197, 0], [200, 4], [206, 0], [240, 0]])
      };
    }

    /* ---------------- ELARA ----------------
       long silver hair · violet eyes · white-blue dress · silver waist
       ornament · blue gemstone necklace                              */
    function elaraState(f) {
      return {
        f: f,
        x: K(f, [[1, 0], [89, 0], [96, 30], [108, 68], [114, 77], [120, 77], [213, 77], [222, 98], [230, 120], [237, 134], [240, 135]]),
        bob: K(f, [[1, 0], [89, 0], [93, -7], [96, 3], [102, -7], [108, 3], [113, 0], [120, 0], [213, 0], [219, -7], [225, 3], [231, -7], [237, 2], [240, 0]]),
        turnBody: K(f, [[1, 0], [75, 0], [83, .34], [90, .78], [96, 1], [120, 1], [140, .9], [195, .9], [214, 1], [240, 1]]),
        turnHead: K(f, [[1, 0], [72, 0], [79, .42], [86, .9], [90, 1], [120, 1], [127, 1], [136, .55], [145, .15], [206, .15], [214, .32], [224, .78], [232, 1], [240, 1]]),
        headTilt: K(f, [[1, .02], [64, .02], [68, -.03], [72, -.02], [78, -.1], [96, -.07], [120, -.05], [146, -.015], [172, -.045], [186, -.15], [196, -.08], [210, -.03], [240, -.07]]),
        pupilX: K(f, [[1, -2.5], [63, -2.5], [66, 5], [72, 5], [76, 1], [86, 5], [120, 5.5], [146, 5.5], [198, 5], [212, 2.5], [240, 5]]),
        gazeY: K(f, [[1, 2.6], [63, 2.6], [66, -.5], [72, -.5], [80, -1.5], [120, -1], [148, .4], [180, -1.6], [210, .6], [240, 1.2]]),
        brow: K(f, [[1, 0], [64, 0], [68, .35], [74, .1], [84, -.3], [120, -.3], [176, -.38], [211, -.3], [216, .75], [220, -.45], [240, -.18]]),
        handRelax: K(f, [[1, .55], [68, .55], [72, .18], [120, .22], [220, .22], [240, .07]]),
        rfX: K(f, [[1, 24], [89, 24], [96, 72], [108, 34], [120, 26], [213, 26], [225, 76], [240, 42]]),
        rfLift: K(f, [[1, 0], [89, 0], [91, .7], [93, 1], [95, .12], [96, 0], [213, 0], [219, 1], [224, .12], [226, 0], [240, 0]]),
        lfX: K(f, [[1, -20], [89, -20], [97, -52], [108, 60], [120, 52], [213, 52], [225, 8], [237, 68], [240, 66]]),
        lfLift: K(f, [[1, 0], [97, 0], [100, .8], [104, 1], [107, .15], [108, 0], [225, 0], [231, 1], [236, .12], [238, 0], [240, 0]]),
        hemSwing: K(f, [[1, 0], [78, 0], [88, 26], [96, -14], [104, 10], [112, -4], [120, 0], [213, 0], [221, -22], [229, 15], [237, -7], [240, -3]]),
        hairTrail: K(f, [[1, 0], [76, 0], [84, 34], [94, 18], [104, 8], [120, 4], [133, 8], [147, 32], [162, 13], [202, 8], [218, 36], [232, 17], [240, 9]]),
        violet: K(f, [[1, .12], [70, .2], [86, .75], [100, 1], [120, .9], [178, 1.1], [240, 1.3]]),
        armSwing: K(f, [[1, 0], [88, 0], [96, -13], [108, 11], [116, -3], [120, 0], [213, 0], [222, -11], [232, 5], [240, 0]]),
        mouth: mouthAt(f, 145, ELARA_MOUTH),
        round: K(f, [[1, 0], [144, 0], [148, .55], [155, .1], [170, 0], [174, .7], [180, .2], [184, .6], [190, 0], [240, 0]]),
        /* one frame of pain at F216, then the face closes like a door */
        pain: K(f, [[1, 0], [212, 0], [216, 1], [220, 0], [240, 0]]),
        gem: K(f, [[1, 0], [174, 0], [184, 1], [194, .25], [232, .4], [240, .7]]),
        /* her hand rises toward his — and stops short */
        armRaise: K(f, [[1, 0], [224, 0], [233, .55], [239, 1], [240, 1]])
      };
    }
    /* -1 facing Kael, through a back view, to +1 facing Lucien */

    /* ---------------- LUCIEN ----------------
       long white hair · golden eyes · black royal mage coat · purple
       gemstone chest ornament · subtle violet aura                  */
    function lucienState(f) {
      return {
        f: f,
        aura: K(f, [[1, .06], [12, .08], [16, .3], [48, .38], [70, .62], [87, .8],
                    [99, .84], [101, 1.18], [106, .9], [120, .95], [185, .95],
                    [220, 1.08], [236, 1.32], [240, 1.28]]),
        eyes: K(f, [[1, .25], [70, .35], [84, .45], [88, 1], [240, 1]]),
        headTilt: K(f, [[1, .05], [64, .05], [84, .01], [96, -.02], [120, .02], [190, .015], [224, -.01], [240, .06]]),
        pupilX: K(f, [[1, 4], [72, 4], [92, 2], [108, 5], [120, 5.5], [190, 5.5], [226, 3], [240, 2]]),
        handRaise: K(f, [[1, 0], [92, 0], [104, .55], [114, 1], [120, 1], [152, .6], [206, .56], [223, .96], [233, 1.14], [240, 1.14]])
      };
    }

    function KC(f, keys) {
      if (f <= keys[0][0]) return keys[0][1];
      if (f >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];
      var i = 1;
      while (f > keys[i][0]) i++;
      var p1 = keys[i - 1], p2 = keys[i];
      var p0 = keys[Math.max(0, i - 2)], p3 = keys[Math.min(keys.length - 1, i + 1)];
      var t = (f - p1[0]) / (p2[0] - p1[0]);
      var m1 = (p2[1] - p0[1]) / Math.max(1, p2[0] - p0[0]) * (p2[0] - p1[0]);
      var m2 = (p3[1] - p1[1]) / Math.max(1, p3[0] - p1[0]) * (p2[0] - p1[0]);
      var t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 +
             (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
    }

    /* =====================================================================
       THE 3D FILM — the same 240 frames, the same acting tracks, rebuilt
       as a real Three.js scene: Moon Bridge, castle, storm, three rigged
       characters. Every pose is a pure function of the frame number, so
       scrubbing to a frame always lands on that exact frame.
       ===================================================================== */
    var DEG = Math.PI / 180, PX = 0.0031; /* one 2D production pixel, in metres */
    var stageEl = document.querySelector(".stage");
    var canvas = document.getElementById("film");
    var overlay = document.getElementById("grade");
    if (SHORT) { overlay.width = W; overlay.height = H;
                 canvas.width = W; canvas.height = H; }
    var octx = overlay.getContext("2d");
    var renderer = null, scene = null, camera = null;
    var renderFrame = function () {}, exportPNG = null, filmComposite = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    } catch (e) {
      var fail = document.createElement("div");
      fail.className = "gl-fail";
      fail.textContent = "This film is rendered in real-time 3D and needs WebGL, which this browser could not start.";
      stageEl.appendChild(fail);
    }
    if (renderer) {
    var SOFT = false;
    try {
      var glc = renderer.getContext();
      var dbg = glc.getExtension("WEBGL_debug_renderer_info");
      var rname = dbg ? String(glc.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
      SOFT = /swiftshader|software|llvmpipe|basic render/i.test(rname);
    } catch (e3) {}
    /* Wave 6: quality presets + stats hook for CI QA.
       Preview fast, Standard balanced, Cinematic/Final highest.
       Deterministic frame state is identical across presets. */
    var QUALITY = {
      preview:   { pixelCap: 960,  shadows: false, rain: .45 },
      standard:  { pixelCap: 1600, shadows: true,  rain: 1 },
      cinematic: { pixelCap: 1920, shadows: true,  rain: 1 },
      final:     { pixelCap: 1920, shadows: true,  rain: 1 }
    };
    var qualityName = SOFT ? "preview" : "standard";
    window.__bwmQuality = function (name) {
      if (QUALITY[name]) qualityName = name;
      return qualityName;
    };
    window.__bwmStats = function () {
      var info = renderer.info;
      return { quality: qualityName, soft: SOFT,
        drawCalls: info.render.calls, triangles: info.render.triangles,
        geometries: info.memory.geometries, textures: info.memory.textures,
        programs: info.programs ? info.programs.length : -1 };
    };
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.42;
    renderer.shadowMap.enabled = !SOFT;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1226);
    /* Wave 4: procedural PMREM environments (night/warm/chamber) so
       envMapIntensity/metalness actually reflect something (A-11).
       Guarded: if PMREM is unavailable in the bundle, film still runs. */
    var ENV_MAPS = {};
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      [["night", "#16264d", "#0a1226", "#5fb4ff"], ["warm", "#ffe3b0", "#e9c294", "#fff2d8"],
       ["chamber", "#1a2c4d", "#04060e", "#8fd0ff"]].forEach(function (cfg) {
        var ec = document.createElement("canvas"); ec.width = 256; ec.height = 128;
        var ex = ec.getContext("2d");
        var eg = ex.createLinearGradient(0, 0, 0, 128);
        eg.addColorStop(0, cfg[1]); eg.addColorStop(.55, cfg[2]); eg.addColorStop(1, "#05070f");
        ex.fillStyle = eg; ex.fillRect(0, 0, 256, 128);
        ex.fillStyle = cfg[3]; ex.beginPath(); ex.arc(190, 34, 13, 0, 7); ex.fill();
        ex.globalAlpha = .5; ex.beginPath(); ex.arc(60, 52, 7, 0, 7); ex.fill(); ex.globalAlpha = 1;
        var et = new THREE.CanvasTexture(ec);
        et.mapping = THREE.EquirectangularReflectionMapping;
        et.colorSpace = THREE.SRGBColorSpace;
        ENV_MAPS[cfg[0]] = pmrem.fromEquirectangular(et).texture;
        et.dispose();
      });
      scene.environment = ENV_MAPS.night;
    } catch (eEnv) { ENV_MAPS = {}; }
    scene.fog = new THREE.FogExp2(0x141f3a, 0.0115);
    camera = new THREE.PerspectiveCamera(40, SHORT ? 9 / 16 : 16 / 9, 0.1, 420);

    /* ---------- canvas-painted textures ---------- */
    function ctex(w, h, draw, repX, repY) {
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      draw(c.getContext("2d"), w, h);
      var t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (repX) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY || repX); }
      return t;
    }
    function speckle(x, r, w, h, n, cols, aMax, sMax) {
      for (var i = 0; i < n; i++) {
        x.globalAlpha = .08 + r() * aMax;
        x.fillStyle = cols[(r() * cols.length) | 0];
        var s = 1 + r() * (sMax || 3);
        x.fillRect(r() * w, r() * h, s, s * (.5 + r()));
      }
      x.globalAlpha = 1;
    }
    var glowTex = ctex(128, 128, function (x) {
      var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.28, "rgba(255,255,255,.55)");
      g.addColorStop(.65, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    });
    function glowSprite(color, sx, sy, opacity) {
      var m = new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true,
        opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      var s = new THREE.Sprite(m); s.scale.set(sx, sy, 1); return s;
    }
    var slabTex = ctex(256, 256, function (x, w, h) {
      var r = rng(419);
      var g = x.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#33415f"); g.addColorStop(.55, "#28344f"); g.addColorStop(1, "#1f2942");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 26; i++) { /* drowned tonal patches */
        var px = r() * w, py = r() * h, pr = 22 + r() * 70;
        var pg = x.createRadialGradient(px, py, 0, px, py, pr);
        pg.addColorStop(0, r() > .5 ? "rgba(70,92,134,.20)" : "rgba(10,16,32,.26)");
        pg.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = pg; x.beginPath(); x.ellipse(px, py, pr, pr * .7, r() * 3, 0, 7); x.fill();
      }
      speckle(x, r, w, h, 1500, ["#4a5d84", "#16203a", "#5d729c", "#0e1628"], .5, 2.6);
      x.strokeStyle = "rgba(8,12,24,.75)"; x.lineWidth = 1.6;
      for (var c = 0; c < 4; c++) { /* cracks */
        var cx = 30 + r() * 190, cy = 20 + r() * 60;
        x.beginPath(); x.moveTo(cx, cy);
        for (var s = 0; s < 6; s++) { cx += (r() - .42) * 52; cy += 22 + r() * 30; x.lineTo(cx, cy); }
        x.stroke();
        x.strokeStyle = "rgba(140,168,214,.20)"; x.lineWidth = 1;
        x.stroke(); x.strokeStyle = "rgba(8,12,24,.75)"; x.lineWidth = 1.6;
      }
      for (var q = 0; q < 90; q++) { /* standing-water glitter */
        x.globalAlpha = .1 + r() * .45; x.fillStyle = "#a9c4e8";
        x.fillRect(r() * w, r() * h, 2 + r() * 9, 1.3);
      }
      x.globalAlpha = 1;
      x.strokeStyle = "rgba(150,180,230,.34)"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(2, h - 2); x.lineTo(2, 2); x.lineTo(w - 2, 2); x.stroke();
      x.strokeStyle = "rgba(4,7,16,.85)"; x.lineWidth = 5;
      x.beginPath(); x.moveTo(w - 2, 2); x.lineTo(w - 2, h - 2); x.lineTo(2, h - 2); x.stroke();
    });
    function stoneWallTex(seed, base, hi, lo, rows) {
      return ctex(256, 256, function (x, w, h) {
        var r = rng(seed);
        x.fillStyle = lo; x.fillRect(0, 0, w, h);
        var rh = h / rows;
        for (var j = 0; j < rows; j++) {
          var off = (j % 2) * 42;
          for (var bx = -1; bx < 4; bx++) {
            var bw = 78 + r() * 16, px = bx * 86 + off, py = j * rh;
            var g = x.createLinearGradient(px, py, px + bw, py + rh);
            g.addColorStop(0, hi); g.addColorStop(.5, base); g.addColorStop(1, lo);
            x.fillStyle = g; x.fillRect(px + 2, py + 2, bw - 4, rh - 4);
            x.fillStyle = "rgba(190,212,248,.16)"; x.fillRect(px + 2, py + 2, bw - 4, 2.4);
            x.fillStyle = "rgba(5,8,18,.5)"; x.fillRect(px + 2, py + rh - 5, bw - 4, 3);
          }
        }
        speckle(x, r, w, h, 1700, ["#54688f", "#101a30", "#3c4e74"], .45, 2.4);
        for (var i = 0; i < 22; i++) { /* rain streaks running down the stone */
          var sx = r() * w, sy = r() * h * .5, len = 40 + r() * 130;
          var sg = x.createLinearGradient(0, sy, 0, sy + len);
          sg.addColorStop(0, "rgba(8,13,28,.5)"); sg.addColorStop(1, "rgba(8,13,28,0)");
          x.fillStyle = sg; x.fillRect(sx, sy, 2 + r() * 5, len);
        }
      }, 1, 1);
    }
    var castleTex = stoneWallTex(207, "#2a3757", "#3d4f78", "#182238", 9);
    var bridgeTex = stoneWallTex(311, "#303e5e", "#46587e", "#1a243c", 6);
    var roofTex = ctex(256, 256, function (x, w, h) {
      var r = rng(77);
      x.fillStyle = "#141d36"; x.fillRect(0, 0, w, h);
      for (var j = 0; j < 12; j++) {
        for (var i = 0; i < 10; i++) {
          var px = i * 27 + (j % 2) * 13 - 8, py = j * 22;
          var g = x.createLinearGradient(px, py, px, py + 26);
          g.addColorStop(0, "#2c3c66"); g.addColorStop(.75, "#1b2748"); g.addColorStop(1, "#0d1529");
          x.fillStyle = g;
          x.beginPath(); x.moveTo(px, py); x.lineTo(px + 26, py); x.lineTo(px + 26, py + 18);
          x.quadraticCurveTo(px + 13, py + 30, px, py + 18); x.closePath(); x.fill();
          x.fillStyle = "rgba(170,200,250,.20)"; x.fillRect(px + 3, py + 2, 20, 2);
        }
      }
      speckle(x, r, w, h, 500, ["#42568a", "#0a1122"], .4, 2);
    }, 3, 2);
    var skyTex = ctex(1024, 512, function (x, w, h) {
      var r = rng(101);
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#03050c"); g.addColorStop(.3, "#0a1329"); g.addColorStop(.44, "#16264a");
      g.addColorStop(.505, "#2a4068"); g.addColorStop(.545, "#1a2a4c"); g.addColorStop(1, "#05080f");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 700; i++) {
        var sy = r() * h * .46;
        x.globalAlpha = (.15 + r() * .75) * (1 - sy / (h * .52));
        x.fillStyle = r() > .8 ? "#cfe0ff" : "#ffffff";
        var s = r() > .94 ? 2 : 1.1;
        x.fillRect(r() * w, sy, s, s);
      }
      x.globalAlpha = 1;
    });
    var moonTex = ctex(256, 256, function (x) {
      var r = rng(55);
      var g = x.createRadialGradient(104, 96, 16, 128, 128, 126);
      g.addColorStop(0, "#f2f6fd"); g.addColorStop(.7, "#d6e1f0");
      g.addColorStop(.94, "#b6c6de"); g.addColorStop(1, "#a5b7d4");
      x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fillStyle = g; x.fill();
      x.save(); x.beginPath(); x.arc(128, 128, 124, 0, 7); x.clip();
      [[86,92,46,32],[158,74,36,24],[182,146,40,46],[118,176,52,28],[66,160,26,36],[140,124,24,18]].forEach(function (q) {
        for (var j = 0; j < 10; j++) {
          var gx = q[0] + (r() - .5) * q[2], gy = q[1] + (r() - .5) * q[3], gr = q[2] * (.3 + r() * .4);
          var gg = x.createRadialGradient(gx, gy, 0, gx, gy, gr);
          gg.addColorStop(0, "rgba(138,158,190,.38)"); gg.addColorStop(1, "rgba(138,158,190,0)");
          x.fillStyle = gg; x.beginPath(); x.ellipse(gx, gy, gr, gr * .74, r(), 0, 7); x.fill();
        }
      });
      for (var c = 0; c < 52; c++) {
        var a = r() * 6.28, d = Math.sqrt(r()) * 112;
        var cx = 128 + Math.cos(a) * d, cy = 128 + Math.sin(a) * d, cr = 1.6 + r() * 6;
        x.beginPath(); x.ellipse(cx, cy, cr, cr * .82, 0, 0, 7);
        x.fillStyle = "rgba(148,166,196,.34)"; x.fill();
        x.beginPath(); x.ellipse(cx - cr * .2, cy - cr * .24, cr * .8, cr * .6, 0, 2.8, 6);
        x.strokeStyle = "rgba(244,248,255,.65)"; x.lineWidth = 1.2; x.stroke();
      }
      x.restore();
    });
    var cloudTex = ctex(256, 128, function (x, w, h) {
      var r = rng(31);
      for (var i = 0; i < 46; i++) {
        var px = 26 + r() * (w - 52), py = h * .5 + (r() - .5) * h * .42, pr = 16 + r() * 38;
        var g = x.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, "rgba(255,255,255,.20)"); g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g; x.beginPath(); x.ellipse(px, py, pr * 1.6, pr * .62, 0, 0, 7); x.fill();
      }
    });
    var windowTex = ctex(64, 128, function (x, w, h) {
      x.clearRect(0, 0, w, h);
      x.beginPath();
      x.moveTo(6, h - 4); x.lineTo(6, 34);
      x.quadraticCurveTo(6, 6, 32, 2); x.quadraticCurveTo(58, 6, 58, 34);
      x.lineTo(58, h - 4); x.closePath();
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#c9c9c9");
      x.fillStyle = g; x.fill();
      x.fillStyle = "rgba(10,12,22,.9)";
      x.fillRect(29.5, 4, 5, h - 8); x.fillRect(6, 58, 52, 4.5); x.fillRect(6, 92, 52, 4);
      x.strokeStyle = "rgba(8,10,20,.95)"; x.lineWidth = 5; x.stroke();
    });
    var flameTex = ctex(64, 128, function (x) {
      var g = x.createRadialGradient(32, 88, 2, 32, 74, 62);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.3, "rgba(190,232,255,.95)");
      g.addColorStop(.62, "rgba(80,170,255,.55)"); g.addColorStop(1, "rgba(40,110,255,0)");
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(32, 2);
      x.bezierCurveTo(46, 38, 56, 62, 52, 92);
      x.bezierCurveTo(48, 118, 40, 126, 32, 126);
      x.bezierCurveTo(24, 126, 16, 118, 12, 92);
      x.bezierCurveTo(8, 62, 18, 38, 32, 2);
      x.fill();
    });
    var streakTex = ctex(128, 256, function (x, w, h) {
      var r = rng(61);
      for (var j = 0; j < 130; j++) {
        var py = Math.pow(r(), 1.35) * h;
        var spread = 8 + py * .2;
        var px = w / 2 + (r() + r() - 1) * spread;
        x.globalAlpha = (1 - py / h) * (.25 + r() * .75);
        x.fillStyle = "#ffffff";
        x.fillRect(px, py, 3 + r() * (6 + py * .09), 2.2);
      }
      x.globalAlpha = 1;
    });
    var rainTex = ctex(16, 64, function (x) {
      var g = x.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.35, "rgba(255,255,255,.85)");
      g.addColorStop(.8, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(6, 0, 4, 64);
    });

    /* ---------- materials and small builders ---------- */
    function std(color, rough, extra) {
      var m = new THREE.MeshStandardMaterial(Object.assign(
        { color: color, roughness: rough == null ? .8 : rough, metalness: 0 }, extra || {}));
      return m;
    }
    function M(geo, mat, x, y, z, shadow) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
      return m;
    }
    function lathe(profile, seg, phiStart, phiLength) {
      return new THREE.LatheGeometry(
        profile.map(function (p) { return new THREE.Vector2(Math.max(p[0], .0001), p[1]); }),
        seg || 28, phiStart || 0, phiLength || Math.PI * 2);
    }
    /* a tapered capsule hanging from its joint: top at y=0, tip at y=-len */
    function limbGeo(r1, r2, len) {
      var p = [[.001, -len], [r2 * .6, -len + r2 * .28], [r2 * .94, -len + r2 * .85],
               [r2, -len * .8], [lerp(r2, r1, .45), -len * .5], [r1 * .98, -len * .2],
               [r1, -r1 * .5], [r1 * .8, -r1 * .12], [r1 * .42, r1 * .16], [.001, r1 * .3]];
      var g = lathe(p, 18); g.scale(1, 1, .9); return g;
    }
    function ball(r, mat, sx, sy, sz) {
      var m = M(new THREE.SphereGeometry(r, 24, 18), mat);
      m.scale.set(sx || 1, sy || 1, sz || 1); return m;
    }

    /* ---------- light: moon key, cold fill, lanterns, violet rim ---------- */
    var hemi = new THREE.HemisphereLight(0x879ec8, 0x1a2132, 1.0); scene.add(hemi);
    var moonLight = new THREE.DirectionalLight(0xc4d6f8, 2.6);
    moonLight.position.set(3.5, 9, -5.5);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.left = -6; moonLight.shadow.camera.right = 6;
    moonLight.shadow.camera.top = 6; moonLight.shadow.camera.bottom = -4;
    moonLight.shadow.camera.near = 1; moonLight.shadow.camera.far = 26;
    moonLight.shadow.bias = -0.0004; moonLight.shadow.radius = 4;
    scene.add(moonLight); scene.add(moonLight.target);
    var fill = new THREE.DirectionalLight(0x6d84b4, 1.25);
    fill.position.set(-4, 3.5, 7); scene.add(fill);
    var faceKey = new THREE.DirectionalLight(0xbdd0f2, 1.3);
    faceKey.position.set(1.5, 2.6, 6); scene.add(faceKey);
    /* lantern-blue fill held close to the cast, so faces stay readable
       at the film's distance without lifting the whole bridge. Each
       head also carries its own soft face fill (see makeHead). */
    var charFill = new THREE.PointLight(0x8fb0e4, 5.0, 7, 2);
    charFill.position.set(.2, 1.85, 2.3); scene.add(charFill);

    /* ---------- sky, moon, storm clouds ---------- */
    var sky = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 14),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    scene.add(sky);
    var moon = new THREE.Mesh(new THREE.PlaneGeometry(19, 19),
      new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
    moon.position.set(5.2, 12.6, -86); scene.add(moon);
    var moonGlow = glowSprite(0x9db8e8, 46, 46, .5); moonGlow.position.copy(moon.position); scene.add(moonGlow);
    var moonGlow2 = glowSprite(0xc8daf6, 22, 22, .55); moonGlow2.position.copy(moon.position); scene.add(moonGlow2);
    var clouds = [];
    (function () {
      var r = rng(140);
      var decks = [
        { y: 16.5, z: -70, n: 8, c: 0x0c1429, o: .96, s: 34 },
        { y: 12, z: -58, n: 7, c: 0x111c38, o: .92, s: 27 },
        { y: 8.2, z: -48, n: 6, c: 0x182747, o: .8, s: 20 },
        { y: 4.8, z: -40, n: 5, c: 0x1e3054, o: .62, s: 15 }
      ];
      decks.forEach(function (d) {
        for (var i = 0; i < d.n; i++) {
          var m = new THREE.SpriteMaterial({ map: cloudTex, color: d.c, transparent: true,
            opacity: d.o * .82, depthWrite: false, fog: false });
          var s = new THREE.Sprite(m);
          var w = d.s * (.75 + r() * .8);
          s.scale.set(w, w * .34, 1);
          s.position.set(-52 + r() * 104, d.y + (r() - .5) * 4.4, d.z + (r() - .5) * 8);
          s.userData.x0 = s.position.x; s.userData.v = .1 + r() * .22;
          scene.add(s); clouds.push(s);
          /* a moonlit belly under the storm body */
          var m2 = new THREE.SpriteMaterial({ map: cloudTex, color: 0x5d76a6, transparent: true,
            opacity: .34, depthWrite: false, fog: false });
          var s2 = new THREE.Sprite(m2);
          s2.scale.set(w * .94, w * .26, 1);
          s2.position.set(s.position.x, s.position.y - w * .07, s.position.z - .6);
          s2.userData.x0 = s2.position.x; s2.userData.v = s.userData.v;
          scene.add(s2); clouds.push(s2);
        }
      });
    })();

    /* ---------- mountains ---------- */
    function ridge(z, baseY, amp, color, seed) {
      var r = rng(seed), shape = new THREE.Shape();
      shape.moveTo(-95, -14);
      for (var px = -95; px <= 95; px += 4.5) {
        var dip = Math.exp(-Math.pow(px / 26, 2)) * amp * .82;
        var peak = baseY + amp * (.3 + r() * .7) + Math.sin(px * .16 + seed) * amp * .2 - dip;
        shape.lineTo(px, peak);
        shape.lineTo(px + 2.2, peak - amp * (.1 + r() * .22));
      }
      shape.lineTo(95, -14); shape.closePath();
      var m = new THREE.Mesh(new THREE.ShapeGeometry(shape),
        new THREE.MeshStandardMaterial({ color: color, roughness: 1 }));
      m.position.z = z; scene.add(m); return m;
    }
    ridge(-64, 1.5, 10, 0x1c2b4e, 21);
    ridge(-52, 0.5, 7.5, 0x152240, 37);
    ridge(-43, -0.5, 5, 0x0f1930, 53);

    /* ---------- the gothic castle, in real geometry ---------- */
    var castleWindows = [];
    (function buildCastle() {
      var g = new THREE.Group(); g.position.set(.35, -.15, -20.5); g.scale.set(.54, .45, .46); scene.add(g);
      var stone = std(0xffffff, .92, { map: castleTex });
      var stoneDark = std(0x8d9cbd, .95, { map: castleTex });
      var roofMat = std(0xffffff, .72, { map: roofTex });
      var rockMat = std(0x1a2745, 1, { flatShading: true });
      var r = rng(207);
      /* crag */
      var cragGeo = new THREE.ConeGeometry(11.5, 9, 26, 5);
      var pos = cragGeo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        var n = Math.sin(vx * 2.1 + vy * 3.7) * .5 + Math.sin(vz * 3.3 - vy * 2) * .4;
        if (Math.abs(vx) + Math.abs(vz) > .2) { pos.setX(i, vx * (1 + n * .13)); pos.setZ(i, vz * (1 + n * .1)); }
      }
      cragGeo.computeVertexNormals();
      var crag = M(cragGeo, rockMat, 0, -4.6, 0, false); crag.scale.set(1.25, 1, .72); g.add(crag);
      /* pines on the crag */
      var pineGeo = new THREE.ConeGeometry(.42, 1.9, 7);
      var pines = new THREE.InstancedMesh(pineGeo, std(0x0d1a24, 1), 130);
      var dummy = new THREE.Object3D();
      for (var p = 0; p < 130; p++) {
        var a = (r() - .5) * 2.4, rad = 4.5 + r() * 7.5;
        dummy.position.set(Math.sin(a) * rad * 1.2, -1.2 - (rad - 4.5) * .62 + r() * .6, Math.cos(a) * rad * .55 + 1.5);
        var sc = .7 + r() * 1.15; dummy.scale.set(sc, sc * (1 + r() * .5), sc);
        dummy.rotation.set(0, r() * 3, (r() - .5) * .12);
        dummy.updateMatrix(); pines.setMatrixAt(p, dummy.matrix);
      }
      g.add(pines);
      function flag(x, y, z, s) {
        var pole = M(new THREE.CylinderGeometry(.025, .025, 1.5 * s, 6), std(0x0c1222, .6), x, y + .7 * s, z, false);
        g.add(pole);
        var sh = new THREE.Shape();
        sh.moveTo(0, 0); sh.quadraticCurveTo(.55 * s, .1 * s, 1.05 * s, -.06 * s);
        sh.quadraticCurveTo(.5 * s, -.2 * s, 0, -.34 * s); sh.closePath();
        var f = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8),
          std(0x5b3a96, .85, { side: THREE.DoubleSide, emissive: 0x2a1650, emissiveIntensity: .5 }));
        f.position.set(x, y + 1.38 * s, z); g.add(f);
      }
      function tower(x, z, rad, h, roofH, base) {
        base = base || -.6;
        var t = M(new THREE.CylinderGeometry(rad * .88, rad * 1.08, h, 20), stone, x, base + h / 2, z, false);
        t.receiveShadow = false; g.add(t);
        var collar = M(new THREE.CylinderGeometry(rad * 1.06, rad * .94, .42, 20), stoneDark, x, base + h + .1, z, false);
        g.add(collar);
        var roof = M(new THREE.ConeGeometry(rad * 1.22, roofH, 20), roofMat, x, base + h + .3 + roofH / 2, z, false);
        g.add(roof);
        var fin = M(new THREE.SphereGeometry(.13, 10, 8),
          std(0x8a6fd0, .3, { metalness: .7, emissive: 0x4b2a96, emissiveIntensity: .8 }),
          x, base + h + .36 + roofH, z, false);
        g.add(fin);
        flag(x, base + h + .3 + roofH, z, rad * .8);
        var rows = Math.max(2, (h / 1.9) | 0);
        for (var k = 0; k < rows; k++) {
          var wy = base + 1.1 + k * 1.85 + r() * .3;
          if (wy > base + h - .7) break;
          var n = rad > 1.2 ? 3 : 2;
          for (var q = 0; q < n; q++) {
            if (r() < .3) continue;
            var ang = (q - (n - 1) / 2) * .62 + (r() - .5) * .14;
            castleWindows.push({ x: x + Math.sin(ang) * rad * .99, y: wy, z: z + Math.cos(ang) * rad * .99 + .03,
              ry: ang, s: .8 + r() * .35, warm: r() > .32 });
          }
        }
        /* buttresses */
        [-.8, .8].forEach(function (s) {
          var b = M(new THREE.BoxGeometry(.42, h * .62, .7), stoneDark, x + s * rad * .95, base + h * .3, z + rad * .55, false);
          b.rotation.x = .1; b.rotation.y = -s * .5; g.add(b);
        });
      }
      function wall(x, z, w, h, base) {
        base = base || -.6;
        g.add(M(new THREE.BoxGeometry(w, h, 1.5), stone, x, base + h / 2, z, false));
        var roof = M(new THREE.CylinderGeometry(.02, 1.25, w + .4, 4, 1), roofMat, x, base + h + .62, z, false);
        roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .78); g.add(roof);
        for (var bx = x - w / 2 + .3; bx < x + w / 2; bx += .72)
          g.add(M(new THREE.BoxGeometry(.42, .5, .24), stoneDark, bx, base + h + .18, z + .82, false));
        for (var i = 0; i < w * 1.1; i++) {
          if (r() < .35) continue;
          castleWindows.push({ x: x - w / 2 + .6 + r() * (w - 1.2), y: base + .9 + r() * (h - 1.6),
            z: z + .78, ry: 0, s: .72 + r() * .3, warm: r() > .3 });
        }
      }
      wall(-4.4, -1.2, 5.4, 4.6); wall(4.6, -1.2, 5.6, 4.9); wall(0, -2.6, 8.5, 6.4);
      tower(-7.6, .4, 1.25, 7.2, 3.4);
      tower(-4.9, -.4, 1.55, 9.6, 4.4);
      tower(5.2, -.4, 1.5, 9.2, 4.2);
      tower(7.9, .5, 1.15, 6.8, 3.1);
      tower(-2.2, -2.2, 1.0, 8.4, 3.6);
      tower(2.6, -2.4, 1.05, 8.8, 3.8);
      /* the keep, with the rose window against the moon */
      var keep = M(new THREE.BoxGeometry(4.3, 9.4, 3.2), stone, 0, 4.1, -1.4, false); g.add(keep);
      [-2.05, 2.05].forEach(function (sx) {
        var tur = M(new THREE.CylinderGeometry(.52, .62, 10.6, 14), stone, sx, 4.7, .1, false); g.add(tur);
        g.add(M(new THREE.ConeGeometry(.72, 2.6, 14), roofMat, sx, 11.3, .1, false));
      });
      var keepRoof = M(new THREE.ConeGeometry(3.1, 4.6, 4), roofMat, 0, 11.1, -1.4, false);
      keepRoof.rotation.y = Math.PI / 4; keepRoof.scale.set(1.12, 1, .86); g.add(keepRoof);
      flag(0, 13.3, -1.4, 1.25);
      for (var bx2 = -1.9; bx2 <= 1.9; bx2 += .62)
        g.add(M(new THREE.BoxGeometry(.38, .55, .26), stoneDark, bx2, 8.95, .28, false));
      var roseTex = ctex(192, 192, function (x) {
        x.clearRect(0, 0, 192, 192);
        x.beginPath(); x.arc(96, 96, 90, 0, 7); x.fillStyle = "#1a1430"; x.fill();
        var cols = ["#8a5fe0", "#5f8fe8", "#c9a6ff", "#4a6fc9", "#e8c98a"];
        for (var i = 0; i < 12; i++) {
          var a = i / 12 * Math.PI * 2;
          x.save(); x.translate(96, 96); x.rotate(a);
          x.beginPath(); x.ellipse(0, -56, 15, 30, 0, 0, 7);
          x.fillStyle = cols[i % cols.length]; x.fill();
          x.beginPath(); x.ellipse(0, -56, 7, 20, 0, 0, 7);
          x.fillStyle = "rgba(240,244,255,.75)"; x.fill();
          x.restore();
        }
        x.beginPath(); x.arc(96, 96, 26, 0, 7); x.fillStyle = "#a678e8"; x.fill();
        x.beginPath(); x.arc(96, 96, 13, 0, 7); x.fillStyle = "#efe6ff"; x.fill();
        x.strokeStyle = "#0c0a1c"; x.lineWidth = 7;
        x.beginPath(); x.arc(96, 96, 88, 0, 7); x.stroke();
        x.beginPath(); x.arc(96, 96, 34, 0, 7); x.stroke();
      });
      var rose = new THREE.Mesh(new THREE.CircleGeometry(1.06, 36),
        new THREE.MeshBasicMaterial({ map: roseTex, transparent: true, color: 0xa79ec9 }));
      rose.position.set(0, 6.9, .24); g.add(rose);
      var roseGlow = glowSprite(0x7c5cd6, 4.4, 4.4, .4); roseGlow.position.set(0, 6.9, .7); g.add(roseGlow);
      /* tall chapel windows and the gate */
      [-1.35, 0, 1.35].forEach(function (wx, i) {
        castleWindows.push({ x: wx, y: 3.6, z: .24, ry: 0, s: 2.1, warm: i !== 1 });
      });
      var gateShape = new THREE.Shape();
      gateShape.moveTo(-.95, 0); gateShape.lineTo(-.95, 1.7);
      gateShape.quadraticCurveTo(-.95, 2.7, 0, 2.95);
      gateShape.quadraticCurveTo(.95, 2.7, .95, 1.7); gateShape.lineTo(.95, 0); gateShape.closePath();
      var gate = new THREE.Mesh(new THREE.ShapeGeometry(gateShape, 12), std(0x070b16, 1));
      gate.position.set(0, -.6, .26); g.add(gate);
      var gateGlow = glowSprite(0xffb45e, 2.2, 2.8, .34); gateGlow.position.set(0, .7, .6); g.add(gateGlow);
      /* every lit window, one instanced draw */
      var winMat = new THREE.MeshBasicMaterial({ map: windowTex, transparent: true, side: THREE.DoubleSide });
      var wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(.42, .84), winMat, castleWindows.length);
      var col = new THREE.Color();
      castleWindows.forEach(function (wn, i) {
        dummy.position.set(wn.x, wn.y, wn.z);
        dummy.rotation.set(0, wn.ry, 0);
        dummy.scale.set(wn.s, wn.s, 1);
        dummy.updateMatrix(); wins.setMatrixAt(i, dummy.matrix);
        wins.setColorAt(i, col.set(wn.warm ? 0xffc476 : 0x8fc0ff).multiplyScalar(.75 + r() * .55));
      });
      g.add(wins);
      /* mist around the crag */
      for (var mi = 0; mi < 9; mi++) {
        var mm = new THREE.SpriteMaterial({ map: cloudTex, color: 0x33497a, transparent: true,
          opacity: .5, depthWrite: false });
        var ms = new THREE.Sprite(mm);
        ms.scale.set(13 + r() * 12, 2.6 + r() * 1.6, 1);
        ms.position.set((r() - .5) * 26, -1.4 + r() * 2.2, 3 + r() * 5);
        g.add(ms);
      }
    })();

    /* floating violet magic lights between bridge and castle */
    var magicFar = (function () {
      var r = rng(900), n = 90, base = [];
      var posArr = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) {
        base.push({ x: (r() - .5) * 30, y: .5 + r() * 7.5, z: -8 - r() * 22, p: r() * 6.28, s: .4 + r() * .9 });
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      var pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, color: 0xa678e8,
        size: .34, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending }));
      scene.add(pts);
      return { pts: pts, base: base };
    })();

    /* ---------- Moon Bridge ---------- */
    var PUDDLES = [
      [-1.5, .75, 1.15, .5], [.35, 1.25, 1.5, .62], [1.7, .55, 1.0, .44], [-.5, -.55, .9, .36],
      [2.6, 1.6, 1.3, .55], [-2.7, 1.5, 1.25, .52], [.9, 2.35, 1.7, .6], [-1.9, 2.5, 1.4, .55],
      [3.4, -.4, .95, .4], [-3.6, -.3, 1.0, .42], [.1, .1, .8, .3], [1.15, -.85, .85, .34]
    ];
    (function buildBridge() {
      var r = rng(419);
      var stone = std(0xffffff, .9, { map: bridgeTex });
      var stoneDark = std(0x7787ab, .94, { map: bridgeTex });
      /* the chasm and the river far below */
      var river = M(new THREE.PlaneGeometry(160, 90),
        std(0x182a4c, .14, { metalness: .15 }), 0, -7.5, -22, false);
      river.rotation.x = -Math.PI / 2; scene.add(river);
      /* deck body and arched flank */
      scene.add(M(new THREE.BoxGeometry(30, .55, 6.4), stoneDark, 0, -.34, .35));
      var flank = new THREE.Shape();
      flank.moveTo(-15, 0); flank.lineTo(15, 0); flank.lineTo(15, -4.6); flank.lineTo(-15, -4.6); flank.closePath();
      for (var ax = -12; ax <= 12; ax += 4.8) {
        var hole = new THREE.Path();
        hole.moveTo(ax - 1.7, -4.6); hole.lineTo(ax - 1.7, -2.2);
        hole.absarc(ax, -2.2, 1.7, Math.PI, 0, true);
        hole.lineTo(ax + 1.7, -4.6); hole.closePath();
        flank.holes.push(hole);
      }
      var flankGeo = new THREE.ExtrudeGeometry(flank, { depth: .5, bevelEnabled: false });
      var flankMesh = M(flankGeo, stoneDark, 0, -.55, 3.1); scene.add(flankMesh);
      var flank2 = M(flankGeo, stoneDark, 0, -.55, -2.9); scene.add(flank2);
      for (var px2 = -9.6; px2 <= 9.6; px2 += 4.8)
        scene.add(M(new THREE.BoxGeometry(1.3, 5.5, 5.6), stoneDark, px2, -4.6, .35));
      /* wet slabs, each one real geometry with its own tone and settle */
      var slabGeo = new THREE.RoundedBoxGeometry(.74, .09, .56, 2, .024);
      var slabMat = std(0xffffff, .30, { map: slabTex, metalness: 0, envMapIntensity: .85 }); /* wet dielectric */
      var cols = [], rowsZ = [];
      for (var sx = -8.7; sx <= 8.7; sx += .78) cols.push(sx);
      for (var sz = -2.35; sz <= 3.05; sz += .60) rowsZ.push(sz);
      var slabs = new THREE.InstancedMesh(slabGeo, slabMat, cols.length * rowsZ.length);
      slabs.receiveShadow = true;
      var dummy = new THREE.Object3D(), col = new THREE.Color(), idx = 0;
      rowsZ.forEach(function (z, j) {
        cols.forEach(function (x) {
          dummy.position.set(x + (j % 2) * .39 - .2 + (r() - .5) * .02, -.045 + (r() - .5) * .012, z + (r() - .5) * .015);
          dummy.rotation.set((r() - .5) * .012, (r() - .5) * .02 + (r() > .5 ? Math.PI : 0), (r() - .5) * .012);
          dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          slabs.setMatrixAt(idx, dummy.matrix);
          slabs.setColorAt(idx, col.setHSL(.62 + (r() - .5) * .03, .24, .5 + (r() - .5) * .22));
          idx++;
        });
      });
      scene.add(slabs);
      /* glossy puddles that catch the lanterns */
      var pudMat = new THREE.MeshStandardMaterial({ color: 0x2c4066, roughness: .07,
        metalness: .12, transparent: true, opacity: .88 });
      PUDDLES.forEach(function (p, pi) {
        var sh = new THREE.Shape(), rr = rng(600 + pi);
        for (var i = 0; i <= 22; i++) {
          var a = i / 22 * Math.PI * 2;
          var rad = 1 + Math.sin(a * 3 + pi * 2.1) * .16 + Math.sin(a * 5 - pi) * .09 + (rr() - .5) * .06;
          var vx = Math.cos(a) * rad, vy = Math.sin(a) * rad;
          if (i === 0) sh.moveTo(vx, vy); else sh.lineTo(vx, vy);
        }
        var m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 4), pudMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(p[0], .008 + pi * .0006, p[1]);
        m.scale.set(p[2] * .62, p[3] * .62, 1);
        m.receiveShadow = true; scene.add(m);
      });
      /* moon and lantern light smeared down the wet deck */
      function sheen(x, z, w, len, color, op) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(w, len),
          new THREE.MeshBasicMaterial({ map: streakTex, color: color, transparent: true, opacity: op,
            depthWrite: false, blending: THREE.AdditiveBlending }));
        m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI;
        m.position.set(x, .016, z); m.renderOrder = 2; scene.add(m); return m;
      }
      sheen(.35, .7, 1.7, 5.2, 0x7d9cc9, .34);
      sheen(-3.1, .5, .85, 4.6, 0x3f9fe8, .6);
      sheen(3.1, .5, .85, 4.6, 0x3f9fe8, .6);
      /* balustrade: vase balusters, pillars with orbs, a wet top rail */
      var balGeo = lathe([[.085, 0], [.085, .05], [.045, .1], [.038, .2], [.075, .36], [.082, .46],
                          [.05, .58], [.036, .66], [.06, .72], [.06, .78]], 12);
      function pillar(x, z, h, s) {
        var g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s || 1);
        g.add(M(new THREE.BoxGeometry(.46, .16, .46), stoneDark, 0, .08, 0));
        g.add(M(new THREE.BoxGeometry(.34, h - .3, .34), stone, 0, (h - .3) / 2 + .14, 0));
        g.add(M(new THREE.BoxGeometry(.44, .1, .44), stoneDark, 0, h - .1, 0));
        g.add(M(new THREE.CylinderGeometry(.09, .13, .12, 12), stoneDark, 0, h + .01, 0));
        var orb = ball(.155, std(0x46587e, .32, { map: bridgeTex, envMapIntensity: .8 }));
        orb.position.y = h + .2; g.add(orb);
        scene.add(g); return g;
      }
      function railing(z, x0, x1, h) {
        var len = x1 - x0, cx = (x0 + x1) / 2;
        scene.add(M(new THREE.BoxGeometry(len, .17, .3), stoneDark, cx, .085, z));
        var rail = M(new THREE.RoundedBoxGeometry(len, .11, .36, 2, .045),
          std(0x54688f, .28, { map: bridgeTex, envMapIntensity: 1 }), cx, h, z);
        scene.add(rail);
        var n = Math.floor(len / .27);
        var bal = new THREE.InstancedMesh(balGeo, std(0x39465f, .82), n);
        bal.castShadow = true; bal.receiveShadow = true;
        var d2 = new THREE.Object3D();
        for (var i = 0; i < n; i++) {
          d2.position.set(x0 + .14 + i * .27, .16, z);
          d2.scale.set(1, (h - .22) / .78, 1); d2.rotation.set(0, 0, 0);
          d2.updateMatrix(); bal.setMatrixAt(i, d2.matrix);
        }
        scene.add(bal);
      }
      railing(-1.68, -11, 11, .87);
      for (var bx = -9.6; bx <= 9.61; bx += 2.4) pillar(bx, -1.68, .97, .94);
      /* near parapet only at the frame edges, so the dolly keeps its depth */
      railing(3.0, -11, -2.5, .98); railing(3.0, 2.7, 11, .98);
      pillar(-2.55, 3.0, 1.14, 1.12); pillar(2.75, 3.0, 1.14, 1.12);
      pillar(-5.2, 3.0, 1.1, 1.05); pillar(5.4, 3.0, 1.1, 1.05);
    })();

    /* ---------- blue-flame lanterns, real lights ---------- */
    var lanterns = [];
    function buildLantern(x, z, phase, lit) {
      var g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
      var iron = std(0x141c30, .42, { metalness: .82, envMapIntensity: 1.1 });
      var ironLit = std(0x2c3c62, .36, { metalness: .85, envMapIntensity: 1.2 });
      g.add(M(lathe([[.3, 0], [.3, .09], [.19, .16], [.13, .3], [.085, .5], [.062, .8]], 16), iron));
      g.add(M(new THREE.CylinderGeometry(.042, .058, 1.4, 12), iron, 0, 1.32, 0));
      [.8, 1.28, 1.76].forEach(function (y, i) {
        g.add(M(new THREE.TorusGeometry(.075 - i * .008, .022, 8, 18), ironLit, 0, y, 0)).children;
        g.children[g.children.length - 1].rotation.x = Math.PI / 2;
      });
      [-1, 1].forEach(function (s) { /* scrolled braces */
        var curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(s * .3, 1.58, 0),
          new THREE.Vector3(s * .42, 1.78, 0), new THREE.Vector3(s * .3, 1.92, 0),
          new THREE.Vector3(s * .12, 1.88, 0)]);
        g.add(M(new THREE.TubeGeometry(curve, 20, .018, 7), ironLit));
        var drop = ball(.035, ironLit, 1, 1.5, 1); drop.position.set(s * .42, 1.7, 0); g.add(drop);
      });
      /* cage */
      var cy = 2.12;
      g.add(M(new THREE.CylinderGeometry(.2, .13, .09, 6), iron, 0, cy - .34, 0));
      var glass = new THREE.Mesh(new THREE.CylinderGeometry(.185, .145, .58, 6, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x2f7fc9, transparent: true, opacity: .34,
          side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      glass.position.y = cy; g.add(glass);
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2 + Math.PI / 6;
        var bar = M(new THREE.CylinderGeometry(.014, .014, .62, 6), iron,
          Math.sin(a) * .185, cy, Math.cos(a) * .185);
        bar.rotation.z = Math.sin(a) * .07; bar.rotation.x = -Math.cos(a) * .07; g.add(bar);
      }
      [cy - .3, cy + .3].forEach(function (y) {
        var ring = M(new THREE.TorusGeometry(.185, .018, 8, 6), ironLit, 0, y, 0);
        ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 6; g.add(ring);
      });
      var cap = M(new THREE.ConeGeometry(.3, .34, 6), iron, 0, cy + .47, 0); g.add(cap);
      g.add(M(new THREE.CylinderGeometry(.012, .012, .3, 6), ironLit, 0, cy + .76, 0));
      var tip = ball(.045, std(0x6fc3ff, .2, { metalness: .6, emissive: 0x1d6fc9, emissiveIntensity: 1.4 }));
      tip.position.y = cy + .94; g.add(tip);
      /* the flame itself: crossed painted planes inside a halo */
      var flameG = new THREE.Group(); flameG.position.y = cy - .02; g.add(flameG);
      var flameMat = new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
      [0, Math.PI / 3, 2 * Math.PI / 3].forEach(function (ry) {
        var fp = new THREE.Mesh(new THREE.PlaneGeometry(.3, .62), flameMat);
        fp.rotation.y = ry; flameG.add(fp);
      });
      var core = glowSprite(0xbfe6ff, .62, .78, .95); core.position.y = cy; g.add(core);
      var halo = glowSprite(0x2f8fe0, 2.5, 2.5, .42); halo.position.y = cy; g.add(halo);
      var halo2 = glowSprite(0x1d5fae, 5.2, 5.2, .16); halo2.position.y = cy; g.add(halo2);
      var light = null;
      if (lit) { light = new THREE.PointLight(0x5fb4ff, 17, 12, 2); light.position.set(0, cy, .3); g.add(light); }
      lanterns.push({ flame: flameG, core: core, halo: halo, light: light, phase: phase, glass: glass });
      return g;
    }
    buildLantern(-3.45, -1.52, 0, true).scale.setScalar(.93);
    buildLantern(3.45, -1.52, 2.6, true).scale.setScalar(.93);
    buildLantern(-6.9, -1.6, 1.3);
    buildLantern(6.9, -1.6, 4.1);

    /* ---------- rain: three instanced depth layers, splash rings ---------- */
    function rainLayer(n, seed, z0, z1, len0, len1, thick, opacity, color, sp0, sp1) {
      var r = rng(seed), drops = [];
      for (var i = 0; i < n; i++) drops.push({
        x: -8.5 + r() * 17, y: r() * 7, z: z0 + r() * (z1 - z0),
        len: len0 + r() * (len1 - len0), sp: sp0 + r() * (sp1 - sp0), th: thick * (.7 + r() * .7)
      });
      var mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: rainTex, color: color, transparent: true, opacity: opacity,
          depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), n);
      mesh.frustumCulled = false; mesh.renderOrder = 8; scene.add(mesh);
      return { mesh: mesh, drops: drops };
    }
    var rainLayers = [
      rainLayer(1500, 11, -14, -3, .16, .3, .008, .34, 0x9db9e2, 5.5, 7.5),
      rainLayer(1050, 23, -3.2, 1.2, .24, .44, .011, .52, 0xc2d8f6, 6.5, 8.8),
      rainLayer(420, 37, 1.2, 3.6, .4, .78, .017, .4, 0xd8e9ff, 7.5, 10.5)
    ];
    var splashData = (function () {
      var r = rng(730), out = [];
      for (var i = 0; i < 300; i++) {
        var inPuddle = r() < .55, p = PUDDLES[(r() * PUDDLES.length) | 0];
        out.push({
          x: inPuddle ? p[0] + (r() + r() - 1) * p[2] * .5 : -6 + r() * 12,
          z: inPuddle ? p[1] + (r() + r() - 1) * p[3] * .5 : -2.2 + r() * 5.2,
          p: r(), s: .6 + r() * 1.1, rate: 1.6 + r() * 1.6
        });
      }
      return out;
    })();
    var splashMesh = new THREE.InstancedMesh(
      new THREE.RingGeometry(.85, 1, 22).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xbdd6f6, transparent: true, opacity: .5,
        depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      splashData.length);
    splashMesh.frustumCulled = false; splashMesh.renderOrder = 4; scene.add(splashMesh);
    /* footstep bursts */
    var BURSTS = [
      { at: 94, x: .48 + 108 * PX, z: .06, big: 1.15 }, { at: 107, x: .48 + 140 * PX, z: .1, big: .95 },
      { at: 7, x: -.88 + 86 * PX, z: .22, big: .55 }, { at: 198, x: -.88 + 118 * PX, z: .14, big: .9 },
      { at: 225, x: .48 + 196 * PX, z: -.1, big: 1.05 }, { at: 237, x: .48 + 214 * PX, z: -.16, big: .9 }
    ];
    var burstPts = (function () {
      var r = rng(880), per = 34, seeds = [];
      BURSTS.forEach(function () {
        for (var i = 0; i < per; i++) seeds.push({ a: r() * 6.28, v: .35 + r() * 1.15, up: 1.1 + r() * 1.7, s: r() });
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BURSTS.length * per * 3), 3));
      var pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex, color: 0xcfe4ff, size: .045,
        transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending }));
      pts.frustumCulled = false; scene.add(pts);
      return { pts: pts, seeds: seeds, per: per };
    })();
    var burstRings = BURSTS.map(function (b) {
      var m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 30).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xd4e6ff, transparent: true, opacity: 0,
          depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      m.position.set(b.x, .02, b.z); m.renderOrder = 5; scene.add(m); return m;
    });

    /* =====================================================================
       THE CAST — articulated rigs, painted faces on shaped heads,
       cloth and hair with secondary motion. Appearance-locked.
       ===================================================================== */
    /* ---------- character materials: painted cloth, fresnel rim ----------
       Every cast material carries a soft rim term, so hair, shoulders
       and cloth edges catch the moon (or Lucien's violet) and the
       silhouettes read against the dark bridge. */
    function rimify(mat, color, strength, power) {
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.uRimColor = { value: new THREE.Color(color) };
        sh.uniforms.uRimStrength = { value: strength };
        sh.uniforms.uRimPower = { value: power || 3.8 };
        sh.fragmentShader = "uniform vec3 uRimColor; uniform float uRimStrength; uniform float uRimPower;\n" +
          sh.fragmentShader.replace("#include <emissivemap_fragment>",
            "#include <emissivemap_fragment>\n" +
            "{ float rimF = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), uRimPower);\n" +
            "  totalEmissiveRadiance += uRimColor * rimF * uRimStrength; }");
      };
      mat.customProgramCacheKey = function () { return "bwm-rim"; };
      return mat;
    }
    function cmat(color, rough, extra, rimColor, rimStrength) {
      return rimify(std(color, rough, extra), rimColor || 0x5f83c4,
        rimStrength == null ? .16 : rimStrength);
    }
    /* push a geometry's vertices through a shaping function, once */
    function sculpt(geo, fn) {
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var p = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
        pos.setXYZ(i, p[0], p[1], p[2]);
      }
      geo.computeVertexNormals(); return geo;
    }
    /* real folded cloth: radial folds that deepen toward the hem,
       baked into the rest shape the wind then waves */
    function foldGeo(geo, topY, len, n, amp, phase) {
      return sculpt(geo, function (x, y, z) {
        var t = clamp((topY - y) / len, 0, 1);
        var ang = Math.atan2(x, z);
        var f = Math.sin(ang * n + phase) * .62 + Math.sin(ang * Math.round(n / 2) - phase * 1.7) * .38;
        var s = 1 + f * amp * Math.pow(t, 1.25);
        return [x * s, y + Math.abs(Math.sin(ang * n + phase)) * .008 * t * t, z * s];
      });
    }
    function clothTex(w, h, base, draw) {
      return ctex(w, h, function (x) {
        var r = rng(w * 7 + h);
        x.fillStyle = base; x.fillRect(0, 0, w, h);
        draw(x, w, h, r);
        /* woven grain and rain-darkened cloth */
        speckle(x, r, w, h, 900, ["rgba(255,255,255,.5)", "rgba(0,0,10,.6)"], .07, 2);
        var g = x.createLinearGradient(0, h * .55, 0, h);
        g.addColorStop(0, "rgba(8,12,26,0)"); g.addColorStop(1, "rgba(8,12,26,.40)");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
      });
    }
    function foldShading(x, w, h, r, n, dark, light, aMax, y0, y1) {
      y0 = y0 || 0; y1 = y1 == null ? h : y1;
      for (var i = 0; i < n; i++) {
        var px = (i + .5) / n * w + (r() - .5) * 12, fw = w / n * (.52 + r() * .46);
        var g = x.createLinearGradient(px - fw, 0, px + fw, 0);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.40, dark);
        g.addColorStop(.60, light); g.addColorStop(1, "rgba(0,0,0,0)");
        x.globalAlpha = .5 + r() * (aMax || .5); x.fillStyle = g;
        x.fillRect(px - fw, y0, fw * 2, y1 - y0);
      }
      x.globalAlpha = 1;
    }
    /* a seam with stitching, drawn along a quadratic */
    function seam(x, x0, y0, cx, cy, x1, y1, dark, stitch) {
      x.strokeStyle = dark; x.lineWidth = 3; x.lineCap = "round";
      x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(cx, cy, x1, y1); x.stroke();
      if (stitch) {
        x.strokeStyle = stitch; x.lineWidth = 2; x.setLineDash([5, 6]);
        x.beginPath(); x.moveTo(x0 + 6, y0); x.quadraticCurveTo(cx + 6, cy, x1 + 6, y1); x.stroke();
        x.setLineDash([]);
      }
    }
    /* Kael's tunic. Front is u = .5; the lathe's v runs by profile
       point, so the chest sits near y 170-230 and the belt near 392. */
    var tunicTex = clothTex(512, 512, "#4e3624", function (x, w, h, r) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#634631"); g.addColorStop(.45, "#523a27"); g.addColorStop(1, "#3a2817");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      foldShading(x, w, h, r, 17, "rgba(18,10,4,.52)", "rgba(205,165,115,.26)");
      foldShading(x, w, h, r, 13, "rgba(14,8,3,.62)", "rgba(190,150,105,.22)", .6, 392, 512);
      /* chest light and the shadow under it */
      var cg = x.createRadialGradient(256, 196, 8, 256, 196, 150);
      cg.addColorStop(0, "rgba(220,180,130,.20)"); cg.addColorStop(1, "rgba(220,180,130,0)");
      x.fillStyle = cg; x.fillRect(90, 40, 332, 320);
      x.fillStyle = "rgba(16,9,4,.34)"; x.fillRect(120, 300, 272, 26);
      /* princess seams and side seams */
      [176, 336].forEach(function (px) {
        seam(x, px, 66, px + (px < 256 ? -16 : 16), 250, px + (px < 256 ? -6 : 6), 500,
          "rgba(22,13,6,.75)", "rgba(220,185,130,.4)");
      });
      /* the open neck: dark undershirt, worn collar band */
      x.fillStyle = "#241a14";
      x.beginPath(); x.moveTo(202, 0); x.lineTo(256, 96); x.lineTo(310, 0); x.closePath(); x.fill();
      x.strokeStyle = "#2e2013"; x.lineWidth = 13; x.lineJoin = "round";
      x.beginPath(); x.moveTo(198, 0); x.lineTo(256, 100); x.lineTo(314, 0); x.stroke();
      x.strokeStyle = "rgba(226,190,135,.65)"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(198, 2); x.lineTo(256, 100); x.lineTo(314, 2); x.stroke();
      /* front placket with eyelets and crossed lacing */
      x.fillStyle = "rgba(30,19,10,.92)"; x.fillRect(234, 92, 44, 238);
      x.strokeStyle = "rgba(220,185,130,.45)"; x.lineWidth = 2.4;
      x.beginPath(); x.moveTo(234, 92); x.lineTo(234, 330); x.moveTo(278, 92); x.lineTo(278, 330); x.stroke();
      for (var i = 0; i < 7; i++) {
        var y = 112 + i * 31;
        x.fillStyle = "#c8a468";
        [242, 270].forEach(function (px) { x.beginPath(); x.arc(px, y, 4.4, 0, 7); x.fill();
          x.fillStyle = "#1c1108"; x.beginPath(); x.arc(px, y, 2.2, 0, 7); x.fill(); x.fillStyle = "#c8a468"; });
        x.strokeStyle = "#d9b47c"; x.lineWidth = 4.6; x.lineCap = "round";
        x.beginPath(); x.moveTo(242, y); x.lineTo(270, y + 22); x.stroke();
        x.beginPath(); x.moveTo(270, y); x.lineTo(242, y + 22); x.stroke();
        x.strokeStyle = "rgba(90,64,36,.8)"; x.lineWidth = 1.8;
        x.beginPath(); x.moveTo(242, y + 2); x.lineTo(270, y + 24); x.stroke();
      }
      /* the old diagonal strap, buckled, with its shadow */
      x.save(); x.translate(256, 238); x.rotate(-.62);
      x.fillStyle = "rgba(10,6,3,.55)"; x.fillRect(-240, -8, 480, 40);
      var sg = x.createLinearGradient(0, -17, 0, 17);
      sg.addColorStop(0, "#5d4026"); sg.addColorStop(.5, "#46301c"); sg.addColorStop(1, "#2c1d10");
      x.fillStyle = sg; x.fillRect(-240, -17, 480, 34);
      x.strokeStyle = "rgba(230,195,140,.55)"; x.lineWidth = 2.2; x.setLineDash([6, 5]);
      x.beginPath(); x.moveTo(-240, -11); x.lineTo(240, -11); x.moveTo(-240, 11); x.lineTo(240, 11); x.stroke();
      x.setLineDash([]);
      x.strokeStyle = "#b08d4f"; x.lineWidth = 6; x.strokeRect(38, -21, 42, 42);
      x.strokeStyle = "#8a6c38"; x.lineWidth = 4;
      x.beginPath(); x.moveTo(59, -21); x.lineTo(59, 21); x.stroke();
      x.restore();
      /* mended patches, worn elbows of cloth, skirt slits */
      [[104, 408, 66, 52], [402, 322, 54, 70], [330, 440, 46, 40]].forEach(function (p) {
        x.fillStyle = "rgba(108,80,50,.85)"; x.fillRect(p[0], p[1], p[2], p[3]);
        x.strokeStyle = "rgba(20,12,6,.7)"; x.lineWidth = 3; x.strokeRect(p[0], p[1], p[2], p[3]);
        x.strokeStyle = "rgba(228,195,140,.7)"; x.lineWidth = 2.4; x.setLineDash([6, 5]);
        x.strokeRect(p[0] + 6, p[1] + 6, p[2] - 12, p[3] - 12); x.setLineDash([]);
      });
      [256, 128, 384].forEach(function (px) {
        x.fillStyle = "rgba(10,6,3,.85)";
        x.beginPath(); x.moveTo(px - 4, 512); x.lineTo(px, 438); x.lineTo(px + 5, 512); x.closePath(); x.fill();
      });
      x.fillStyle = "rgba(18,11,5,.8)"; x.fillRect(0, 500, w, 5);
      x.strokeStyle = "rgba(220,185,130,.4)"; x.lineWidth = 2; x.setLineDash([7, 6]);
      x.beginPath(); x.moveTo(0, 492); x.lineTo(w, 492); x.stroke(); x.setLineDash([]);
    });
    /* the cloak, soaked and torn: the hem is cut away in the alpha */
    var cloakTex = clothTex(384, 512, "#40301f", function (x, w, h, r) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#4d3a26"); g.addColorStop(.6, "#3a2a1a"); g.addColorStop(1, "#2a1d11");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      foldShading(x, w, h, r, 12, "rgba(10,6,3,.68)", "rgba(195,160,115,.30)");
      for (var i = 0; i < 36; i++) { /* soaked streaks running down */
        var px = r() * w, len = 80 + r() * 300;
        var sg = x.createLinearGradient(0, 0, 0, len);
        sg.addColorStop(0, "rgba(10,15,32,.55)"); sg.addColorStop(1, "rgba(10,15,32,0)");
        x.save(); x.translate(px, r() * h * .35); x.fillStyle = sg;
        x.fillRect(0, 0, 3 + r() * 9, len); x.restore();
      }
      [[46, 356, 72, 58], [272, 404, 56, 46]].forEach(function (p) {
        x.fillStyle = "rgba(100,74,45,.8)"; x.fillRect(p[0], p[1], p[2], p[3]);
        x.strokeStyle = "rgba(226,192,138,.6)"; x.lineWidth = 2.4; x.setLineDash([6, 5]);
        x.strokeRect(p[0] + 6, p[1] + 6, p[2] - 12, p[3] - 12); x.setLineDash([]);
      });
      x.strokeStyle = "rgba(214,178,122,.5)"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, 26); x.lineTo(w, 26); x.stroke();
      /* torn hem and moth holes */
      x.globalCompositeOperation = "destination-out";
      var tx = 0;
      while (tx < w) {
        var tw = 18 + r() * 42, td = 8 + r() * 46;
        x.beginPath(); x.moveTo(tx, h); x.lineTo(tx + tw * .5, h - td); x.lineTo(tx + tw, h);
        x.closePath(); x.fill(); tx += tw * .82;
      }
      for (var j = 0; j < 7; j++) {
        x.beginPath(); x.ellipse(r() * w, h * .55 + r() * h * .36, 3 + r() * 6, 6 + r() * 12, r(), 0, 7); x.fill();
      }
      x.globalCompositeOperation = "source-over";
    });
    /* sleeves and trousers: folds around the limb, creases at the joint */
    function limbTex(base, dark, light, seed, crease) {
      return clothTex(256, 256, base, function (x, w, h, r) {
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "rgba(255,240,220,.13)"); g.addColorStop(.6, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(6,8,18,.30)");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        foldShading(x, w, h, rng(seed), 9, dark, light, .55);
        for (var i = 0; i < 6; i++) { /* crease rings near elbow or knee */
          var y = (crease == null ? 196 : crease) + i * 9 + r() * 4;
          x.strokeStyle = "rgba(8,6,10," + (.5 - i * .06) + ")"; x.lineWidth = 3.4 - i * .3;
          x.beginPath();
          for (var px = 0; px <= w; px += 8) {
            var py = y + Math.sin(px / w * Math.PI * 6 + i) * 3;
            if (px === 0) x.moveTo(px, py); else x.lineTo(px, py);
          }
          x.stroke();
        }
      });
    }
    var sleeveKaelTex = limbTex("#4c3524", "rgba(16,9,4,.6)", "rgba(205,165,115,.26)", 41);
    var trouserTex = limbTex("#30343f", "rgba(8,10,18,.66)", "rgba(150,165,200,.22)", 43, 150);
    var sleeveElaraTex = limbTex("#c2d0ea", "rgba(70,92,140,.5)", "rgba(255,255,255,.6)", 47);
    var sleeveLucienTex = limbTex("#1b1f33", "rgba(2,3,10,.72)", "rgba(130,140,205,.28)", 53);
    var legLucienTex = limbTex("#202336", "rgba(4,5,12,.7)", "rgba(130,140,205,.2)", 59, 150);
    /* Elara's bodice: silver vine embroidery, princess seams, sheer
       neckline. Bust near y 256, waist near 448. */
    var dressTex = clothTex(512, 512, "#c9d6ee", function (x, w, h, r) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#d7e1f4"); g.addColorStop(.5, "#aebfe0"); g.addColorStop(1, "#7f95bd");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      foldShading(x, w, h, r, 15, "rgba(70,92,140,.40)", "rgba(255,255,255,.55)");
      /* light on the bust, shadow beneath, waist shading */
      [-1, 1].forEach(function (s) {
        var bg = x.createRadialGradient(256 + s * 44, 238, 6, 256 + s * 44, 238, 78);
        bg.addColorStop(0, "rgba(255,255,255,.55)"); bg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = bg; x.beginPath(); x.ellipse(256 + s * 44, 238, 78, 62, 0, 0, 7); x.fill();
        x.strokeStyle = "rgba(74,96,146,.55)"; x.lineWidth = 5; x.lineCap = "round";
        x.beginPath(); x.arc(256 + s * 44, 252, 56, .35, 2.5); x.stroke();
      });
      var wg = x.createLinearGradient(0, 330, 0, 470);
      wg.addColorStop(0, "rgba(70,92,140,0)"); wg.addColorStop(.7, "rgba(70,92,140,.30)");
      wg.addColorStop(1, "rgba(70,92,140,.06)");
      x.fillStyle = wg; x.fillRect(110, 330, 292, 140);
      [182, 330].forEach(function (px) {
        seam(x, px, 60, px + (px < 256 ? -20 : 20), 260, px + (px < 256 ? 8 : -8), 505,
          "rgba(120,145,195,.9)", "rgba(240,246,255,.65)");
      });
      /* central silver vine with blue gems, neckline to waist */
      x.strokeStyle = "#eef3fd"; x.lineWidth = 4; x.lineCap = "round";
      x.beginPath(); x.moveTo(256, 128);
      x.bezierCurveTo(238, 210, 276, 270, 256, 340);
      x.bezierCurveTo(242, 396, 266, 430, 256, 478); x.stroke();
      x.strokeStyle = "rgba(130,158,210,.95)"; x.lineWidth = 2.6;
      for (var i = 0; i < 9; i++) {
        var y = 150 + i * 38, s = i % 2 ? 1 : -1;
        x.beginPath(); x.moveTo(256, y);
        x.quadraticCurveTo(256 + s * 34, y - 6, 256 + s * 44, y - 30); x.stroke();
        x.beginPath(); x.ellipse(256 + s * 46, y - 34, 7, 12, s * .7, 0, 7);
        x.fillStyle = "rgba(226,236,252,.95)"; x.fill();
        x.fillStyle = "#5f8fe0"; x.beginPath(); x.arc(256, y + 8, 4.6, 0, 7); x.fill();
        x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.arc(254.4, y + 6.4, 1.8, 0, 7); x.fill();
      }
      /* sheer neckline with a scalloped silver edge */
      x.fillStyle = "rgba(238,222,214,.92)";
      x.beginPath(); x.moveTo(188, 0); x.lineTo(324, 0);
      x.quadraticCurveTo(316, 84, 256, 118); x.quadraticCurveTo(196, 84, 188, 0);
      x.closePath(); x.fill();
      x.fillStyle = "rgba(190,205,238,.45)";
      x.beginPath(); x.moveTo(188, 0); x.lineTo(324, 0);
      x.quadraticCurveTo(316, 84, 256, 118); x.quadraticCurveTo(196, 84, 188, 0);
      x.closePath(); x.fill();
      x.strokeStyle = "#f2f6fe"; x.lineWidth = 5;
      x.beginPath(); x.moveTo(190, 4); x.quadraticCurveTo(198, 86, 256, 120);
      x.quadraticCurveTo(314, 86, 322, 4); x.stroke();
      x.strokeStyle = "rgba(120,150,205,.95)"; x.lineWidth = 2.6;
      for (var j = 0; j <= 12; j++) {
        var t = j / 12, px2 = lerp(196, 316, t), py = 14 + Math.sin(t * Math.PI) * 92;
        x.beginPath(); x.arc(px2, py + 10, 6.4, 0, 7); x.stroke();
        x.fillStyle = "#7fa8e8"; x.beginPath(); x.arc(px2, py + 10, 2.6, 0, 7); x.fill();
      }
      /* high silver collar band */
      x.fillStyle = "#dbe5f6"; x.fillRect(0, 0, w, 20);
      x.strokeStyle = "rgba(120,150,205,.9)"; x.lineWidth = 2.6;
      for (var k = 0; k < 24; k++) {
        x.beginPath(); x.arc((k + .5) / 24 * w, 10, 6, 0, 7); x.stroke();
      }
    });
    var skirtTex = clothTex(1024, 512, "#bdcde8", function (x, w, h, r) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#c9d6ee"); g.addColorStop(.5, "#99add2"); g.addColorStop(1, "#677da8");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      foldShading(x, w, h, r, 30, "rgba(56,76,124,.50)", "rgba(255,255,255,.58)");
      foldShading(x, w, h, r, 15, "rgba(44,62,108,.42)", "rgba(255,255,255,.3)", .5, 200, 512);
      /* gathered shadow where the skirt leaves the waist */
      var tg = x.createLinearGradient(0, 0, 0, 90);
      tg.addColorStop(0, "rgba(52,72,120,.55)"); tg.addColorStop(1, "rgba(52,72,120,0)");
      x.fillStyle = tg; x.fillRect(0, 0, w, 90);
      /* moon-and-wave hem embroidery, two bands */
      [58, 96].forEach(function (off, bi) {
        x.strokeStyle = bi ? "rgba(200,218,248,.8)" : "rgba(232,240,254,.98)";
        x.lineWidth = bi ? 2.6 : 3.6;
        x.beginPath();
        for (var px = 0; px <= w; px += 8) {
          var py = h - off + Math.sin(px / w * Math.PI * 24 + bi * 1.4) * 9;
          if (px === 0) x.moveTo(px, py); else x.lineTo(px, py);
        }
        x.stroke();
      });
      for (var i = 0; i < 24; i++) {
        var cx = (i + .5) / 24 * w;
        x.strokeStyle = "rgba(232,240,254,.95)"; x.lineWidth = 3;
        x.beginPath(); x.arc(cx, h - 128, 10, .6, 5.7); x.stroke();
        x.fillStyle = "#8fb4ec"; x.beginPath(); x.arc(cx, h - 32, 3.8, 0, 7); x.fill();
        x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.arc(cx + 21, h - 128, 2.4, 0, 7); x.fill();
      }
      x.fillStyle = "rgba(40,58,100,.45)"; x.fillRect(0, h - 16, w, 16);
    });
    /* Lucien's coat: violet royal trim, silver clasps, brocade.
       Chest gem near y 256, sash near 440. */
    var coatTex = clothTex(512, 512, "#191d30", function (x, w, h, r) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#262b45"); g.addColorStop(.6, "#181c2f"); g.addColorStop(1, "#101324");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      /* faint diamond brocade */
      x.strokeStyle = "rgba(140,150,215,.13)"; x.lineWidth = 2;
      for (var i = -8; i < 16; i++) {
        x.beginPath(); x.moveTo(i * 44, 0); x.lineTo(i * 44 + 256, 512); x.stroke();
        x.beginPath(); x.moveTo(i * 44 + 256, 0); x.lineTo(i * 44, 512); x.stroke();
      }
      foldShading(x, w, h, r, 14, "rgba(2,3,10,.66)", "rgba(130,140,205,.26)");
      var cg = x.createRadialGradient(256, 230, 8, 256, 230, 160);
      cg.addColorStop(0, "rgba(150,160,225,.18)"); cg.addColorStop(1, "rgba(150,160,225,0)");
      x.fillStyle = cg; x.fillRect(80, 60, 352, 340);
      /* dark violet under-robe between the coat fronts */
      x.fillStyle = "#180c30"; x.fillRect(232, 40, 48, 472);
      var ug = x.createLinearGradient(232, 0, 280, 0);
      ug.addColorStop(0, "rgba(4,2,12,.8)"); ug.addColorStop(.5, "rgba(110,70,190,.2)");
      ug.addColorStop(1, "rgba(4,2,12,.8)");
      x.fillStyle = ug; x.fillRect(232, 40, 48, 472);
      [222, 290].forEach(function (px) {
        x.fillStyle = "#3c1f72"; x.fillRect(px - 10, 0, 20, h);
        x.fillStyle = "#6d43b8"; x.fillRect(px - 3, 0, 6, h);
        x.fillStyle = "rgba(196,160,255,.85)"; x.fillRect(px - 1, 0, 2, h);
        x.strokeStyle = "rgba(205,220,255,.9)"; x.lineWidth = 2.6;
        x.beginPath(); x.moveTo(px + (px < 256 ? -15 : 15), 0);
        x.lineTo(px + (px < 256 ? -15 : 15), h); x.stroke();
        for (var j = 0; j < 9; j++) {
          x.save(); x.translate(px, 40 + j * 56); x.rotate(Math.PI / 4);
          x.strokeStyle = "rgba(212,226,255,.95)"; x.lineWidth = 2.4;
          x.strokeRect(-8, -8, 16, 16); x.restore();
          x.fillStyle = "#9a68f0"; x.beginPath(); x.arc(px, 40 + j * 56, 3, 0, 7); x.fill();
        }
      });
      /* silver frog clasps down the chest */
      for (var k = 0; k < 5; k++) {
        var y = 300 + k * 48;
        x.strokeStyle = "rgba(6,6,16,.8)"; x.lineWidth = 7; x.lineCap = "round";
        x.beginPath(); x.moveTo(228, y + 3); x.quadraticCurveTo(256, y + 18, 284, y + 3); x.stroke();
        x.strokeStyle = "#cdd9f2"; x.lineWidth = 4.4;
        x.beginPath(); x.moveTo(228, y); x.quadraticCurveTo(256, y + 15, 284, y); x.stroke();
        [228, 284].forEach(function (px2) {
          x.fillStyle = "#e8efff"; x.beginPath(); x.arc(px2, y, 7, 0, 7); x.fill();
          x.fillStyle = "#7c4fc9"; x.beginPath(); x.arc(px2, y, 3.4, 0, 7); x.fill();
        });
      }
      /* high collar shadow and silver gorget line */
      x.fillStyle = "rgba(5,6,14,.75)"; x.fillRect(0, 0, w, 34);
      x.strokeStyle = "rgba(205,220,255,.85)"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, 38); x.lineTo(w, 38); x.stroke();
    });
    /* hair: hundreds of painted strands, deep shadow colour, a soft
       shine band a third of the way down. Without a base the strand
       ends stay in the alpha, for the long falls. */
    function hairTexOf(dark, mid, light, seed, base, shine) {
      return ctex(256, 512, function (x, w, h) {
        var r = rng(seed);
        x.clearRect(0, 0, w, h);
        if (base) {
          var bg = x.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, base); bg.addColorStop(1, dark);
          x.fillStyle = bg; x.fillRect(0, 0, w, h);
        }
        for (var i = 0; i < 230; i++) {
          var px = r() * w, drift = (r() - .5) * 40, len = h * (.78 + r() * .22);
          var edge = Math.min(px, w - px) / (w / 2);
          if (!base) len *= .66 + edge * .34;
          var pick = r();
          x.strokeStyle = pick < .46 ? dark : pick < .84 ? mid : light;
          x.globalAlpha = .32 + r() * .42;
          x.lineWidth = 2 + r() * 4; x.lineCap = "round";
          x.beginPath(); x.moveTo(px, -8);
          x.bezierCurveTo(px + drift * .3, len * .35, px + drift * .8, len * .72, px + drift, len);
          x.stroke();
        }
        x.globalAlpha = 1;
        if (base) { /* shadow seams between locks */
          for (var b = 0; b < 8; b++) {
            var bx = b / 8 * w + (r() - .5) * 8;
            var bg2 = x.createLinearGradient(bx - 13, 0, bx + 13, 0);
            bg2.addColorStop(0, "rgba(10,13,28,0)"); bg2.addColorStop(.5, "rgba(10,13,28,.34)");
            bg2.addColorStop(1, "rgba(10,13,28,0)");
            x.fillStyle = bg2; x.fillRect(bx - 13, 0, 26, h);
          }
        }
        x.globalCompositeOperation = "source-atop";
        /* the shine band */
        var sg = x.createLinearGradient(0, h * .10, 0, h * .46);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(.46, shine || "rgba(220,234,255,.42)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = sg; x.fillRect(0, h * .10, w, h * .36);
        var sg2 = x.createLinearGradient(0, h * .58, 0, h * .82);
        sg2.addColorStop(0, "rgba(255,255,255,0)");
        sg2.addColorStop(.5, "rgba(200,218,250,.14)");
        sg2.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = sg2; x.fillRect(0, h * .58, w, h * .24);
        /* root shadow, rain-darkened tips */
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "rgba(8,11,24,.38)"); g.addColorStop(.18, "rgba(8,11,24,0)");
        g.addColorStop(.8, "rgba(8,11,24,0)"); g.addColorStop(1, "rgba(8,11,24,.34)");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = "source-over";
      });
    }

    /* ---------- the painted face, redrawn from the acting tracks ----------
       Large anime eyes on a shaped plate: gradient iris with fibres,
       wet highlights, a thick winged lash line, tired or cold brows,
       small nose, shaped lips. Eyes sit just below the head's middle,
       the way a film character sheet draws them. The plate carries its
       own lit skin, feathered into the 3D head, and is drawn untoned —
       the way a 2D film lights a face — so the acting reads at the
       film's actual camera distance instead of drowning in the storm. */
    function makeFace(cfg) {
      var c = document.createElement("canvas"); c.width = 512; c.height = 512;
      var x = c.getContext("2d");
      x.scale(512 / 384, 512 / 384); /* painted in 384-space, kept sharp */
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      function eye(cx, cy, side, p) {
        var open = clamp(p.open, .03, 1.15);
        var w = cfg.eyeW, h = cfg.eyeH * Math.min(open, 1.08);
        var px = side * clamp(p.pupilX || 0, -7, 7) * 2.0;
        var py = clamp(p.gazeY || 0, -4, 5) * 2.6;
        x.save(); x.translate(cx, cy); x.scale(side, 1);
        /* socket shadow and the crease above the lid */
        var sg = x.createRadialGradient(0, -h * .3, 4, 0, -h * .3, w * .72);
        sg.addColorStop(0, cfg.shadow); sg.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = sg;
        x.beginPath(); x.ellipse(0, -h * .3, w * .72, h * .66, 0, 0, 7); x.fill();
        x.strokeStyle = "rgba(120,82,84,.62)"; x.lineWidth = 3.2; x.lineCap = "round";
        x.beginPath();
        x.moveTo(-w * .36, -cfg.eyeH * .80);
        x.quadraticCurveTo(w * .02, -cfg.eyeH * 1.0, w * .42, -cfg.eyeH * .82);
        x.stroke();
        if (open > .14) {
          x.save();
          x.beginPath();
          x.moveTo(-w / 2, 5);
          x.quadraticCurveTo(-w * .24, -h * .68, w * .06, -h * .62);
          x.quadraticCurveTo(w * .36, -h * .56, w / 2, -h * .05);
          x.quadraticCurveTo(w * .26, h * .52, -w * .02, h * .50);
          x.quadraticCurveTo(-w * .34, h * .46, -w / 2, 5);
          x.closePath(); x.clip();
          var wg = x.createLinearGradient(0, -h / 2, 0, h / 2);
          wg.addColorStop(0, "#c3cfe2"); wg.addColorStop(.38, "#ffffff"); wg.addColorStop(1, "#e6ecf8");
          x.fillStyle = wg; x.fillRect(-w / 2 - 4, -h, w + 8, h * 2);
          /* the iris: dark rim, deep top, lit lower half */
          var ir = cfg.irisR, ih = ir * 1.24, iy = py + 1;
          var ig = x.createLinearGradient(0, iy - ih, 0, iy + ih);
          ig.addColorStop(0, cfg.irisDark); ig.addColorStop(.30, cfg.iris);
          ig.addColorStop(.74, cfg.irisLight); ig.addColorStop(1, cfg.iris);
          x.beginPath(); x.ellipse(px, iy, ir, ih, 0, 0, 7); x.fillStyle = ig; x.fill();
          x.strokeStyle = "rgba(5,6,16,.98)"; x.lineWidth = 5.2; x.stroke();
          x.save();
          x.beginPath(); x.ellipse(px, iy, ir, ih, 0, 0, 7); x.clip();
          var r = rng(cfg.seed + (side > 0 ? 5 : 0));
          x.lineWidth = 1.7;
          for (var i = 0; i < 34; i++) { /* iris fibres */
            var a = r() * 6.28;
            x.strokeStyle = r() > .46 ? "rgba(255,255,255,.42)" : "rgba(6,8,20,.42)";
            x.beginPath();
            x.moveTo(px + Math.cos(a) * ir * .28, iy + Math.sin(a) * ih * .28);
            x.lineTo(px + Math.cos(a) * ir * .96, iy + Math.sin(a) * ih * .96);
            x.stroke();
          }
          /* lower crescent of light, upper lid shadow */
          x.beginPath(); x.ellipse(px, iy + ih * .62, ir * .8, ih * .42, 0, 0, 7);
          x.fillStyle = "rgba(255,255,255,.34)"; x.fill();
          var lg = x.createLinearGradient(0, iy - ih, 0, iy + ih * .2);
          lg.addColorStop(0, "rgba(8,8,24,.46)"); lg.addColorStop(1, "rgba(8,8,24,0)");
          x.fillStyle = lg; x.fillRect(px - ir, iy - ih, ir * 2, ih * 1.2);
          x.restore();
          x.beginPath(); x.ellipse(px, iy, ir * .36, ih * .44, 0, 0, 7);
          x.fillStyle = "#04060e"; x.fill();
          x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 2.4;
          x.beginPath(); x.ellipse(px, iy, ir * .50, ih * .56, 0, .4, 2.6); x.stroke();
          /* highlights: the big moon, a spark, the wet lower glint */
          x.fillStyle = "rgba(255,255,255,.99)";
          x.beginPath(); x.ellipse(px - ir * .34, iy - ih * .40, 9.4, 12.4, -.4, 0, 7); x.fill();
          x.fillStyle = "rgba(215,236,255,.95)";
          x.beginPath(); x.arc(px + ir * .42, iy + ih * .48, 6.2, 0, 7); x.fill();
          x.fillStyle = "rgba(255,255,255,.7)";
          x.beginPath(); x.arc(px + ir * .10, iy + ih * .76, 3, 0, 7); x.fill();
          x.beginPath(); x.arc(px - ir * .62, iy + ih * .18, 2.4, 0, 7); x.fill();
          /* lash shadow across the top of the white */
          x.fillStyle = "rgba(26,20,42,.18)"; x.fillRect(-w / 2, -h * .68, w, h * .16);
          x.restore();
        }
        /* the upper lash: a filled, tapered line with a wing */
        var lw = cfg.lashW, lift = cfg.wing || 0;
        x.fillStyle = cfg.lash;
        x.beginPath();
        x.moveTo(-w / 2 - 3, 7);
        x.quadraticCurveTo(-w * .26, -h * .72 - lw * .7, w * .04, -h * .66 - lw * .8);
        x.quadraticCurveTo(w * .36, -h * .60 - lw * .5, w / 2 + 15, -h * .14 - lift);
        x.quadraticCurveTo(w * .38, -h * .48, w * .06, -h * .54);
        x.quadraticCurveTo(-w * .24, -h * .58, -w / 2 + 2, 9);
        x.closePath(); x.fill();
        if (cfg.lashes && open > .14) { /* separate lower lashes */
          x.strokeStyle = cfg.lash; x.lineCap = "round"; x.lineWidth = 3;
          [[.44, .34, .52, .46], [.30, .46, .36, .60], [.12, .52, .15, .66]].forEach(function (q) {
            x.beginPath(); x.moveTo(w * q[0], h * q[1]); x.lineTo(w * q[2], h * q[3]); x.stroke();
          });
        }
        x.strokeStyle = "rgba(38,26,48,.88)"; x.lineWidth = 4.2; x.lineCap = "round";
        x.beginPath();
        x.moveTo(-w * .32, h * .52 + 5);
        x.quadraticCurveTo(w * .04, h * .68 + 5, w * .38, h * .44 + 4);
        x.stroke();
        /* tear duct */
        x.fillStyle = "rgba(196,120,118,.75)";
        x.beginPath(); x.ellipse(-w / 2 + 3, 6, 4.4, 3, .3, 0, 7); x.fill();
        x.restore();
      }
      function draw(p) {
        x.clearRect(0, 0, 384, 384);
        /* the lit face itself: warm skin under the moon key, feathered
           at the plate's edge into the shaded 3D head, with a cool
           shadow side so the form still turns in the storm light */
        x.save();
        x.translate(192, 238); x.scale(1, 1.14);
        var sk = x.createRadialGradient(-26, -34, 12, 0, 0, 168);
        sk.addColorStop(0, "rgba(" + cfg.skinHi + ",.98)");
        sk.addColorStop(.55, "rgba(" + cfg.skinRGB + ",.97)");
        sk.addColorStop(.82, "rgba(" + cfg.skinShade + ",.88)");
        sk.addColorStop(1, "rgba(" + cfg.skinShade + ",0)");
        x.fillStyle = sk;
        x.beginPath(); x.arc(0, 0, 168, 0, 7); x.fill();
        x.restore();
        x.save();
        x.globalCompositeOperation = "source-atop"; /* shade only the skin */
        var cs = x.createLinearGradient(196, 0, 384, 0);
        cs.addColorStop(0, "rgba(66,78,128,0)"); cs.addColorStop(1, "rgba(66,78,128,.20)");
        x.fillStyle = cs; x.fillRect(196, 60, 188, 324);
        /* painted form: a breath of fringe shadow, temple shade, cheeks */
        var fg = x.createLinearGradient(0, 70, 0, 142);
        fg.addColorStop(0, "rgba(38,36,66,.20)"); fg.addColorStop(1, "rgba(38,36,66,0)");
        x.fillStyle = fg; x.fillRect(30, 70, 324, 72);
        [-1, 1].forEach(function (s) {
          var tg = x.createLinearGradient(192 + s * 96, 0, 192 + s * 192, 0);
          tg.addColorStop(0, "rgba(40,44,78,0)"); tg.addColorStop(1, "rgba(40,44,78,.16)");
          x.fillStyle = tg; x.fillRect(s < 0 ? 0 : 192, 60, 192, 324);
          var g = x.createRadialGradient(192 + s * 94, 288, 2, 192 + s * 94, 288, 56);
          g.addColorStop(0, cfg.blush); g.addColorStop(1, "rgba(0,0,0,0)");
          x.fillStyle = g; x.beginPath(); x.ellipse(192 + s * 94, 288, 56, 30, s * -.16, 0, 7); x.fill();
          /* rain sheen on the cheekbone */
          x.fillStyle = "rgba(230,242,255,.20)";
          x.beginPath(); x.ellipse(192 + s * 82, 268, 30, 9, s * -.3, 0, 7); x.fill();
        });
        x.restore();
        eye(116, 225, -1, p); eye(268, 225, 1, p);
        /* brows: lift raises the inner ends in grief, knit draws them down */
        [-1, 1].forEach(function (s) {
          var cx = 192 + s * 76;
          var inner = 178 - (p.browLift || 0) * 15 + (p.browKnit || 0) * 11 - (p.brow || 0) * 8;
          var outer = 168 + (p.browLift || 0) * 7 + (p.browKnit || 0) * 2 - (p.brow || 0) * 3;
          var mid = 156 - (p.browLift || 0) * 7 + (p.browKnit || 0) * 6;
          var ix = cx - s * (38 - (p.browKnit || 0) * 8), ox = cx + s * 48;
          x.strokeStyle = cfg.browCol; x.lineCap = "round";
          x.lineWidth = cfg.browW;
          x.beginPath(); x.moveTo(ix, inner);
          x.quadraticCurveTo(cx + s * 2, mid, ox, outer); x.stroke();
          x.lineWidth = cfg.browW * .42; x.globalAlpha = .6;
          x.beginPath(); x.moveTo(ix + s * 4, inner + 7);
          x.quadraticCurveTo(cx + s * 5, mid + 8, ox - s * 3, outer + 6); x.stroke();
          x.globalAlpha = 1;
          if (p.browKnit > .3) { /* the crease between them */
            x.strokeStyle = "rgba(96,70,78," + (.5 * p.browKnit) + ")"; x.lineWidth = 2.6;
            x.beginPath(); x.moveTo(192 + s * 13, 172);
            x.quadraticCurveTo(192 + s * 10, 188, 192 + s * 14, 202); x.stroke();
          }
        });
        /* nose: a shadowed bridge line, small tip, wet highlight */
        x.fillStyle = "rgba(168,112,92,.30)";
        x.beginPath(); x.ellipse(202, 282, 9, 26, .12, 0, 7); x.fill();
        x.strokeStyle = "rgba(132,82,68,.92)"; x.lineWidth = 4.4; x.lineCap = "round";
        x.beginPath(); x.moveTo(198, 256); x.quadraticCurveTo(206, 284, 196, 298); x.stroke();
        x.strokeStyle = "rgba(132,82,68,.78)"; x.lineWidth = 3.6;
        x.beginPath(); x.moveTo(182, 301); x.quadraticCurveTo(192, 309, 204, 301); x.stroke();
        x.fillStyle = "rgba(255,244,234,.55)";
        x.beginPath(); x.ellipse(188, 272, 5, 19, .1, 0, 7); x.fill();
        x.fillStyle = "rgba(150,100,92,.38)";
        x.beginPath(); x.ellipse(192, 313, 14, 5.4, 0, 0, 7); x.fill();
        /* mouth, opened by the timing envelope */
        var mo = clamp(p.mouth || 0, 0, 1), rd = clamp(p.round || 0, 0, 1);
        var my = 332, mw = lerp(31, 16, rd) * cfg.mouthS, mh = 3 + mo * 25;
        if (mo > .07) {
          x.beginPath();
          x.ellipse(192, my + mh * .32, mw, mh, 0, 0, 7);
          x.fillStyle = "#38161c"; x.fill();
          x.save();
          x.beginPath(); x.ellipse(192, my + mh * .32, mw, mh, 0, 0, 7); x.clip();
          x.fillStyle = "#ece5dc"; x.fillRect(192 - mw, my - mh * .7, mw * 2, mh * .52);
          x.beginPath(); x.ellipse(192, my + mh * 1.06, mw * .72, mh * .55, 0, 0, 7);
          x.fillStyle = "#924754"; x.fill();
          x.fillStyle = "rgba(255,210,205,.5)";
          x.beginPath(); x.ellipse(192, my + mh * .88, mw * .4, mh * .2, 0, 0, 7); x.fill();
          x.restore();
          x.strokeStyle = cfg.lip; x.lineWidth = 5; x.lineCap = "round";
          x.beginPath(); x.ellipse(192, my + mh * .32, mw + 1.5, mh + 1.5, 0, Math.PI * 1.04, Math.PI * 1.96); x.stroke();
          x.lineWidth = 6;
          x.beginPath(); x.ellipse(192, my + mh * .36, mw * .92, mh + 2.5, 0, Math.PI * .14, Math.PI * .86); x.stroke();
        } else {
          var sad = p.sad || 0;
          /* shaped lips: a darker seam, soft upper lip, lit lower lip */
          x.fillStyle = cfg.lipSoft;
          x.beginPath();
          x.moveTo(192 - mw, my + sad * 6);
          x.quadraticCurveTo(192 - mw * .42, my - 9 - sad * 4, 192, my - 4 - sad * 6);
          x.quadraticCurveTo(192 + mw * .42, my - 9 - sad * 4, 192 + mw, my + sad * 6);
          x.quadraticCurveTo(192, my + 3, 192 - mw, my + sad * 6);
          x.closePath(); x.fill();
          x.beginPath();
          x.moveTo(192 - mw * .82, my + 3 + sad * 4);
          x.quadraticCurveTo(192, my + 17, 192 + mw * .82, my + 3 + sad * 4);
          x.quadraticCurveTo(192, my + 7, 192 - mw * .82, my + 3 + sad * 4);
          x.closePath(); x.fill();
          x.strokeStyle = cfg.lip; x.lineCap = "round"; x.lineWidth = 7;
          x.beginPath();
          x.moveTo(192 - mw, my + sad * 6);
          x.quadraticCurveTo(192, my - 2 - sad * 7, 192 + mw, my + sad * 6);
          x.stroke();
          x.fillStyle = "rgba(255,226,220,.55)";
          x.beginPath(); x.ellipse(192, my + 11, mw * .38, 3.4, 0, 0, 7); x.fill();
        }
        /* rain running down the face, and the tear that joins it */
        function drop(cx, t, y0, y1, a, wdt) {
          if (t <= .02 || a <= .02) return;
          var tt = clamp(t, 0, 1), py = lerp(y0, y1, Math.pow(tt, .82));
          var px = cx + Math.sin(tt * 5.2) * 4;
          x.strokeStyle = "rgba(205,230,255," + (.5 * a) + ")"; x.lineWidth = wdt; x.lineCap = "round";
          x.beginPath(); x.moveTo(cx, y0);
          x.quadraticCurveTo(cx + 5, (y0 + py) / 2, px, py); x.stroke();
          var g = x.createRadialGradient(px - 2, py - 3, 1, px, py, 9);
          g.addColorStop(0, "rgba(240,250,255," + a + ")");
          g.addColorStop(.6, "rgba(170,205,250," + (.75 * a) + ")");
          g.addColorStop(1, "rgba(140,180,240,0)");
          x.fillStyle = g;
          x.beginPath(); x.ellipse(px, py + 3, 6.4, 9.4, 0, 0, 7); x.fill();
        }
        if (p.cheekDrop) drop(128, p.cheekDrop, 168, 316, clamp(1.25 - p.cheekDrop * .35, 0, 1), 4);
        if (p.tear) {
          drop(124, p.tear, 258, 356, 1, 5.4);
          x.fillStyle = "rgba(220,240,255,.85)";
          x.beginPath(); x.ellipse(120, 260, 18, 5.4, .12, 0, 7); x.fill();
        }
        if (p.chinDrop) drop(192, p.chinDrop, 352, 382, 1 - clamp(p.chinDrop, 0, 1) * .25, 4);
        if (p.pain) { /* one frame of it, in the eyes only */
          x.fillStyle = "rgba(220,238,255," + (.78 * p.pain) + ")";
          [116, 268].forEach(function (cx) {
            x.beginPath(); x.ellipse(cx, 264, 26, 5.8, 0, 0, 7); x.fill();
          });
        }
        tex.needsUpdate = true;
      }
      return { tex: tex, draw: draw };
    }

    /* an anime skull: full cranium, soft cheeks, a jaw that narrows
       to a small pointed chin */
    function shapeHead(geo, r, jaw) {
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i), t = vy / r;
        if (t < 0) {
          var k = -t;
          vx *= 1 - Math.pow(k, 1.45) * jaw;
          vx *= 1 + Math.exp(-Math.pow((t + .22) / .2, 2)) * .035; /* cheekbones */
          if (vz > 0) vz *= 1 - k * k * .20;
          vy -= Math.pow(k, 4) * r * .13;
        } else {
          vx *= 1 - t * t * .04;
        }
        if (vz < 0) vz *= 1.06;
        pos.setXYZ(i, vx, vy, vz);
      }
      geo.computeVertexNormals(); return geo;
    }
    function makeHead(cfg) {
      var g = new THREE.Group();
      /* bright warm skin with a breath of its own light in the shadows,
         so the neck and hands hold their colour under the blue storm */
      var skin = rimify(new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: .52,
          emissive: cfg.skin, emissiveIntensity: .15 }),
        cfg.rim || 0x6d8cc8, .18, 3.8);
      /* long neck with a throat, trapezius running into the collar */
      var neck = M(lathe([[.057, -.03], [.045, .01], [.037, .06], [.036, .11],
                          [.040, .15], [.048, .175]], 18), skin, 0, 0, -.004);
      neck.scale.z = .88; g.add(neck);
      var r = .122;
      var skull = M(shapeHead(new THREE.SphereGeometry(r, 40, 30), r, cfg.jaw), skin, 0, .19, 0);
      skull.scale.set(.95, 1.05, .98); g.add(skull);
      /* a small real nose, so the profile has a silhouette */
      var bridge = ball(.013, skin, .62, 1.7, .9);
      bridge.position.set(0, .158, .112); bridge.rotation.x = .38; g.add(bridge);
      var tip = ball(.0095, skin, .85, .8, 1);
      tip.position.set(0, .140, .121); g.add(tip);
      [-1, 1].forEach(function (s) {
        var ear = ball(.027, skin, .38, 1.18, .7);
        ear.position.set(s * .106, .176, -.006); ear.rotation.z = s * .1; g.add(ear);
        var inner = ball(.016, skin, .3, 1, .55);
        inner.position.set(s * .112, .176, -.002); g.add(inner);
      });
      var face = makeFace(cfg.face);
      var plateGeo = shapeHead(
        new THREE.SphereGeometry(r * 1.02, 40, 28, Math.PI / 2 - .88, 1.76, .35, 2.15), r * 1.02, cfg.jaw);
      var plate = new THREE.Mesh(plateGeo, new THREE.MeshBasicMaterial({
        map: face.tex, transparent: true, depthWrite: false, toneMapped: false,
        polygonOffset: true, polygonOffsetFactor: -2 }));
      plate.position.y = .19; plate.scale.copy(skull.scale); plate.renderOrder = 3;
      g.add(plate);
      /* this character's own soft face fill — moon key with lantern
         blue in it, held just off the face and falling away fast, so
         the head and collar read without lifting the bridge */
      var faceFill = new THREE.PointLight(cfg.fill || 0xc9d8f4, .34, 1.35, 2);
      faceFill.position.set(.1, .3, .52); g.add(faceFill);
      /* anime film proportions: the head a little large for the body,
         so the face carries the acting even in the wide shot */
      g.scale.setScalar(cfg.scale || 1.12);
      return { group: g, face: face, skin: skin, skull: skull };
    }
    function hairCap(mat, tilt, len) {
      var m = M(new THREE.SphereGeometry(.1335, 36, 24, 0, Math.PI * 2, 0, len || 1.56), mat, 0, .207, -.02);
      m.scale.set(.99, 1.12, 1.06); m.rotation.x = tilt;
      return m;
    }
    /* one sculpted lock of hair: elliptical rings along a bending
       spine, full at the root, drawn out to a point. Hangs from its
       root down -Y; bend and drift are fractions of the length.
       Geometries are cached, so a whole head of hair reuses a few. */
    var lockGeoCache = {};
    function lockGeo(len, w, bend, drift) {
      var key = [len, w, bend, drift || 0].map(function (v) { return v.toFixed(3); }).join("/");
      if (lockGeoCache[key]) return lockGeoCache[key];
      var seg = 14, rad = 8, posA = [], uvA = [], idx = [];
      for (var i = 0; i <= seg; i++) {
        var t = i / seg;
        var sx = (drift || 0) * len * t * t, sy = -len * t, sz = bend * len * t * t;
        var wp = Math.pow(1 - t, .62) * (.74 + .26 * Math.sin(Math.min(t * 3.2, 1) * Math.PI / 2));
        if (i === seg) wp = .004;
        for (var j = 0; j <= rad; j++) {
          var a = j / rad * Math.PI * 2;
          posA.push(sx + Math.cos(a) * w * .5 * wp, sy, sz + Math.sin(a) * w * .30 * wp);
          uvA.push(j / rad, 1 - t);
        }
      }
      for (var i2 = 0; i2 < seg; i2++) for (var j2 = 0; j2 < rad; j2++) {
        var a2 = i2 * (rad + 1) + j2, b2 = a2 + rad + 1;
        idx.push(a2, b2, a2 + 1, a2 + 1, b2, b2 + 1);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(posA, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uvA, 2));
      g.setIndex(idx); g.computeVertexNormals();
      lockGeoCache[key] = g; return g;
    }
    /* a lock on its own pivot, so the sway tracks can move it */
    function lockAt(parent, mat, x, y, z, len, w, bend, drift, rx, ry, rz) {
      var g = new THREE.Group(); g.position.set(x, y, z);
      g.add(M(lockGeo(len, w, bend, drift), mat));
      g.rotation.set(rx || 0, ry || 0, rz || 0);
      g.userData.rz = rz || 0; g.userData.rx = rx || 0;
      parent.add(g); return g;
    }
    /* a clump aimed along a direction, for spikes and fringes */
    function clump(mat, from, dir, len, w, bend) {
      var m = M(lockGeo(len, w, bend == null ? .1 : bend, 0), mat, from.x, from.y, from.z);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      return m;
    }
    /* cloth sheet with a remembered rest shape, waved every frame */
    function clothSheet(w, h, segX, segY, mat, shapeFn) {
      var geo = new THREE.PlaneGeometry(w, h, segX, segY);
      var pos = geo.attributes.position, base = [];
      for (var i = 0; i < pos.count; i++) {
        var u = pos.getX(i) / w + .5, v = .5 - pos.getY(i) / h;
        var p = shapeFn(u, v, pos.getX(i), pos.getY(i));
        pos.setXYZ(i, p[0], p[1], p[2]);
        base.push({ u: u, v: v, x: p[0], y: p[1], z: p[2] });
      }
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, mat);
      m.castShadow = true; m.receiveShadow = true;
      m.userData.base = base;
      return m;
    }
    function waveCloth(m, f, amp, trail, phase, lift) {
      var pos = m.geometry.attributes.position, base = m.userData.base;
      for (var i = 0; i < pos.count; i++) {
        var b = base[i], v = b.v;
        var sway = Math.sin(f * .31 + phase - v * 2.4) * .6 + Math.sin(f * .17 + phase * 2 - v * 1.4) * .4;
        var flutter = Math.sin(f * .58 + phase - v * 5 + b.u * 7) * .35;
        pos.setXYZ(i,
          b.x + (sway * amp + trail) * v * v + flutter * amp * .3 * v,
          b.y + (lift || 0) * v * v + Math.abs(sway) * amp * .18 * v,
          b.z - (Math.cos(f * .27 + phase - v * 2.8) * amp * .8 + flutter * amp * .55) * v
              + Math.sin(b.u * Math.PI * 6 + f * .2) * .012 * v);
      }
      pos.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }

    /* ---------- hands: a shaped palm, tapered fingers ---------- */
    function makeHand(side, skin, slim) {
      var g = new THREE.Group();
      var s = slim ? .85 : 1;
      /* palm lathed then flattened: wrist, heel, knuckle ridge */
      var palmGeo = lathe([[.001, -.1], [.028, -.098], [.039, -.082], [.043, -.055],
                           [.041, -.028], [.034, -.004], [.024, .012], [.001, .02]], 20);
      palmGeo.scale(s, 1, .40);
      g.add(M(palmGeo, skin, 0, 0, 0));
      var heel = ball(.034 * s, skin, .92, 1.25, .46);
      heel.position.set(-side * .017, -.034, .007); heel.rotation.z = side * .3; g.add(heel);
      [-.0285, -.0095, .0095, .0285].forEach(function (ox) { /* knuckles */
        var k = ball(.0105 * s, skin, 1, .9, .8);
        k.position.set(ox * s, -.09, .006); g.add(k);
      });
      var fingers = [];
      var offs = [-.0285, -.0095, .0095, .0285];
      var lens = side < 0 ? [.064, .079, .084, .073] : [.073, .084, .079, .064];
      offs.forEach(function (ox, i) {
        var root = new THREE.Group();
        root.position.set(ox * s, -.092, .002); g.add(root);
        var joints = [root], parent = root, total = lens[i] * (slim ? 1.08 : 1);
        [.42, .33, .25].forEach(function (fr, j) {
          var len = total * fr;
          var seg = M(limbGeo((.0098 - j * .0017) * s, (.0082 - j * .0017) * s, len), skin);
          parent.add(seg);
          if (j < 2) {
            var nxt = new THREE.Group(); nxt.position.y = -len; parent.add(nxt);
            joints.push(nxt); parent = nxt;
          }
        });
        fingers.push({ joints: joints, i: i });
      });
      var thumb = new THREE.Group();
      thumb.position.set(-side * .037 * s, -.04, .01);
      thumb.rotation.z = side * .72; thumb.rotation.x = -.24; g.add(thumb);
      thumb.add(M(limbGeo(.0115 * s, .0095 * s, .044), skin));
      var thumb2 = new THREE.Group(); thumb2.position.y = -.044; thumb.add(thumb2);
      thumb2.add(M(limbGeo(.0095 * s, .0075 * s, .038), skin));
      return { group: g, fingers: fingers, thumb: thumb, thumb2: thumb2, side: side };
    }
    function poseHand(hand, curl, spread) {
      hand.fingers.forEach(function (fg) {
        var lag = [0, .06, .14, .24][hand.side < 0 ? 3 - fg.i : fg.i];
        var c = clamp(curl + lag * curl, 0, 1.2);
        fg.joints[0].rotation.x = c * 1.05 - .08;
        fg.joints[0].rotation.z = (fg.i - 1.5) * .17 * spread;
        if (fg.joints[1]) fg.joints[1].rotation.x = c * 1.5;
        if (fg.joints[2]) fg.joints[2].rotation.x = c * 1.05;
      });
      hand.thumb.rotation.x = -.24 + curl * .5;
      hand.thumb.rotation.z = hand.side * (.72 - curl * .3 + spread * .12);
      hand.thumb2.rotation.x = curl * .8;
    }

    /* ---------- rig: torso pivot, two-bone arms and legs ---------- */
    function makeArm(side, o) {
      var sh = new THREE.Group();
      sh.position.set(side * o.shoulderW, .495, 0);
      sh.rotation.order = "YXZ";
      /* a deltoid, not a ball: sloped, tucked into the torso line */
      var cap = ball(o.capR || .068, o.sleeve, .94, 1.18, .98);
      cap.position.set(side * .006, -.026, 0); cap.rotation.z = side * .22; sh.add(cap);
      sh.add(M(limbGeo(o.r1, o.r2, .285), o.sleeve));
      if (o.band) {
        var band = M(new THREE.TorusGeometry(o.r1 * 1.04, .007, 6, 20), o.band, 0, -.075, 0);
        band.rotation.x = Math.PI / 2; band.scale.y = 1; sh.add(band);
      }
      if (o.cuff) { /* a flared dress cuff over the elbow, silver-edged */
        var cuff = M(lathe([[.082, -.395], [.074, -.36], [.056, -.315], [.045, -.272], [.043, -.245]], 22),
          o.cuff);
        cuff.scale.z = .92; sh.add(cuff);
        if (o.cuffTrim) {
          var trim = M(new THREE.TorusGeometry(.081, .005, 6, 24), o.cuffTrim, 0, -.392, 0);
          trim.rotation.x = Math.PI / 2; trim.scale.set(1, .92, 1); sh.add(trim);
        }
      }
      var el = new THREE.Group(); el.position.y = -.285; sh.add(el);
      el.add(M(limbGeo(o.r3, o.r4, .265), o.forearm));
      if (o.bracer) { /* fitted leather bracer, straps and buckles */
        var br = M(lathe([[o.r4 * 1.34, -.245], [o.r4 * 1.42, -.2], [o.r3 * 1.24, -.12],
                          [o.r3 * 1.2, -.05], [o.r3 * 1.08, -.018]], 18), o.bracer);
        br.scale.z = .9; el.add(br);
        [.055, .13, .205].forEach(function (y, i) {
          var strap = M(new THREE.TorusGeometry((o.r3 * 1.24 - i * .004), .007, 6, 20),
            o.strap || o.bracer, 0, -y, 0);
          strap.rotation.x = Math.PI / 2; strap.scale.set(1, .9, 1); el.add(strap);
          el.add(M(new THREE.BoxGeometry(.008, .026, .034),
            std(0xb08d4f, .3, { metalness: .85 }), side * (o.r3 * 1.24 - i * .004), -y, .008));
        });
      }
      if (o.bracelet) {
        var bc = M(new THREE.TorusGeometry(o.r4 * 1.18, .005, 6, 20), o.bracelet, 0, -.228, 0);
        bc.rotation.x = Math.PI / 2; el.add(bc);
      }
      var wr = new THREE.Group(); wr.position.y = -.265; el.add(wr);
      var hand = makeHand(side, o.skin, o.slim);
      wr.add(hand.group);
      return { sh: sh, el: el, wr: wr, hand: hand, side: side };
    }
    function makeLeg(side, o) {
      var hip = new THREE.Group();
      hip.position.set(side * o.hipW, .955, 0);
      hip.rotation.order = "YXZ";
      hip.add(M(limbGeo(o.r1, o.r2, .45), o.thigh));
      var knee = new THREE.Group(); knee.position.y = -.45; hip.add(knee);
      knee.add(M(limbGeo(o.r3, o.r4, .435), o.shin));
      if (o.boot) {
        /* a real boot shaft: ankle, calf, folded cuff, straps */
        var shaft = M(lathe([[o.r4 * 1.16, -.44], [o.r4 * 1.24, -.38], [o.r3 * 1.12, -.28],
                             [o.r3 * 1.2, -.19], [o.r3 * 1.22, -.15]], 20), o.boot);
        shaft.scale.z = .92; knee.add(shaft);
        var cuff = M(lathe([[o.r3 * 1.3, -.205], [o.r3 * 1.36, -.165], [o.r3 * 1.26, -.128]], 20),
          o.bootTrim || o.boot);
        cuff.scale.z = .92; knee.add(cuff);
        [.24, .345].forEach(function (y, i) {
          var strap = M(new THREE.TorusGeometry(o.r3 * (1.2 - i * .1), .008, 6, 20),
            o.bootTrim || o.boot, 0, -y, 0);
          strap.rotation.x = Math.PI / 2; strap.scale.set(1, .92, 1); knee.add(strap);
          knee.add(M(new THREE.BoxGeometry(.01, .034, .044),
            o.buckle || std(0xb08d4f, .3, { metalness: .85 }), side * o.r3 * (1.2 - i * .1), -y, .01));
        });
      }
      var ankle = new THREE.Group(); ankle.position.y = -.435; knee.add(ankle);
      var shoeMat = o.boot || o.shin;
      var foot = ball(.052, shoeMat, .8, .56, 2.05);
      foot.position.set(0, -.046, .04); ankle.add(foot);
      var toe = ball(.04, shoeMat, .82, .46, 1.35);
      toe.position.set(0, -.054, .148); ankle.add(toe);
      var heelH = o.heel || .04;
      var heel = M(new THREE.BoxGeometry(.052, heelH, .045), shoeMat, 0, -.07 + heelH / 2, -.052);
      heel.rotation.x = .08; ankle.add(heel);
      return { hip: hip, knee: knee, ankle: ankle, side: side };
    }
    /* two-bone IK in the sagittal plane: reach (forward, down) from the joint */
    function poseLimb(joint, mid, forward, down, l1, l2, knee) {
      var d = clamp(Math.hypot(forward, down), .12, (l1 + l2) * .995);
      var a = Math.atan2(forward, down);
      var A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
      var B = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
      var bend = Math.PI - B;
      if (knee) { joint.rotation.x = -(a + A); mid.rotation.x = bend; }
      else { joint.rotation.x = -(a - A); mid.rotation.x = -bend; }
      return bend;
    }
    function contactPool(color, w, op) {
      var g = new THREE.Group(); scene.add(g);
      var dark = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .52),
        new THREE.MeshBasicMaterial({ map: glowTex, color: 0x02040a, transparent: true, opacity: .78, depthWrite: false }));
      dark.rotation.x = -Math.PI / 2; dark.position.y = .012; dark.renderOrder = 1; g.add(dark);
      var core = new THREE.Mesh(new THREE.PlaneGeometry(w * .55, w * .3),
        new THREE.MeshBasicMaterial({ map: glowTex, color: 0x010208, transparent: true, opacity: .8, depthWrite: false }));
      core.rotation.x = -Math.PI / 2; core.position.y = .014; core.renderOrder = 1; g.add(core);
      var sheen = new THREE.Mesh(new THREE.PlaneGeometry(w * .62, 1.5),
        new THREE.MeshBasicMaterial({ map: streakTex, color: color, transparent: true, opacity: op,
          depthWrite: false, blending: THREE.AdditiveBlending }));
      sheen.rotation.x = -Math.PI / 2; sheen.rotation.z = Math.PI;
      sheen.position.set(0, .018, .72); sheen.renderOrder = 2; g.add(sheen);
      g.userData.sheen = sheen;
      return g;
    }
    /* a back fall of sculpted locks in two layers over the painted
       sheet, plus the face-framing locks the sway tracks move */
    function longHair(headG, mat, o) {
      var locks = [];
      var r = rng(o.seed);
      for (var i = 0; i < o.back; i++) {
        var t = i / (o.back - 1) - .5;           /* -0.5 .. 0.5 across the back */
        var a = t * 2.5;                          /* arc around the skull */
        var x = Math.sin(a) * .118, z = -Math.cos(a) * .112 + .012;
        var len = o.len * (1 - Math.abs(t) * .16) + (r() - .5) * .07;
        lockAt(headG, mat, x, .315 - Math.abs(t) * .05, z, len, o.w,
          -.10 - Math.abs(t) * .05, t * .22, .06, -a * .82, t * .3);
        if (i % 2 === 0)                          /* shorter upper layer */
          lockAt(headG, mat, x * .94, .335 - Math.abs(t) * .04, z - .012, len * .58, o.w * .86,
            -.16, t * .18, .1, -a * .82, t * .36);
      }
      /* face-framing locks kept behind the cheek line and drifting
         outward, so no strand ever veils an eye, even mid-sway */
      [-1, 1].forEach(function (s) {
        locks.push(lockAt(headG, mat, s * .12, .315, -.006, o.len * .78, .057, -.04, s * .1, .02, s * .3, s * .09));
        locks.push(lockAt(headG, mat, s * .116, .326, .01, o.len * .5, .034, -.01, s * .07, .0, s * .18, s * .06));
        locks.push(lockAt(headG, mat, s * .128, .30, -.032, o.len * .92, .073, -.06, s * .12, .04, s * .5, s * .12));
      });
      return locks;
    }

    /* ---------------- KAEL ----------------
       messy black hair in soaked clumps · blue-grey eyes · worn brown
       tunic, laced and strapped · torn shoulder cloak · no aura     */
    var kael = (function () {
      var root = new THREE.Group(); scene.add(root);
      var tunic = cmat(0xffffff, .86, { map: tunicTex }, 0x5f83c4, .15);
      var sleeve = cmat(0xffffff, .88, { map: sleeveKaelTex }, 0x5f83c4, .15);
      var leather = cmat(0x45301d, .55, {}, 0x5f83c4, .18);
      var leatherDark = cmat(0x2e2013, .6, {}, 0x5f83c4, .15);
      var charcoal = cmat(0xffffff, .9, { map: trouserTex }, 0x5f83c4, .17);
      var hairMat = rimify(new THREE.MeshStandardMaterial({
        map: hairTexOf("#090d18", "#202a44", "#54688f", 71, "#161d2e", "rgba(155,185,235,.52)"),
        roughness: .38, side: THREE.DoubleSide }), 0x7d9ce0, .52, 3.2);
      var torso = new THREE.Group(); torso.position.y = .96; root.add(torso);
      /* broad shoulders, a chest, a real waist, the tunic skirt */
      var chestGeo = sculpt(lathe([[.212, -.13], [.2, -.06], [.168, .04], [.159, .14], [.184, .27],
                           [.202, .39], [.208, .465], [.18, .53], [.105, .575], [.074, .595]], 40, Math.PI),
        function (x, y, z) {
          if (z > 0) z += .014 * Math.exp(-Math.pow((y - .4) / .09, 2)) * Math.pow(z / .2, 2)
                        * (1 - .4 * Math.exp(-Math.pow(x / .035, 2)));
          return [x, y, z];
        });
      var chest = M(chestGeo, tunic);
      chest.scale.set(1.04, 1, .73); torso.add(chest);
      var belt = M(lathe([[.184, .012], [.182, .05], [.178, .092], [.172, .1]], 32), leatherDark);
      belt.scale.set(1.04, 1, .76); torso.add(belt);
      var buckle = M(new THREE.RoundedBoxGeometry(.078, .06, .016, 2, .006),
        std(0xb08d4f, .3, { metalness: .88 }), 0, .055, .14);
      torso.add(buckle);
      torso.add(M(new THREE.BoxGeometry(.056, .04, .008), leatherDark, 0, .055, .146));
      torso.add(M(new THREE.BoxGeometry(.008, .04, .01),
        std(0xc8a468, .28, { metalness: .88 }), .004, .055, .15));
      var beltEnd = M(new THREE.BoxGeometry(.042, .17, .008), leather, .085, -.03, .128);
      beltEnd.rotation.set(.1, -.35, .16); torso.add(beltEnd);
      var pouch = M(new THREE.RoundedBoxGeometry(.115, .135, .058, 2, .022), leather, -.188, -.025, .05);
      pouch.rotation.z = .1; torso.add(pouch);
      var flap = M(new THREE.RoundedBoxGeometry(.12, .062, .064, 2, .02), leatherDark, -.188, .032, .053);
      flap.rotation.z = .1; torso.add(flap);
      torso.add(M(new THREE.BoxGeometry(.03, .04, .01),
        std(0xb08d4f, .3, { metalness: .88 }), -.188, -.008, .088));
      /* the wet cloak, heavy on his shoulders, hem torn away */
      var cloakMat = cmat(0xffffff, .82,
        { map: cloakTex, side: THREE.DoubleSide, alphaTest: .45 }, 0x5f83c4, .2);
      var cloak = clothSheet(.7, 1.0, 22, 24, cloakMat, function (u, v) {
        var wdt = .6 + v * .56;
        var px = (u - .5) * wdt;
        var wrap = Math.pow(Math.abs(u - .5) * 2, 2.2);
        return [px, -v * 1.0 + Math.sin(u * Math.PI) * .015,
                -.15 - Math.sin(v * Math.PI * .72) * .08 + wrap * (.17 - v * .05)
                + Math.sin(u * Math.PI * 7 + .6) * .02 * v];
      });
      cloak.position.y = .57; torso.add(cloak);
      /* layered shoulder mantle over it, with a rolled collar */
      var capelet = M(foldGeo(lathe([[.252, .335], [.242, .425], [.205, .515], [.13, .585], [.088, .61]],
        36, .58, Math.PI * 2 - 1.16), .61, .28, 11, .035, .4), cloakMat);
      capelet.scale.set(1.06, 1, .82); torso.add(capelet);
      var collar = M(new THREE.TorusGeometry(.098, .032, 10, 24),
        cmat(0x332416, .95, {}, 0x5f83c4, .15), 0, .6, -.01);
      collar.rotation.x = Math.PI / 2 - .18; collar.scale.set(1, .86, 1); torso.add(collar);
      var clasp = ball(.027, std(0x93a2bd, .26, { metalness: .92 }), 1, 1, .55);
      clasp.position.set(-.108, .548, .112); torso.add(clasp);
      var clasp2 = ball(.02, std(0x93a2bd, .26, { metalness: .92 }), 1, 1, .55);
      clasp2.position.set(.112, .542, .104); torso.add(clasp2);
      var cord = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-.108, .548, .118), new THREE.Vector3(-.04, .512, .148),
        new THREE.Vector3(.04, .51, .146), new THREE.Vector3(.112, .542, .11)]), 16, .005, 6),
        leatherDark);
      torso.add(cord);
      var head = makeHead({
        skin: 0xe8b48c, jaw: .46, scale: 1.11, fill: 0xc9d8f4,
        face: { seed: 71, eyeW: 99, eyeH: 88, irisR: 33, iris: "#32608f", irisDark: "#122238",
          irisLight: "#9fc4e4", lash: "#0c0a16", lashW: 12.5, wing: 2, browCol: "#14121e", browW: 12,
          lip: "#6e3630", lipSoft: "rgba(176,102,92,.72)", blush: "rgba(186,110,92,.34)",
          shadow: "rgba(70,64,96,.16)", mouthS: 1,
          skinHi: "242,196,158", skinRGB: "230,172,132", skinShade: "190,130,100" }
      });
      head.group.position.y = .565; torso.add(head.group);
      head.group.add(hairCap(hairMat, -.56, 1.64));
      /* messy black hair: a fringe of soaked points held clear above
         the brow line, then ring after ring of clumps swept up and
         back, blue sheen on every edge */
      var hairG = new THREE.Group(); head.group.add(hairG);
      var r = rng(71);
      [[-.1, .328, .042, -.58, -1, .36, .1, .062], [-.076, .344, .068, -.38, -1, .45, .118, .07],
       [-.042, .354, .083, -.15, -1, .47, .102, .064], [-.008, .358, .087, .08, -1, .52, .124, .072],
       [.028, .354, .085, .3, -1, .48, .104, .066], [.062, .346, .077, .5, -1, .45, .116, .068],
       [.092, .332, .056, .72, -1, .33, .1, .06], [.11, .308, .028, .9, -1, .18, .096, .054],
       [-.114, .302, .02, -.92, -1, .14, .098, .054]
      ].forEach(function (s) {
        hairG.add(clump(hairMat, new THREE.Vector3(s[0], s[1], s[2]),
          new THREE.Vector3(s[3], s[4], s[5]), s[6], s[7], .16));
      });
      [[.52, 7, .088, .1], [.92, 9, .096, -.32], [1.28, 9, .09, -.72]
      ].forEach(function (ring, ri) {
        for (var i = 0; i < ring[1]; i++) {
          var th = ring[0] + (r() - .5) * .12;
          var ph = i / ring[1] * Math.PI * 2 + ri * .42 + (r() - .5) * .26;
          var d = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
          if (d.z > .22 && th > .72) continue; /* never over the face */
          var from = new THREE.Vector3(d.x * .114, .202 + d.y * .132, -.015 + d.z * .122);
          var out = new THREE.Vector3(d.x * .62 + (r() - .5) * .26,
            ring[3] + (r() - .5) * .24, d.z * .62 - .42 - r() * .2);
          hairG.add(clump(hairMat, from, out, ring[2] * (.86 + r() * .34), .076 + r() * .016, .3));
        }
      });
      /* a few crown spikes, swept back by the rain */
      for (var ci = 0; ci < 7; ci++) {
        var ca = ci / 7 * Math.PI * 2 + .4;
        hairG.add(clump(hairMat,
          new THREE.Vector3(Math.sin(ca) * .055, .322, -.015 + Math.cos(ca) * .055),
          new THREE.Vector3(Math.sin(ca) * .7, .72 + r() * .3, Math.cos(ca) * .5 - .75),
          .082 + r() * .03, .062, .34));
      }
      [-1, 1].forEach(function (s) { /* sideburns and wet points at the nape */
        lockAt(hairG, hairMat, s * .12, .268, -.002, .1, .036, -.02, s * .1, .0, s * .35, s * .09);
        lockAt(hairG, hairMat, s * .075, .14, -.105, .1, .05, -.2, s * .12, .15, s * -.5, s * .15);
        lockAt(hairG, hairMat, s * .03, .125, -.12, .11, .052, -.22, s * .05, .18, 0, s * .06);
      });
      var armOpts = { shoulderW: .208, sleeve: sleeve, forearm: sleeve, skin: head.skin,
        r1: .067, r2: .048, r3: .047, r4: .032, bracer: leather, strap: leatherDark, capR: .078 };
      var armR = makeArm(-1, armOpts), armL = makeArm(1, armOpts);
      torso.add(armR.sh); torso.add(armL.sh);
      var palmGlow = glowSprite(0x78c3ff, .3, .3, 0);
      palmGlow.position.set(0, -.07, .035); armR.wr.add(palmGlow);
      var legOpts = { hipW: .098, thigh: charcoal, shin: charcoal, boot: leather, bootTrim: leatherDark,
        r1: .089, r2: .058, r3: .055, r4: .038 };
      var legR = makeLeg(-1, legOpts), legL = makeLeg(1, legOpts);
      root.add(legR.hip); root.add(legL.hip);
      var hips = M(lathe([[.152, .815], [.18, .895], [.184, .965], [.172, 1.02]], 32), charcoal);
      hips.scale.set(1.04, 1, .76); root.add(hips);
      return { root: root, torso: torso, chest: chest, head: head, hairG: hairG, cloak: cloak,
        armR: armR, armL: armL, legR: legR, legL: legL, palmGlow: palmGlow,
        pool: contactPool(0x6a7fa8, .95, .22) };
    })();

    /* ---------------- ELARA ----------------
       long silver hair in layered locks · violet eyes · white-blue
       gown with folded skirt and sheer panels · blue gemstone       */
    var elara = (function () {
      var root = new THREE.Group(); scene.add(root);
      var dress = cmat(0xffffff, .58, { map: dressTex }, 0x8a7fe0, .17);
      var sleeve = cmat(0xffffff, .6, { map: sleeveElaraTex, side: THREE.DoubleSide }, 0x8a7fe0, .17);
      var dressPlain = cmat(0xaebfe0, .58, { side: THREE.DoubleSide }, 0x8a7fe0, .17);
      var silver = rimify(std(0xd3def2, .2, { metalness: .92 }), 0xafc2ee, .2);
      /* silver kept blue-grey in its shadow side, so the hair never
         melts into the pale dress */
      var hairMat = rimify(new THREE.MeshStandardMaterial({
        map: hairTexOf("#242b42", "#4e5772", "#aeb8d0", 132, "#545c76", "rgba(232,238,254,.5)"),
        roughness: .34, side: THREE.DoubleSide }), 0x8a7ad8, .4, 3.3);
      var torso = new THREE.Group(); torso.position.y = .98; root.add(torso);
      /* narrow waist, bust, sloped shoulders */
      var chestGeo = sculpt(lathe([[.142, -.03], [.119, .06], [.122, .16], [.15, .28], [.168, .37],
                           [.154, .465], [.116, .535], [.074, .575], [.064, .59]], 40, Math.PI),
        function (x, y, z) {
          if (z > 0) z += .03 * Math.exp(-Math.pow((y - .375) / .082, 2)) * Math.pow(z / .165, 2)
                        * (1 - .38 * Math.exp(-Math.pow(x / .032, 2)));
          return [x, y, z];
        });
      var chest = M(chestGeo, dress);
      chest.scale.set(1.02, 1, .75); torso.add(chest);
      /* silver waist ornament: band, gem, swirls, hanging beads */
      var waist = M(lathe([[.129, .018], [.127, .058], [.124, .092]], 34), silver);
      waist.scale.set(1.02, 1, .77); torso.add(waist);
      var waistGem = M(new THREE.OctahedronGeometry(.034),
        std(0x3f7fe0, .12, { metalness: .3, emissive: 0x174a9e, emissiveIntensity: 1.2 }), 0, .055, .108);
      waistGem.scale.set(.8, 1.3, .55); torso.add(waistGem);
      [-1, 1].forEach(function (s) {
        var swirl = M(new THREE.TorusGeometry(.047, .006, 6, 24, Math.PI * 1.55), silver, s * .082, .055, .086);
        swirl.rotation.z = s * .7; swirl.rotation.y = s * .55; torso.add(swirl);
        for (var i = 0; i < 5; i++) {
          var bead = ball(.009, i % 2 ? silver :
            std(0x4f8fe8, .15, { emissive: 0x174a9e, emissiveIntensity: .9 }));
          bead.position.set(s * (.03 + i * .03), .002 - Math.sin(i / 4 * Math.PI) * .04, .104 - i * .013);
          torso.add(bead);
        }
      });
      /* the skirt: folded in the geometry itself, a small train */
      var skirtProfile = [];
      for (var i = 0; i <= 18; i++) {
        var v = i / 18;
        skirtProfile.push([.13 + Math.pow(v, 1.5) * .30
          + .037 * Math.sin(Math.min(v * 2.6, 1) * Math.PI * .5) + Math.pow(v, 7) * .02,
          1.045 - v * 1.015]);
      }
      var skirtGeo = foldGeo(lathe(skirtProfile.reverse(), 72), 1.045, 1.015, 15, .052, 1.3);
      skirtGeo = sculpt(skirtGeo, function (x, y, z) {
        var t = clamp((1.045 - y) / 1.015, 0, 1);
        if (z < 0) { z -= Math.pow(t, 3) * .075 * (-z / .45); y -= Math.pow(t, 6) * .012 * (-z / .45); }
        return [x, Math.max(y, .012), z];
      });
      var skirt = new THREE.Mesh(skirtGeo, cmat(0xffffff, .58,
        { map: skirtTex, side: THREE.DoubleSide }, 0x8a7fe0, .2));
      skirt.scale.set(1, 1, .84); skirt.castShadow = true; skirt.receiveShadow = true;
      root.add(skirt);
      var skirtBase = [];
      (function () {
        var pos = skirtGeo.attributes.position;
        for (var j = 0; j < pos.count; j++)
          skirtBase.push([pos.getX(j), pos.getY(j), pos.getZ(j)]);
      })();
      /* sheer overskirt: a train behind, two panels in front */
      var sheer = rimify(new THREE.MeshStandardMaterial({ color: 0x8fa4cc, roughness: .42,
        transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }),
        0xa89af0, .32, 3);
      var overskirt = clothSheet(.52, .98, 18, 22, sheer,
        function (u, v) {
          var wdt = .24 + v * .52;
          return [(u - .5) * wdt, -v * .99,
                  -.118 - v * .31 + Math.pow(Math.abs(u - .5) * 2, 2) * .13
                  + Math.sin(u * Math.PI * 6) * .016 * v];
        });
      overskirt.position.y = 1.03; overskirt.renderOrder = 2; root.add(overskirt);
      var panels = [-1, 1].map(function (s) {
        var panel = clothSheet(.34, .9, 14, 20, sheer, function (u, v) {
          var wdt = .09 + v * .3;
          return [s * (.05 + v * .115) + (u - .5) * wdt, -v * .93,
                  .128 + v * .285 - Math.pow(Math.abs(u - .5) * 2, 2) * .075
                  + Math.sin(u * Math.PI * 5 + s) * .013 * v];
        });
        panel.position.y = 1.03; panel.renderOrder = 2; root.add(panel); return panel;
      });
      var head = makeHead({
        skin: 0xf4cba8, jaw: .56, rim: 0x8a7fe0, scale: 1.13, fill: 0xd2d4f6,
        face: { seed: 131, eyeW: 101, eyeH: 97, irisR: 34, iris: "#7a38d8", irisDark: "#280a54",
          irisLight: "#dcbcff", lash: "#140c20", lashW: 14, wing: 9, lashes: true,
          browCol: "#2c3248", browW: 10.5, lip: "#96384a", lipSoft: "rgba(212,120,136,.78)",
          blush: "rgba(216,130,142,.42)", shadow: "rgba(96,76,140,.16)", mouthS: .9,
          skinHi: "250,218,190", skinRGB: "243,197,162", skinShade: "208,156,126" }
      });
      head.group.position.y = .565; torso.add(head.group);
      head.group.add(hairCap(hairMat, -.57, 1.65));
      /* long silver hair: painted fall held behind the shoulders,
         sculpted locks over it — nothing pale across the face */
      var hairFall = clothSheet(.37, .9, 18, 26,
        rimify(new THREE.MeshStandardMaterial({
          map: hairTexOf("#242b42", "#4e5772", "#aeb8d0", 131, null, "rgba(232,238,254,.46)"),
          transparent: true, alphaTest: .14, roughness: .4, side: THREE.DoubleSide }),
          0x8a7ad8, .36, 3.3),
        function (u, v) {
          var wdt = .205 + Math.sin(Math.min(v * 1.5, 1) * Math.PI * .5) * .15 - v * v * .05;
          return [(u - .5) * wdt, -v * .92,
                  -.128 - Math.sin(v * Math.PI * .8) * .07 + Math.pow(Math.abs(u - .5) * 2, 2.4) * .065];
        });
      hairFall.position.y = .325; head.group.add(hairFall);
      var locks = longHair(head.group, hairMat, { seed: 131, back: 11, len: .92, w: .082 });
      /* centre-parted fringe, swept up and to both sides so the whole
         forehead and both brows stay clear */
      [-1, 1].forEach(function (s) {
        [[.014, .362, .08, .34, -1, .44, .092, .05], [.046, .36, .078, .68, -1, .42, .108, .057],
         [.078, .35, .066, .82, -1, .32, .126, .056], [.102, .332, .044, .95, -1, .18, .132, .05]
        ].forEach(function (q) {
          head.group.add(clump(hairMat, new THREE.Vector3(s * q[0], q[1], q[2]),
            new THREE.Vector3(s * q[3], q[4], q[5]), q[6], q[7], .14));
        });
        /* a silver hair ornament above each ear */
        var pin = ball(.014, silver, 1, 1, .6);
        pin.position.set(s * .118, .3, .045); head.group.add(pin);
        var pinGem = M(new THREE.OctahedronGeometry(.013),
          std(0x4f8fe8, .1, { emissive: 0x1a4f9e, emissiveIntensity: 1.3 }), s * .122, .272, .05);
        pinGem.scale.set(.7, 1.4, .7); head.group.add(pinGem);
      });
      /* silver circlet and the blue gem */
      var circlet = M(new THREE.TorusGeometry(.126, .0055, 6, 40), silver, 0, .298, -.006);
      circlet.rotation.x = Math.PI / 2 - .34; circlet.scale.set(.96, 1.03, 1); head.group.add(circlet);
      var browGem = M(new THREE.OctahedronGeometry(.017),
        std(0x4f8fe8, .1, { emissive: 0x1a4f9e, emissiveIntensity: 1.5 }), 0, .312, .112);
      browGem.scale.set(.75, 1.35, .5); head.group.add(browGem);
      var chain = M(new THREE.TorusGeometry(.072, .0035, 6, 32), silver, 0, .552, .016);
      chain.rotation.x = Math.PI / 2 - .46; torso.add(chain);
      var gemMat = std(0x3f7fe0, .1, { metalness: .25, emissive: 0x174a9e, emissiveIntensity: 1.3 });
      var setting = M(new THREE.TorusGeometry(.028, .005, 6, 22), silver, 0, .482, .12);
      torso.add(setting);
      var gem = M(new THREE.OctahedronGeometry(.026), gemMat, 0, .48, .126);
      gem.scale.set(.78, 1.4, .55); torso.add(gem);
      var gemGlow = glowSprite(0x4f8fe8, .24, .24, .3);
      gemGlow.position.set(0, .48, .15); torso.add(gemGlow);
      var armOpts = { shoulderW: .178, sleeve: sleeve, forearm: head.skin, skin: head.skin,
        r1: .05, r2: .037, r3: .034, r4: .024, capR: .066, slim: true,
        cuff: sleeve, cuffTrim: silver, band: silver, bracelet: silver };
      var armR = makeArm(-1, armOpts), armL = makeArm(1, armOpts);
      torso.add(armR.sh); torso.add(armL.sh);
      var legOpts = { hipW: .082, thigh: dressPlain, shin: head.skin,
        boot: cmat(0x2c3a5e, .45, {}, 0x8a7fe0, .2), bootTrim: silver, buckle: silver, heel: .072,
        r1: .073, r2: .049, r3: .046, r4: .032 };
      var legR = makeLeg(-1, legOpts), legL = makeLeg(1, legOpts);
      root.add(legR.hip); root.add(legL.hip);
      return { root: root, torso: torso, chest: chest, head: head, hairFall: hairFall, locks: locks,
        skirt: skirt, skirtBase: skirtBase, overskirt: overskirt, panels: panels,
        gemGlow: gemGlow, gemMat: gemMat,
        armR: armR, armL: armL, legR: legR, legL: legL,
        pool: contactPool(0x9db4dc, 1.1, .3) };
    })();
    elara.root.scale.setScalar(CHAR.elara.rootScale);

    /* ---------------- LUCIEN ----------------
       long straight white hair · golden eyes · black royal mage coat
       with high collar, mantle and tails · purple gem · violet aura */
    var lucien = (function () {
      var root = new THREE.Group(); scene.add(root);
      var coat = cmat(0xffffff, .66, { map: coatTex }, 0x7c5fe0, .18);
      var coatPlain = cmat(0x1b1f33, .64, { side: THREE.DoubleSide }, 0x7c5fe0, .2);
      var sleeve = cmat(0xffffff, .66, { map: sleeveLucienTex }, 0x7c5fe0, .18);
      var violet = cmat(0x2a1650, .58,
        { side: THREE.DoubleSide, emissive: 0x140830, emissiveIntensity: .45 }, 0x8a5fe0, .22);
      var silver = rimify(std(0xc9d4ec, .2, { metalness: .94 }), 0x9a8ae8, .2);
      var darkSilver = rimify(std(0x59637e, .42, { metalness: .78, side: THREE.DoubleSide }), 0x8a6fe8, .2);
      /* white hair kept cool and grey in shadow, a full tone away
         from his warm pale face */
      var hairMat = rimify(new THREE.MeshStandardMaterial({
        map: hairTexOf("#2a3045", "#5f677c", "#c6cde0", 198, "#687084", "rgba(240,244,254,.52)"),
        roughness: .32, side: THREE.DoubleSide }), 0x8a6fd8, .42, 3.3);
      var torso = new THREE.Group(); torso.position.y = .99; root.add(torso);
      /* tall and imposing: wide shoulders drawn to a narrow waist */
      var chestGeo = sculpt(lathe([[.19, -.06], [.164, .06], [.17, .18], [.198, .32], [.22, .44],
                           [.214, .5], [.166, .565], [.09, .6], [.072, .615]], 40, Math.PI),
        function (x, y, z) {
          if (z > 0) z += .012 * Math.exp(-Math.pow((y - .42) / .1, 2)) * Math.pow(z / .21, 2);
          return [x, y, z];
        });
      var chest = M(chestGeo, coat);
      chest.scale.set(1.05, 1, .74); torso.add(chest);
      /* the long coat, folded, open at the front over violet lining */
      var coatProfile = [];
      for (var i = 0; i <= 16; i++) {
        var v = i / 16;
        coatProfile.push([.182 + Math.pow(v, 1.6) * .175 + .02 * Math.sin(Math.min(v * 2.4, 1) * Math.PI * .5),
          1.02 - v * .96]);
      }
      var coatGeo = foldGeo(lathe(coatProfile.reverse(), 60, .58, Math.PI * 2 - 1.16),
        1.02, .96, 13, .042, 4.6);
      var coatSkirt = new THREE.Mesh(coatGeo, coatPlain);
      coatSkirt.scale.set(1.05, 1, .82); coatSkirt.castShadow = true; coatSkirt.receiveShadow = true;
      root.add(coatSkirt);
      var lining = new THREE.Mesh(coatGeo, violet);
      lining.scale.set(1.032, .998, .802); root.add(lining);
      var coatBase = [];
      (function () {
        var pos = coatGeo.attributes.position;
        for (var j = 0; j < pos.count; j++) coatBase.push([pos.getX(j), pos.getY(j), pos.getZ(j)]);
      })();
      [-1, 1].forEach(function (s) { /* violet trim and silver edge down the fronts */
        [.011, .005].forEach(function (rad, ti) {
          var pts = [];
          for (var k = 0; k <= 8; k++) {
            var vv = k / 8, rr = .188 + Math.pow(vv, 1.6) * .175;
            pts.push(new THREE.Vector3(
              s * Math.sin(.58 + ti * .07) * rr * 1.05, 1.02 - vv * .96,
              Math.cos(.58 + ti * .07) * rr * .82));
          }
          root.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, rad, 7),
            ti ? silver : std(0x5b359e, .42, { emissive: 0x2a1260, emissiveIntensity: 1 })));
        });
      });
      /* coat tails behind, split and flowing */
      var tails = [-1, 1].map(function (s) {
        var tail = clothSheet(.3, .95, 12, 20, coatPlain, function (u, v) {
          var wdt = .15 + v * .13;
          return [s * (.075 + v * .06) + (u - .5) * wdt, -v * .96,
                  -.152 - v * .17 + Math.pow(Math.abs(u - .5) * 2, 2) * .05
                  + Math.sin(u * Math.PI * 4 + s) * .014 * v];
        });
        tail.position.y = 1.01; root.add(tail); return tail;
      });
      /* shoulder mantle over the coat, violet at the edge */
      var mantle = M(foldGeo(lathe([[.268, .36], [.258, .45], [.215, .545], [.135, .6], [.092, .622]],
        40, .66, Math.PI * 2 - 1.32), .622, .27, 12, .032, 2.2), coatPlain);
      mantle.scale.set(1.06, 1, .84); torso.add(mantle);
      /* high mage collar, flared, lined in violet */
      var collar = M(new THREE.CylinderGeometry(.158, .102, .25, 28, 1, true, .72, Math.PI * 2 - 1.44),
        coatPlain, 0, .645, -.022);
      collar.scale.z = .86; torso.add(collar);
      var collarIn = M(new THREE.CylinderGeometry(.152, .098, .244, 28, 1, true, .72, Math.PI * 2 - 1.44),
        violet, 0, .645, -.022);
      collarIn.scale.z = .86; torso.add(collarIn);
      [-1, 1].forEach(function (s) { /* silver points at the collar tips */
        var spikeM = M(new THREE.ConeGeometry(.012, .07, 8), silver, s * .104, .775, .062);
        spikeM.rotation.z = s * -.3; torso.add(spikeM);
      });
      var sash = M(lathe([[.19, .02], [.188, .07], [.182, .115]], 34), cmat(0x1e1436, .6, {}, 0x7c5fe0, .2));
      sash.scale.set(1.05, 1, .77); torso.add(sash);
      var sashGem = M(new THREE.OctahedronGeometry(.028),
        std(0x7c3fe0, .12, { emissive: 0x3d149e, emissiveIntensity: 1.3 }), 0, .07, .148);
      sashGem.scale.set(1.2, .85, .5); torso.add(sashGem);
      /* the purple chest gem in its silver setting */
      var gemMat = std(0x7c3fe0, .1, { metalness: .25, emissive: 0x3d149e, emissiveIntensity: 1.7 });
      var setting = M(new THREE.TorusGeometry(.052, .008, 8, 28), silver, 0, .44, .15);
      torso.add(setting);
      var setting2 = M(new THREE.TorusGeometry(.064, .004, 6, 28), silver, 0, .44, .146);
      torso.add(setting2);
      var gem = M(new THREE.OctahedronGeometry(.044), gemMat, 0, .44, .158);
      gem.scale.set(.82, 1.32, .6); torso.add(gem);
      [-1, 1].forEach(function (s) {
        var wing = M(new THREE.ConeGeometry(.015, .14, 8), silver, s * .105, .478, .13);
        wing.rotation.z = s * 1.18; wing.rotation.y = s * .4; torso.add(wing);
        var wing2 = M(new THREE.ConeGeometry(.011, .1, 8), silver, s * .095, .432, .136);
        wing2.rotation.z = s * 1.35; wing2.rotation.y = s * .4; torso.add(wing2);
        var drop = M(new THREE.OctahedronGeometry(.017), gemMat, s * .056, .34, .152);
        drop.scale.set(.75, 1.45, .55); torso.add(drop);
        var chain = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
          new THREE.Vector3(s * .05, .47, .15), new THREE.Vector3(s * .12, .52, .122),
          new THREE.Vector3(s * .17, .545, .07)]), 12, .0035, 6), silver);
        torso.add(chain);
      });
      var gemGlow = glowSprite(0x8a5fe0, .44, .44, .5);
      gemGlow.position.set(0, .44, .2); torso.add(gemGlow);
      var head = makeHead({
        skin: 0xf0c39c, jaw: .48, rim: 0x8a6fe8, scale: 1.09, fill: 0xd6ccf2,
        face: { seed: 197, eyeW: 97, eyeH: 85, irisR: 34, iris: "#eda812", irisDark: "#573200",
          irisLight: "#ffe694", lash: "#160e18", lashW: 13, wing: 13, browCol: "#343b53", browW: 11,
          lip: "#703a36", lipSoft: "rgba(190,118,110,.7)", blush: "rgba(198,128,112,.26)",
          shadow: "rgba(80,66,120,.16)", mouthS: .96,
          skinHi: "248,212,180", skinRGB: "238,190,150", skinShade: "202,148,116" }
      });
      head.group.position.y = .585; torso.add(head.group);
      head.group.add(hairCap(hairMat, -.57, 1.65));
      var hairFall = clothSheet(.35, .86, 18, 24,
        rimify(new THREE.MeshStandardMaterial({
          map: hairTexOf("#2a3045", "#5f677c", "#c6cde0", 197, null, "rgba(240,244,254,.48)"),
          transparent: true, alphaTest: .14, roughness: .38, side: THREE.DoubleSide }),
          0x8a6fd8, .38, 3.3),
        function (u, v) {
          var wdt = .2 + Math.sin(Math.min(v * 1.5, 1) * Math.PI * .5) * .13 - v * v * .04;
          return [(u - .5) * wdt, -v * .88,
                  -.13 - Math.sin(v * Math.PI * .8) * .065 + Math.pow(Math.abs(u - .5) * 2, 2.4) * .06];
        });
      hairFall.position.y = .33; head.group.add(hairFall);
      var locks = longHair(head.group, hairMat, { seed: 197, back: 11, len: .88, w: .076 });
      /* centre-parted fringe in sharp points, parted clear of the
         golden eyes and both brows */
      [-1, 1].forEach(function (s) {
        [[.013, .366, .08, .38, -1, .44, .1, .045], [.044, .364, .078, .78, -1, .42, .112, .049],
         [.076, .354, .066, .9, -1, .32, .126, .048], [.101, .336, .044, 1.05, -1, .18, .126, .044]
        ].forEach(function (q) {
          head.group.add(clump(hairMat, new THREE.Vector3(s * q[0], q[1], q[2]),
            new THREE.Vector3(s * q[3], q[4], q[5]), q[6], q[7], .1));
        });
      });
      var circlet = M(new THREE.TorusGeometry(.127, .005, 6, 40), silver, 0, .306, -.006);
      circlet.rotation.x = Math.PI / 2 - .32; circlet.scale.set(.96, 1.03, 1); head.group.add(circlet);
      var browGem = M(new THREE.OctahedronGeometry(.016), gemMat, 0, .32, .112);
      browGem.scale.set(.75, 1.4, .5); head.group.add(browGem);
      var armOpts = { shoulderW: .218, sleeve: sleeve, forearm: sleeve, skin: head.skin,
        r1: .065, r2: .047, r3: .046, r4: .031, capR: .082, slim: true };
      var armR = makeArm(-1, armOpts), armL = makeArm(1, armOpts);
      torso.add(armR.sh); torso.add(armL.sh);
      [[armR, -1], [armL, 1]].forEach(function (pair) { /* layered pauldrons, violet cuffs */
        var a = pair[0], s = pair[1];
        [[.082, .03, 0, 1.18], [.084, -.006, .62, .62], [.082, -.042, 1.05, .5]].forEach(function (q, li) {
          var lame = M(new THREE.SphereGeometry(q[0], 26, 12, 0, Math.PI * 2, q[2], q[3]),
            li === 1 ? silver : darkSilver, s * .014, q[1], 0);
          lame.scale.set(1.06, .68, 1.06); lame.rotation.z = s * .14; a.sh.add(lame);
        });
        var pg = M(new THREE.OctahedronGeometry(.021), gemMat, s * .092, .045, .02);
        pg.scale.set(.7, 1.25, .7); a.sh.add(pg);
        var cuff = M(lathe([[.07, -.285], [.062, -.25], [.052, -.205], [.05, -.17]], 20), violet);
        cuff.scale.z = .92; a.el.add(cuff);
        var trim = M(new THREE.TorusGeometry(.069, .0055, 6, 22), silver, 0, -.282, 0);
        trim.rotation.x = Math.PI / 2; trim.scale.set(1, .92, 1); a.el.add(trim);
      });
      var palmGlow = glowSprite(0x9a68f0, .46, .46, 0);
      palmGlow.position.set(0, -.08, .05); armR.wr.add(palmGlow);
      var legMat = cmat(0xffffff, .85, { map: legLucienTex }, 0x7c5fe0, .18);
      var legOpts = { hipW: .1, thigh: legMat, shin: legMat,
        boot: cmat(0x171423, .4, {}, 0x7c5fe0, .2), bootTrim: violet, buckle: silver,
        r1: .085, r2: .056, r3: .053, r4: .037 };
      var legR = makeLeg(-1, legOpts), legL = makeLeg(1, legOpts);
      root.add(legR.hip); root.add(legL.hip);
      /* the aura: halo, rim light, rising particles */
      var aura = glowSprite(0x6d3fd0, 2.1, 3.0, .3);
      aura.position.set(0, 1.05, -.22); root.add(aura);
      var auraCore = glowSprite(0x9a68f0, 1.15, 2.0, .26);
      auraCore.position.set(0, 1.0, -.14); root.add(auraCore);
      var rim = new THREE.PointLight(0x8a5fe0, 6, 6.5, 2);
      rim.position.set(.25, 1.5, -.65); root.add(rim);
      var palmLight = new THREE.PointLight(0x9a68f0, 0, 2.6, 2);
      armR.wr.add(palmLight);
      var pr = rng(1200), pBase = [];
      for (var i = 0; i < 170; i++) pBase.push({ a: pr() * 6.28, rad: .22 + pr() * .62,
        h: pr(), sp: .1 + pr() * .22, sw: pr() * 6.28 });
      var pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(170 * 3), 3));
      var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xb18cff,
        size: .05, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending }));
      particles.frustumCulled = false; root.add(particles);
      root.scale.setScalar(CHAR.lucien.rootScale);
      return { root: root, torso: torso, chest: chest, head: head, hairFall: hairFall, locks: locks,
        coatSkirt: coatSkirt, coatBase: coatBase, lining: lining, tails: tails,
        gemGlow: gemGlow, gemMat: gemMat,
        armR: armR, armL: armL, legR: legR, legL: legL, aura: aura, auraCore: auraCore, rim: rim,
        palmGlow: palmGlow, palmLight: palmLight, particles: particles, pBase: pBase,
        pool: contactPool(0x7c4fe0, 1.15, .42) };
    })();

    /* ---------------- MIRA ----------------
       short auburn hair · green eyes · weathered dark-green travel
       cloak over a practical tunic · amber lantern in her left hand,
       modest amber binding charm at her throat. Amber is Mira's only.
       Hood up for the stranger beat, lowered at the reveal. */
    var mira = (function () {
      var root = new THREE.Group(); scene.add(root);
      var cloakMat = cmat(0x1f3826, .92, { side: THREE.DoubleSide }, 0xd8a04a, .16);
      var cloakDark = cmat(0x223a28, .9, { side: THREE.DoubleSide }, 0xd8a04a, .14);
      var tunic = cmat(0x4a4230, .86, {}, 0xd8a04a, .14);
      var leather = cmat(0x3d2c1c, .58, {}, 0xd8a04a, .16);
      var trouser = cmat(0x2c2f33, .9, {}, 0xd8a04a, .14);
      var hairMat = rimify(new THREE.MeshStandardMaterial({
        map: hairTexOf("#2a1408", "#6d3418", "#b06a34", 231, "#4a2410", "rgba(255,196,140,.5)"),
        roughness: .42, side: THREE.DoubleSide }), 0xd88a4a, .42, 3.3);
      var torso = new THREE.Group(); torso.position.y = .97; root.add(torso);
      var chestGeo = sculpt(lathe([[.168, -.1], [.15, -.02], [.128, .08], [.132, .18], [.158, .3],
                           [.172, .4], [.168, .47], [.128, .54], [.082, .585], [.066, .6]], 40, Math.PI),
        function (x, y, z) {
          if (z > 0) z += .024 * Math.exp(-Math.pow((y - .38) / .085, 2)) * Math.pow(z / .17, 2)
                        * (1 - .38 * Math.exp(-Math.pow(x / .032, 2)));
          return [x, y, z];
        });
      var chest = M(chestGeo, tunic);
      chest.scale.set(1.02, 1, .74); torso.add(chest);
      var belt = M(lathe([[.152, .01], [.15, .05], [.146, .09]], 32), leather);
      belt.scale.set(1.02, 1, .76); torso.add(belt);
      var buckle = M(new THREE.RoundedBoxGeometry(.06, .045, .014, 2, .005),
        std(0x9a7c44, .35, { metalness: .85 }), 0, .05, .118);
      torso.add(buckle);
      var pouch = M(new THREE.RoundedBoxGeometry(.1, .12, .05, 2, .02), leather, .16, -.03, .04);
      pouch.rotation.z = -.1; torso.add(pouch);
      /* weathered green cloak, torn hem, over both shoulders */
      var cloak = clothSheet(.68, 1.02, 22, 24, cloakMat, function (u, v) {
        var wdt = .56 + v * .52;
        var px = (u - .5) * wdt;
        var wrap = Math.pow(Math.abs(u - .5) * 2, 2.2);
        return [px, -v * 1.02 + Math.sin(u * Math.PI) * .015,
                -.145 - Math.sin(v * Math.PI * .72) * .075 + wrap * (.16 - v * .045)
                + Math.sin(u * Math.PI * 7 + 2.2) * .018 * v];
      });
      cloak.position.y = .57; torso.add(cloak);
      var capelet = M(foldGeo(lathe([[.238, .33], [.228, .42], [.192, .51], [.122, .58], [.084, .605]],
        36, .58, Math.PI * 2 - 1.16), .605, .28, 11, .032, 1.7), cloakDark);
      capelet.scale.set(1.05, 1, .82); torso.add(capelet);
      /* hood: raised over the hair in beat 10, thrown back after */
      var hood = new THREE.Group(); hood.position.set(0, .6, -.02); torso.add(hood);
      var hoodShell = M(new THREE.SphereGeometry(.185, 28, 20, 0, Math.PI * 2, 0, 2.25),
        cloakDark, 0, .1, -.035);
      hoodShell.scale.set(.98, 1.14, 1.05); hood.add(hoodShell);
      var hoodRim = M(new THREE.TorusGeometry(.152, .024, 10, 28), cloakMat, 0, .085, .028);
      hoodRim.rotation.x = .32; hoodRim.scale.set(.94, 1.12, 1); hood.add(hoodRim);
      var hoodPoint = M(new THREE.ConeGeometry(.085, .3, 14), cloakDark, 0, .3, -.14);
      hoodPoint.rotation.x = .85; hood.add(hoodPoint);
      var clasp = ball(.024, std(0xb08d4f, .3, { metalness: .88 }), 1, 1, .55);
      clasp.position.set(-.1, .535, .108); torso.add(clasp);
      var clasp2 = ball(.018, std(0xb08d4f, .3, { metalness: .88 }), 1, 1, .55);
      clasp2.position.set(.104, .53, .1); torso.add(clasp2);
      /* amber binding charm on a cord — modest, warm, hers alone */
      var charmCord = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-.07, .56, .09), new THREE.Vector3(-.03, .47, .128),
        new THREE.Vector3(.03, .47, .128), new THREE.Vector3(.07, .56, .09)]), 16, .004, 6),
        leather);
      torso.add(charmCord);
      var charmMat = std(0xd88a2a, .18, { metalness: .25, emissive: 0x8a4a08, emissiveIntensity: .85 });
      var charm = M(new THREE.OctahedronGeometry(.03), charmMat, 0, .445, .132);
      charm.scale.set(.8, 1.35, .6); torso.add(charm);
      var charmRing = M(new THREE.TorusGeometry(.042, .005, 8, 24),
        std(0x9a7c44, .35, { metalness: .85 }), 0, .445, .128);
      torso.add(charmRing);
      var charmGlow = glowSprite(0xffb45e, .3, .3, .32);
      charmGlow.position.set(0, .445, .16); torso.add(charmGlow);
      var head = makeHead({
        skin: 0xeab48e, jaw: .54, rim: 0xd8a04a, scale: 1.11, fill: 0xf2d8b8,
        face: { seed: 231, eyeW: 99, eyeH: 92, irisR: 33, iris: "#2e7d4f", irisDark: "#0c2c1a",
          irisLight: "#9fe0b8", lash: "#180c08", lashW: 13, wing: 6, lashes: true,
          browCol: "#3a1c0c", browW: 11,
          lip: "#7d3a34", lipSoft: "rgba(190,110,100,.72)", blush: "rgba(196,116,92,.36)",
          shadow: "rgba(80,70,60,.15)", mouthS: .95,
          skinHi: "246,204,166", skinRGB: "234,176,138", skinShade: "196,138,104" }
      });
      head.group.position.y = .565; torso.add(head.group);
      head.group.add(hairCap(hairMat, -.55, 1.62));
      /* short auburn hair: cropped clumps, longer fringe swept aside,
         nape points — never veiling the green eyes */
      var hairG = new THREE.Group(); head.group.add(hairG);
      var r = rng(231);
      [[-.098, .326, .04, -.6, -1, .34, .085, .058], [-.07, .344, .066, -.34, -1, .46, .1, .064],
       [-.036, .354, .08, -.1, -1, .5, .09, .06], [.004, .356, .084, .16, -1, .5, .105, .066],
       [.042, .35, .08, .42, -1, .46, .095, .06], [.078, .338, .064, .66, -1, .36, .1, .058],
       [.104, .316, .036, .88, -1, .2, .09, .052], [-.112, .3, .018, -.9, -1, .14, .09, .052]
      ].forEach(function (s) {
        hairG.add(clump(hairMat, new THREE.Vector3(s[0], s[1], s[2]),
          new THREE.Vector3(s[3], s[4], s[5]), s[6], s[7], .14));
      });
      [[.55, 7, .075, .02], [.95, 9, .082, -.4], [1.3, 9, .078, -.8]
      ].forEach(function (ring, ri) {
        for (var i = 0; i < ring[1]; i++) {
          var th = ring[0] + (r() - .5) * .12;
          var ph = i / ring[1] * Math.PI * 2 + ri * .5 + (r() - .5) * .26;
          var d = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
          if (d.z > .22 && th > .72) continue;
          var from = new THREE.Vector3(d.x * .112, .2 + d.y * .13, -.014 + d.z * .12);
          var out = new THREE.Vector3(d.x * .6 + (r() - .5) * .24,
            ring[3] + (r() - .5) * .22, d.z * .6 - .4 - r() * .18);
          hairG.add(clump(hairMat, from, out, ring[2] * (.86 + r() * .32), .07 + r() * .014, .28));
        }
      });
      [-1, 1].forEach(function (s) {
        lockAt(hairG, hairMat, s * .118, .27, -.002, .13, .04, -.02, s * .1, .0, s * .35, s * .1);
        lockAt(hairG, hairMat, s * .072, .145, -.102, .12, .048, -.2, s * .12, .15, s * -.5, s * .15);
        lockAt(hairG, hairMat, s * .028, .13, -.118, .125, .05, -.22, s * .05, .18, 0, s * .06);
      });
      var armOpts = { shoulderW: .192, sleeve: cloakDark, forearm: tunic, skin: head.skin,
        r1: .058, r2: .042, r3: .04, r4: .028, capR: .07, slim: true,
        bracer: leather, strap: leather };
      var armR = makeArm(-1, armOpts), armL = makeArm(1, armOpts);
      torso.add(armR.sh); torso.add(armL.sh);
      /* the amber lantern, carried in her left hand all film:
         lit from her entrance, extinguished by her hand in beat 32 */
      var lantern = new THREE.Group();
      lantern.position.set(0, -.16, .03); armL.wr.add(lantern);
      var iron = std(0x2a2118, .42, { metalness: .8 });
      var handle = M(new THREE.TorusGeometry(.055, .007, 8, 20, Math.PI), iron, 0, .02, 0);
      lantern.add(handle);
      var lampCap = M(new THREE.ConeGeometry(.085, .07, 8), iron, 0, -.015, 0);
      lantern.add(lampCap);
      var lampGlass = M(new THREE.CylinderGeometry(.058, .068, .15, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffb45e, transparent: true, opacity: .34,
          side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
        0, -.125, 0);
      lantern.add(lampGlass);
      [-1, 1].forEach(function (s) {
        box(lantern, .012, .17, .012, iron, s * .066, -.125, 0);
        box(lantern, .012, .17, .012, iron, 0, -.125, s * .066);
      });
      var lampBase = cyl(lantern, .075, .082, .025, iron, 0, -.21, 0, 10);
      var lampCore = ball(.042, std(0xffd9a0, .3, { emissive: 0xe89a3a, emissiveIntensity: 2.2 }), 1, 1.35, 1);
      lampCore.position.y = -.125; lantern.add(lampCore);
      var lampGlow = glowSprite(0xffb45e, 1.5, 1.5, .8);
      lampGlow.position.y = -.125; lantern.add(lampGlow);
      var lampLight = new THREE.PointLight(0xffb45e, 9, 8, 2);
      lampLight.position.y = -.1; lantern.add(lampLight);
      var legOpts = { hipW: .09, thigh: trouser, shin: trouser, boot: leather, bootTrim: leather,
        r1: .08, r2: .053, r3: .05, r4: .035 };
      var legR = makeLeg(-1, legOpts), legL = makeLeg(1, legOpts);
      root.add(legR.hip); root.add(legL.hip);
      var hips = M(lathe([[.14, .82], [.164, .9], [.168, .965], [.158, 1.02]], 32), trouser);
      hips.scale.set(1.02, 1, .76); root.add(hips);
      root.scale.setScalar(.985);
      return { root: root, torso: torso, chest: chest, head: head, hairG: hairG, cloak: cloak,
        hood: hood, charm: charm, charmMat: charmMat, charmGlow: charmGlow,
        lantern: lantern, lampCore: lampCore, lampGlow: lampGlow, lampLight: lampLight,
        lampGlass: lampGlass,
        armR: armR, armL: armL, legR: legR, legL: legL,
        pool: contactPool(0xd8a04a, .95, .2) };
    })();


    /* ---------------- AUREL ----------------
       elderly woman · pale hair braided back · ash-grey robes ·
       worn crescent token · NO aura, no glowing eyes, human. */
    var aurel = (function () {
      var root = new THREE.Group(); scene.add(root);
      var robeMat = cmat(0x5a5e66, .94, { side: THREE.DoubleSide }, 0xb8c4d8, .12);
      var robeDark = cmat(0x43464e, .94, { side: THREE.DoubleSide }, 0xb8c4d8, .1);
      var innerMat = cmat(0x6e6a60, .92, {}, 0xb8c4d8, .1);
      var leather = cmat(0x3d3226, .7, {}, 0xb8c4d8, .1);
      var hairMat = rimify(new THREE.MeshStandardMaterial({
        map: hairTexOf("#8a8d94", "#c9ccd2", "#f0f1f4", 317, "#a8abb2", "rgba(255,255,255,.45)"),
        roughness: .55, side: THREE.DoubleSide }), 0xd8dee8, .35, 3.3);
      var torso = new THREE.Group(); torso.position.y = .94; root.add(torso);
      var chest = M(lathe([[.17,-.1],[.155,-.02],[.135,.08],[.14,.18],[.165,.3],[.175,.4],[.17,.47],[.13,.54],[.085,.585],[.068,.6]],40,Math.PI), innerMat);
      chest.scale.set(1.02,1,.74); torso.add(chest);
      var belt = M(lathe([[.155,.0],[.153,.045],[.15,.09]],32), leather);
      belt.scale.set(1.02,1,.76); torso.add(belt);
      /* long ash robe skirt to the ankles */
      var skirt = M(foldGeo(lathe([[.23,-.88],[.21,-.6],[.185,-.3],[.165,-.05],[.155,.06]],36), .06, .94, 13, .03, 2.2), robeMat);
      skirt.scale.set(1.02,1,.8); torso.add(skirt);
      var cloak = clothSheet(.66, 1.0, 22, 24, robeDark, function (u,v) {
        var wdt=.54+v*.5, px=(u-.5)*wdt, wrap=Math.pow(Math.abs(u-.5)*2,2.2);
        return [px,-v*1.0+Math.sin(u*Math.PI)*.015,-.145-Math.sin(v*Math.PI*.72)*.07+wrap*(.16-v*.045)+Math.sin(u*Math.PI*7+1.4)*.016*v];
      });
      cloak.position.y=.57; torso.add(cloak);
      var capelet = M(foldGeo(lathe([[.24,.32],[.23,.42],[.195,.51],[.125,.58],[.086,.605]],36,.58,Math.PI*2-1.16),.605,.28,11,.03,1.9), robeDark);
      capelet.scale.set(1.05,1,.82); torso.add(capelet);
      /* worn crescent token on a cord — plain metal, never glows */
      var cord = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-.07,.56,.09),new THREE.Vector3(-.03,.46,.13),
        new THREE.Vector3(.03,.46,.13),new THREE.Vector3(.07,.56,.09)]),16,.004,6), leather);
      torso.add(cord);
      var tokenMat = std(0x9a8a68,.45,{metalness:.75});
      var token = M(new THREE.TorusGeometry(.045,.011,8,28,4.2), tokenMat, 0,.425,.135);
      token.rotation.z=2.35; torso.add(token);
      var head = makeHead({
        skin: 0xe2b294, jaw: .5, rim: 0xc8d2e2, scale: 1.08, fill: 0xe8dcc8,
        face: { seed: 317, eyeW: 96, eyeH: 88, irisR: 31, iris: "#5a6a72", irisDark: "#1c262c",
          irisLight: "#c8d8de", lash: "#3a3630", lashW: 10, wing: 4, lashes: true,
          browCol: "#8a8d94", browW: 10,
          lip: "#8a5a52", lipSoft: "rgba(180,120,110,.65)", blush: "rgba(190,140,120,.28)",
          shadow: "rgba(90,80,70,.2)", mouthS: .92,
          skinHi: "240,205,175", skinRGB: "226,178,148", skinShade: "188,140,112" }
      });
      head.group.position.y=.565; torso.add(head.group);
      head.group.add(hairCap(hairMat,-.55,1.62));
      var hairG = new THREE.Group(); head.group.add(hairG);
      /* pale hair drawn back into a single braid down her back */
      for (var bi=0; bi<9; bi++) {
        var bb = ball(.042-bi*.0025, hairMat, 1, .82, 1);
        bb.position.set((bi%2? .016:-.016), .30-bi*.075, -.125-bi*.012);
        hairG.add(bb);
      }
      var braidTie = M(new THREE.TorusGeometry(.03,.008,6,16), leather, 0,-.32,-.235);
      braidTie.rotation.x=.4; hairG.add(braidTie);
      [-1,1].forEach(function(s){
        lockAt(hairG,hairMat,s*.115,.28,-.01,.14,.042,-.03,s*.08,0,s*.3,s*.08);
        lockAt(hairG,hairMat,s*.07,.16,-.1,.13,.05,-.2,s*.1,.15,s*-.45,s*.12);
      });
      var armOpts={shoulderW:.19,sleeve:robeDark,forearm:robeMat,skin:head.skin,
        r1:.062,r2:.046,r3:.04,r4:.027,capR:.072,slim:true,bracer:leather,strap:leather};
      var armR=makeArm(-1,armOpts), armL=makeArm(1,armOpts);
      torso.add(armR.sh); torso.add(armL.sh);
      var legOpts={hipW:.09,thigh:robeDark,shin:robeDark,boot:leather,bootTrim:leather,
        r1:.078,r2:.052,r3:.05,r4:.035};
      var legR=makeLeg(-1,legOpts), legL=makeLeg(1,legOpts);
      root.add(legR.hip); root.add(legL.hip);
      var hips=M(lathe([[.14,.8],[.165,.88],[.17,.95],[.16,1.0]],32),robeDark);
      hips.scale.set(1.02,1,.76); root.add(hips);
      root.scale.setScalar(.96);
      return { root:root, torso:torso, chest:chest, head:head, hairG:hairG, cloak:cloak,
        token:token, armR:armR, armL:armL, legR:legR, legL:legL,
        pool:contactPool(0xb8c4d8,.95,.16) };
    })();

    /* Kael's crescent birthmark: faint dark pigment on the left wrist.
       It NEVER glows — no emissive, no light, no sprite. Pale light in
       beat 34 merely reveals what was always there. */
    var birthmark = (function () {
      var mat = new THREE.MeshBasicMaterial({ color: 0x4a2c20, transparent: true,
        opacity: .38, depthWrite: false });
      var m = new THREE.Mesh(new THREE.TorusGeometry(.026, .0075, 8, 24, 4.1), mat);
      m.position.set(0, -.055, .038);
      m.rotation.set(.5, 0, 2.35);
      m.renderOrder = 4;
      kael.armL.wr.add(m);
      return m;
    })();

    /* =====================================================================
       THE SHOT — the 2D acting tracks driving the 3D rigs, one continuous
       camera move, deterministic storm (same frame = same rain)
       ===================================================================== */
    var KAEL_X = -.88, ELARA_X = .48, LUCIEN_X = 1.46, LUCIEN_Z = -.52;
    function waveSkirt(mesh, base, f, topY, len, amp, swingX, swingZ, phase) {
      var pos = mesh.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var b = base[i], v = clamp((topY - b[1]) / len, 0, 1);
        var ang = Math.atan2(b[0], b[2]);
        var wave = Math.sin(ang * 9 + phase + f * .22) * amp * v
                 + Math.sin(ang * 5 - f * .31 + phase) * amp * .7 * v * v;
        var rad = Math.hypot(b[0], b[2]) || 1;
        pos.setXYZ(i,
          b[0] + b[0] / rad * wave + swingX * v * v + Math.sin(f * .31 + phase) * .014 * v * v,
          b[1] + Math.abs(Math.sin(ang * 9 + f * .22)) * .012 * v * v,
          b[2] + b[2] / rad * wave + swingZ * v * v);
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
    function swayLocks(locks, f, trail, phase) {
      locks.forEach(function (g, i) {
        g.rotation.z = g.userData.rz + Math.sin(f * .31 + phase - i * .8) * .055 + trail * (i % 2 ? -.6 : .6);
        g.rotation.x = g.userData.rx + Math.cos(f * .27 + phase - i * .6) * .045 + Math.abs(trail) * .8;
      });
    }
    function flatFoot(leg, heel) {
      leg.ankle.rotation.x = -(leg.hip.rotation.x + leg.knee.rotation.x) + (heel || 0);
    }

    function poseKael(f, st) {
      kael.root.position.set(KAEL_X + st.x * PX, (st.stepLift * 5 - st.stepSettle) * PX, 0);
      kael.root.rotation.y = K(f, [[1, 47], [48, 51], [96, 49], [120, 45], [180, 49], [240, 46]]) * DEG;
      kael.pool.position.set(kael.root.position.x, 0, .05);
      kael.torso.rotation.x = .035 + st.lean * 1.55;
      kael.torso.rotation.y = K(f, [[1, 4], [72, 8], [120, 2], [216, 8], [240, 3]]) * DEG;
      kael.torso.rotation.z = K(f, [[1, 0], [110, 0], [120, .035], [200, 0], [240, .045]]);
      kael.chest.scale.set(1.04 + st.breath * .011, 1, .73 + st.breath * .022);
      var hg = kael.head.group;
      hg.rotation.x = st.head * 1.3 + .02;
      /* cheated three-quarter to camera, the way a drawn film stages
         it: body and gaze stay on Elara, the face still acts */
      hg.rotation.y = K(f, [[1, -15], [28, -12], [96, -10], [112, -14], [120, -15], [150, -11], [216, -12], [240, -14]]) * DEG;
      hg.rotation.z = K(f, [[1, .02], [72, 0], [120, .09], [200, .02], [240, .1]]);
      kael.hairG.rotation.z = Math.sin(f * .31 - .5) * .018;
      waveCloth(kael.cloak, f, .05, Math.sin(f * .13 + 1.7) * .03, 0, .012);
      /* the reaching arm, solved from the boarded wrist track */
      var aR = kael.armR;
      aR.sh.position.y = .495 - st.shoulder * PX * .72;
      aR.sh.rotation.y = 30 * DEG;
      aR.sh.rotation.z = -K(f, [[1, .14], [58, .05], [120, .1], [212, .04], [240, .1]]);
      poseLimb(aR.sh, aR.el, (st.wx - 16) * PX + .035, (st.wy + 434 - st.shoulder) * PX, .285, .265, false);
      aR.wr.rotation.x = K(f, [[1, .05], [48, -.12], [60, -.38], [103, -.32], [114, .34], [120, .56],
                               [182, .5], [212, -.34], [220, -.28], [240, .3]]);
      aR.wr.rotation.z = K(f, [[1, 0], [60, -.14], [120, .08], [216, -.14], [240, .05]]);
      poseHand(aR.hand, st.curl, st.spread);
      kael.palmGlow.material.opacity = 0; kael.palmGlow.visible = false; /* no magic ever */
      var aL = kael.armL;
      aL.sh.rotation.y = -8 * DEG; aL.sh.rotation.z = .15;
      poseLimb(aL.sh, aL.el, .015 + Math.sin(f * .2) * .012 - st.stepLift * .05, .505, .285, .265, false);
      aL.wr.rotation.x = .12;
      poseHand(aL.hand, .58, .18);
      /* planted all film, except one unsteady half-step */
      var stepZ = K(f, [[1, .165], [183, .165], [192, .23], [198, .295], [240, .295]]);
      kael.legR.hip.rotation.y = -6 * DEG; kael.legR.hip.rotation.z = -.05;
      poseLimb(kael.legR.hip, kael.legR.knee, stepZ, .878 - st.stepLift * .1, .45, .435, true);
      flatFoot(kael.legR, st.stepLift * .55);
      kael.legL.hip.rotation.y = 9 * DEG; kael.legL.hip.rotation.z = .06;
      poseLimb(kael.legL.hip, kael.legL.knee, -.185 - st.x * PX * .82, .878, .45, .435, true);
      flatFoot(kael.legL, K(f, [[1, 0], [190, 0], [200, .3], [240, .22]]));
      kael.head.face.draw({
        open: st.eyeWide * blink(f, [17, 84, 149, 232]),
        pupilX: st.pupilX, gazeY: st.gazeY, mouth: st.mouth, round: st.round,
        browLift: st.browLift, browKnit: st.browKnit,
        sad: K(f, [[1, .3], [72, .4], [110, 1], [240, 1]]),
        cheekDrop: f < 96 ? clamp(st.cheekDrop, 0, 1) : 0,
        tear: st.tear,
        chinDrop: f >= 158 && f <= 192 ? clamp((f - 158) / 30, 0, 1) : 0
      });
    }

    function poseElara(f, st) {
      var z = K(f, [[1, 0], [96, -.06], [213, -.06], [240, -.3]]);
      elara.root.position.set(ELARA_X + st.x * PX, -st.bob * PX, z);
      var bodyYaw = lerp(-45, 72, st.turnBody);
      elara.root.rotation.y = bodyYaw * DEG;
      elara.pool.position.set(elara.root.position.x, 0, z + .05);
      elara.torso.rotation.x = K(f, [[1, .015], [72, .015], [96, .075], [145, .01], [213, .015], [230, .065], [240, .025]]);
      elara.torso.rotation.y = K(f, [[1, -4], [72, -4], [96, 5], [132, 5], [152, -13], [205, -11], [224, 4], [240, 2]]) * DEG;
      elara.chest.scale.set(1.02 + Math.sin(f / FPS * Math.PI * 2 / 4.2) * .006, 1,
        .75 + Math.sin(f / FPS * Math.PI * 2 / 4.2) * .012);
      /* same turn, same timing, cheated toward camera: she still
         turns her back on him, but her cold face never leaves the film */
      var headAbs = lerp(-33, 50, st.turnHead);
      var hg = elara.head.group;
      hg.rotation.y = clamp(headAbs - bodyYaw, -72, 72) * DEG;
      hg.rotation.x = st.headTilt * 1.35 + .03 + (st.pain || 0) * .06;
      hg.rotation.z = K(f, [[1, -.02], [96, .02], [180, -.03], [216, .05], [240, -.02]]);
      var trail = st.hairTrail * PX;
      waveCloth(elara.hairFall, f, .038, -trail * .5, 2.1, trail * .16);
      swayLocks(elara.locks, f, trail * .55, 2.1);
      waveSkirt(elara.skirt, elara.skirtBase, f, 1.045, 1.015, .014,
        Math.sin(f * .17 + .6) * .012, -st.hemSwing * PX * .8, 1.3);
      waveCloth(elara.overskirt, f, .045, -st.hemSwing * PX * .4, 3.4, .02);
      elara.panels.forEach(function (panel, pi) {
        waveCloth(panel, f, .032, -st.hemSwing * PX * .3, 3.9 + pi * 1.6, .012);
      });
      elara.gemGlow.material.opacity = .24 + st.gem * .7;
      elara.gemMat.emissiveIntensity = 1.1 + st.gem * 1.6;
      /* her right hand rises toward his — and stops short */
      var raise = ss(st.armRaise), aR = elara.armR;
      aR.sh.rotation.y = lerp(-6, 24, raise) * DEG;
      aR.sh.rotation.z = -lerp(.17, .05, raise);
      poseLimb(aR.sh, aR.el,
        lerp(.035 - st.armSwing * PX * .85, .375, raise),
        lerp(.495, .115, raise), .285, .265, false);
      aR.wr.rotation.x = lerp(.1, .34, raise);
      aR.wr.rotation.z = -raise * .12;
      poseHand(aR.hand, lerp(st.handRelax + .12, .08, raise), lerp(.25, .78, raise));
      var aL = elara.armL;
      aL.sh.rotation.y = 6 * DEG; aL.sh.rotation.z = .18;
      poseLimb(aL.sh, aL.el, .03 + st.armSwing * PX, .5, .285, .265, false);
      aL.wr.rotation.x = .14;
      poseHand(aL.hand, st.handRelax + .18, .22);
      /* real steps under the dress, heel to toe, no sliding */
      elara.legR.hip.rotation.z = -.04;
      poseLimb(elara.legR.hip, elara.legR.knee, .055 + (st.rfX - 24) * PX,
        .88 - st.rfLift * .095, .45, .435, true);
      flatFoot(elara.legR, st.rfLift * .6);
      elara.legL.hip.rotation.z = .04;
      poseLimb(elara.legL.hip, elara.legL.knee, -.055 + (st.lfX + 20) * PX,
        .88 - st.lfLift * .095, .45, .435, true);
      flatFoot(elara.legL, st.lfLift * .6);
      elara.head.face.draw({
        open: blink(f, [31, 100, 163, 228]) *
          (K(f, [[1, .94], [66, 1.05], [84, .88], [120, .92], [170, .86], [240, .94]]) + (st.pain || 0) * .22),
        pupilX: K(f, [[1, 2.5], [63, 2.5], [66, -6], [72, -6], [80, 4.5], [120, 5.5],
                      [142, -6.5], [185, -6], [212, -4], [224, 5], [240, 4]]),
        gazeY: st.gazeY, mouth: st.mouth, round: st.round,
        browLift: (st.pain || 0) * .9 + Math.max(0, st.brow) * .5,
        browKnit: Math.max(0, -st.brow) * .85,
        sad: (st.pain || 0) * .7 - .08, pain: st.pain
      });
    }

    function poseLucien(f, st) {
      lucien.root.position.set(LUCIEN_X, 0, LUCIEN_Z);
      lucien.root.rotation.y = K(f, [[1, -33], [96, -31], [200, -32], [240, -29]]) * DEG;
      lucien.pool.position.set(LUCIEN_X, 0, LUCIEN_Z + .05);
      lucien.pool.userData.sheen.material.opacity = .14 + st.aura * .34;
      lucien.torso.rotation.x = K(f, [[1, .008], [104, .03], [120, .015], [228, .045], [240, .05]]);
      lucien.torso.rotation.y = K(f, [[1, -3], [120, -6], [240, -9]]) * DEG;
      lucien.chest.scale.set(1.05 + Math.sin(f / FPS * Math.PI * 2 / 5.2) * .005, 1,
        .74 + Math.sin(f / FPS * Math.PI * 2 / 5.2) * .01);
      var hg = lucien.head.group;
      hg.rotation.y = K(f, [[1, 5], [72, 3], [96, 8], [150, 4], [216, 7], [240, 10]]) * DEG;
      hg.rotation.x = st.headTilt * 1.2 + K(f, [[1, .02], [220, .02], [240, .1]]);
      hg.rotation.z = .025;
      waveCloth(lucien.hairFall, f, .03, Math.sin(f * .15) * .02, 4.2, .01);
      swayLocks(lucien.locks, f, 0, 4.2);
      waveSkirt(lucien.coatSkirt, lucien.coatBase, f, 1.02, .96, .01,
        Math.sin(f * .19 + 2) * .02, -.02 - st.aura * .012, 4.6);
      lucien.tails.forEach(function (tail, ti) {
        waveCloth(tail, f, .038 + st.aura * .02, Math.sin(f * .15 + ti) * .02, 5.1 + ti * 1.4, .016);
      });
      /* the offered hand, palm up, violet-lit */
      var raise = clamp(st.handRaise, 0, 1), extra = Math.max(0, st.handRaise - 1);
      var aR = lucien.armR;
      aR.sh.rotation.y = lerp(-6, -34, ss(raise)) * DEG;
      aR.sh.rotation.z = -lerp(.14, .04, raise);
      poseLimb(aR.sh, aR.el, lerp(.03, .39, ss(raise)) + extra * .14,
        lerp(.5, .19, ss(raise)) - extra * .08, .285, .265, false);
      aR.wr.rotation.x = lerp(.1, -.42, raise);
      poseHand(aR.hand, lerp(.5, .14, raise), lerp(.2, .88, raise));
      var aL = lucien.armL;
      aL.sh.rotation.y = 10 * DEG; aL.sh.rotation.z = .14;
      poseLimb(aL.sh, aL.el, -.055, .49, .285, .265, false);
      aL.wr.rotation.x = .16;
      poseHand(aL.hand, .42, .2);
      lucien.legR.hip.rotation.y = -8 * DEG; lucien.legR.hip.rotation.z = -.055;
      poseLimb(lucien.legR.hip, lucien.legR.knee, .1, .88, .45, .435, true);
      flatFoot(lucien.legR, 0);
      lucien.legL.hip.rotation.y = 10 * DEG; lucien.legL.hip.rotation.z = .06;
      poseLimb(lucien.legL.hip, lucien.legL.knee, -.13, .88, .45, .435, true);
      flatFoot(lucien.legL, 0);
      /* aura, rim, rising violet particles */
      var pulse = 1 + Math.sin(f * .22) * .06;
      lucien.aura.material.opacity = .34 * st.aura;
      lucien.aura.scale.set(2.1 * pulse, 3.0 * pulse, 1);
      lucien.auraCore.material.opacity = .27 * st.aura;
      lucien.rim.intensity = 8.5 * st.aura;
      lucien.gemGlow.material.opacity = .14 + st.aura * .24;
      lucien.gemMat.emissiveIntensity = 1.1 + st.aura * 1.1;
      var palm = K(f, [[1, 0], [100, .18], [120, .3], [200, .22], [222, .6], [236, 1], [240, 1]]);
      lucien.palmGlow.material.opacity = .75 * palm;
      lucien.palmGlow.scale.setScalar(.4 + palm * .22 + Math.sin(f * .6) * .03);
      lucien.palmLight.intensity = 3.2 * palm;
      var t = (f - 1) / FPS;
      var pos = lucien.particles.geometry.attributes.position;
      lucien.pBase.forEach(function (p, i) {
        var h = (p.h + t * p.sp) % 1;
        var a = p.a + t * .85 + h * 1.6;
        var rad = p.rad * (1 - h * .3) * (0.75 + st.aura * .3);
        pos.setXYZ(i, Math.cos(a) * rad + Math.sin(f * .4 + p.sw) * .03,
          .06 + h * 2.15, Math.sin(a) * rad * .8 - .05);
      });
      pos.needsUpdate = true;
      lucien.particles.material.opacity = clamp(st.aura, 0, 1) * .95;
      lucien.head.face.draw({
        open: (.74 + st.eyes * .3) * blink(f, [56, 178]),
        pupilX: -st.pupilX, gazeY: K(f, [[1, 0], [220, 0], [240, 2.5]]),
        mouth: 0, round: 0, browLift: 0, browKnit: .22,
        sad: K(f, [[1, 0], [96, -.28], [200, -.2], [240, -.5]])
      });
    }


    /* =====================================================================
       EPISODE 01, BEATS 2-36 — new sets built once and reused, a moon-fox,
       two silhouettes, and a keyframed director for every actor and the
       camera. Poses are pure functions of the frame number, exactly like
       the opening shot, so scrubbing always lands on that exact frame.
       Stage offsets keep the sets apart in one scene; only the set in
       frame is visible.
       ===================================================================== */
    var STG = { M: -50, U: 50, P: 95, D: 140 };
    var stoneMat = std(0xffffff, .9, { map: bridgeTex });
    var stoneDarkMat = std(0x6d7ea3, .95, { map: bridgeTex });
    var wetGroundMat = std(0x8fa0c2, .32, { map: slabTex, metalness: .06 });
    var woodMat = std(0x5a4128, .85);
    var woodDarkMat = std(0x3c2a18, .9);
    function put(parent, mesh, x, y, z) { mesh.position.set(x, y, z); parent.add(mesh); return mesh; }
    function box(parent, w, h, d, mat, x, y, z) {
      return put(parent, M(new THREE.BoxGeometry(w, h, d), mat), x, y, z);
    }
    function cyl(parent, r1, r2, h, mat, x, y, z, seg) {
      return put(parent, M(new THREE.CylinderGeometry(r1, r2, h, seg || 14), mat), x, y, z);
    }
    function groundPlane(parent, w, d, mat, y, z) {
      var m = M(new THREE.PlaneGeometry(w, d), mat, 0, y, z || 0, false);
      m.rotation.x = -Math.PI / 2; m.receiveShadow = true; parent.add(m); return m;
    }
    function archHole(cx, w, h) {
      var p = new THREE.Path();
      p.moveTo(cx - w / 2, 0); p.lineTo(cx - w / 2, h - w / 2);
      p.absarc(cx, h - w / 2, w / 2, Math.PI, 0, true);
      p.lineTo(cx + w / 2, 0); p.closePath();
      return p;
    }
    function wallWithArches(w, h, arches, mat, depth) {
      var s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
      arches.forEach(function (a) { s.holes.push(archHole(a[0], a[1], a[2])); });
      return M(new THREE.ExtrudeGeometry(s, { depth: depth || .6, bevelEnabled: false }), mat);
    }
    function rocks(parent, seed, n, x0, x1, z0, z1, sMax, mat) {
      var r = rng(seed);
      parent.userData.rockList = parent.userData.rockList || [];
      for (var i = 0; i < n; i++) {
        var s = .07 + r() * sMax;
        var rx = x0 + r() * (x1 - x0), rz = z0 + r() * (z1 - z0);
        /* collision fix: no floor rock on an actor/camera path. Chamber
           rocks hug the side walls; threshold rocks clear the steps. */
        if (parent === doorSet && rz < -3.5 && rz > -14.5 && Math.abs(rx) < 3.4)
          rx = rx < 0 ? -6.85 + (s * 7 % .5) : 5.15 + (s * 7 % .8);
        if (parent === doorSet && rz >= -3.5 && Math.abs(rx) < 2.3)
          rx = (rx < 0 ? -1 : 1) * (3.3 + (s * 11 % 2.4));
        var m = M(new THREE.DodecahedronGeometry(s, 0), mat || stoneDarkMat,
          rx, s * .45, rz);
        m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.y = .65;
        parent.add(m);
        parent.userData.rockList.push({ x: rx, z: rz, r: s });
      }
    }
    function dustPoints(n, seed, w, h, d, color, size) {
      var r = rng(seed), base = [], arr = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) base.push([(r() - .5) * w, r() * h, (r() - .5) * d, r() * 6.28, .3 + r()]);
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      var p = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: color, size: size,
        transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
      p.frustumCulled = false; p.userData.base = base;
      return p;
    }
    function driftDust(p, f, fall) {
      var pos = p.geometry.attributes.position, t = f / FPS;
      p.userData.base.forEach(function (b, i) {
        pos.setXYZ(i, b[0] + Math.sin(t * .3 * b[4] + b[3]) * .14,
          fall ? ((b[1] - t * .22 * b[4]) % 3.4 + 3.4) % 3.4 : b[1] + Math.sin(t * .22 * b[4] + b[3] * 2) * .1,
          b[2]);
      });
      pos.needsUpdate = true;
    }

    /* ---------- (B) the memory: a warm afternoon market ---------- */
    var memorySet = new THREE.Group(); memorySet.position.x = STG.M; scene.add(memorySet);
    var ribbon;
    (function buildMemory() {
      var skyWarm = ctex(512, 256, function (x, w, h) {
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#5f8fc4"); g.addColorStop(.42, "#a8c4dd");
        g.addColorStop(.72, "#f2d3a0"); g.addColorStop(1, "#f7c98a");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        var r = rng(7);
        for (var i = 0; i < 26; i++) {
          var px = r() * w, py = r() * h * .55, pr = 18 + r() * 46;
          var cg = x.createRadialGradient(px, py, 2, px, py, pr);
          cg.addColorStop(0, "rgba(255,244,224,.85)"); cg.addColorStop(1, "rgba(255,244,224,0)");
          x.fillStyle = cg; x.beginPath(); x.ellipse(px, py, pr, pr * .34, 0, 0, 7); x.fill();
        }
      });
      var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(46, 17),
        new THREE.MeshBasicMaterial({ map: skyWarm, fog: false }));
      backdrop.position.set(0, 6.4, -11); memorySet.add(backdrop);
      var sun = glowSprite(0xffd9a0, 9, 9, .85); sun.position.set(6.5, 6.8, -10.4); memorySet.add(sun);
      var cobble = ctex(256, 256, function (x, w, h) {
        x.fillStyle = "#8a6a4e"; x.fillRect(0, 0, w, h);
        var r = rng(305);
        for (var j = 0; j < 6; j++) for (var i = 0; i < 6; i++) {
          var px = i * 44 + (j % 2) * 20 - 8, py = j * 44;
          var g = x.createRadialGradient(px + 16, py + 12, 3, px + 20, py + 20, 30);
          g.addColorStop(0, ["#d9b98e", "#cda87c", "#e2c298", "#c39a70"][(r() * 4) | 0]);
          g.addColorStop(1, "#7d6046");
          x.fillStyle = g; x.beginPath();
          x.ellipse(px + 20, py + 20, 21, 19, (r() - .5) * .4, 0, 7); x.fill();
        }
      }, 18, 10);
      groundPlane(memorySet, 34, 16, std(0xffffff, .85, { map: cobble }), 0, -1);
      var r = rng(300);
      var wallCols = [0xe3c9a4, 0xd9b48c, 0xcfae94, 0xe8d3ae, 0xd3a98a];
      for (var i = 0; i < 9; i++) {
        var bx = -9.6 + i * 2.4 + (r() - .5) * .3, bh = 3.4 + r() * 2.2, bw = 2 + r() * .5;
        box(memorySet, bw, bh, 1.4, std(wallCols[i % 5], .92), bx, bh / 2, -6.2 - (i % 2) * .7);
        var roof = M(new THREE.ConeGeometry(bw * .78, 1.05, 4),
          std(i % 2 ? 0x9c5a40 : 0x7e6a72, .85), bx, bh + .52, -6.2 - (i % 2) * .7);
        roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .72);
        memorySet.add(roof);
        for (var wy = 1; wy < bh - .5; wy += 1.05)
          [-.5, .5].forEach(function (o) {
            var win = new THREE.Mesh(new THREE.PlaneGeometry(.34, .52),
              new THREE.MeshBasicMaterial({ color: r() > .4 ? 0xffd98e : 0x5d6d84 }));
            win.position.set(bx + o * bw * .7, wy, -5.48 - (i % 2) * .7); memorySet.add(win);
          });
      }
      function awningTex(a, b) {
        return ctex(256, 128, function (x, w, h) {
          for (var i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * w / 8, 0, w / 8, h); }
          var g = x.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "rgba(255,230,190,.28)"); g.addColorStop(1, "rgba(90,50,20,.3)");
          x.fillStyle = g; x.fillRect(0, 0, w, h);
        });
      }
      function stall(x, z, w, tex, goods) {
        var g = new THREE.Group(); g.position.set(x, 0, z); memorySet.add(g);
        [-1, 1].forEach(function (s) {
          cyl(g, .035, .045, 2.7, woodDarkMat, s * w / 2, 1.35, .55);
          cyl(g, .035, .045, 3.1, woodDarkMat, s * w / 2, 1.55, -.65);
        });
        var top = new THREE.Mesh(new THREE.PlaneGeometry(w + .7, 1.9, 12, 4),
          std(0xffffff, .9, { map: tex, side: THREE.DoubleSide }));
        var pos = top.geometry.attributes.position;
        for (var i = 0; i < pos.count; i++)
          pos.setZ(i, Math.sin((pos.getX(i) / w + .5) * Math.PI * 6) * .045);
        top.geometry.computeVertexNormals();
        top.rotation.x = -Math.PI / 2 + .34; top.position.set(0, 2.92, -.05);
        top.castShadow = true; g.add(top);
        var flap = new THREE.Mesh(new THREE.PlaneGeometry(w + .7, .34),
          std(0xffffff, .9, { map: tex, side: THREE.DoubleSide }));
        flap.position.set(0, 2.52, .82); g.add(flap);
        box(g, w, .09, 1.05, woodMat, 0, .98, 0);
        box(g, w - .1, .86, .9, woodDarkMat, 0, .5, -.04);
        var rr = rng(400 + x * 10);
        goods.forEach(function (col, gi) {
          var cx = -w / 2 + .45 + gi * (w - .9) / Math.max(1, goods.length - 1);
          box(g, .58, .2, .62, woodMat, cx, 1.12, .08);
          for (var i = 0; i < 14; i++) {
            var s = ball(.062, std(col, .5), 1, .92, 1);
            s.position.set(cx + (rr() - .5) * .42, 1.27 + (i > 9 ? .1 : 0), .08 + (rr() - .5) * .44);
            g.add(s);
          }
        });
        return g;
      }
      stall(-.2, -2.1, 3.6, awningTex("#b5503c", "#f0dfc2"), [0xd8643a, 0xe8a83a, 0x9c3a4a, 0x7d9c4a]);
      stall(-4.4, -2.6, 2.6, awningTex("#3f7d7a", "#e9e0c8"), [0x6a5a9c, 0xd8c46a, 0xb5503c]);
      stall(4.2, -2.7, 2.7, awningTex("#c98a3a", "#f0e2c4"), [0x9c3a4a, 0x7d9c4a, 0xe8a83a]);
      [[-2.6, -.7], [2.5, -.9], [-3.1, -1.3], [3.2, -.4]].forEach(function (p, i) {
        var b = cyl(memorySet, .27, .24, .72, woodMat, p[0], .36, p[1], 16);
        b.scale.x = b.scale.z = 1.08;
        [.14, .58].forEach(function (y) {
          var hoop = M(new THREE.TorusGeometry(.285, .014, 6, 20), woodDarkMat, p[0], y, p[1]);
          hoop.rotation.x = Math.PI / 2; memorySet.add(hoop);
        });
        if (i % 2) box(memorySet, .55, .42, .55, woodMat, p[0] + .55, .21, p[1] + .2).rotation.y = .4;
      });
      /* bunting and paper lanterns strung over the lane */
      var flagCols = [0xc95a44, 0xe8b45a, 0x4a8a86, 0x7a6ab0, 0xe9dcc0];
      [-1.2, -3.4].forEach(function (z, row) {
        var y0 = 3.6 + row * .5;
        var curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-6.5, y0 + .5, z), new THREE.Vector3(-2, y0, z + .3),
          new THREE.Vector3(2, y0, z + .3), new THREE.Vector3(6.5, y0 + .5, z)]);
        memorySet.add(M(new THREE.TubeGeometry(curve, 32, .008, 5), woodDarkMat, 0, 0, 0, false));
        for (var i = 0; i < 17; i++) {
          var p = curve.getPoint(.04 + i * .058);
          if (i % 3 === 2) {
            var lamp = ball(.11, std(0xffd9a0, .6, { emissive: 0xcc8438, emissiveIntensity: .75 }), 1, 1.18, 1);
            lamp.position.set(p.x, p.y - .17, p.z); memorySet.add(lamp);
            var gl = glowSprite(0xffc478, .7, .7, .4); gl.position.copy(lamp.position); memorySet.add(gl);
          } else {
            var sh = new THREE.Shape();
            sh.moveTo(-.11, 0); sh.lineTo(.11, 0); sh.lineTo(0, -.3); sh.closePath();
            var fl = new THREE.Mesh(new THREE.ShapeGeometry(sh),
              std(flagCols[i % 5], .9, { side: THREE.DoubleSide }));
            fl.position.set(p.x, p.y - .01, p.z); fl.rotation.y = Math.sin(i * 2.4) * .4;
            memorySet.add(fl);
          }
        }
      });
      [-7, 7.2].forEach(function (x) { /* plane trees at the lane's ends */
        cyl(memorySet, .09, .16, 3.4, woodDarkMat, x, 1.7, -3.4);
        var rr = rng(x * 10 + 90);
        for (var i = 0; i < 9; i++) {
          var c = ball(.8 + rr() * .7, std(i % 2 ? 0x5d7d42 : 0x7d9450, 1, { flatShading: true }), 1.15, .8, 1);
          c.position.set(x + (rr() - .5) * 2.2, 3.9 + rr() * 1.4, -3.4 + (rr() - .5) * 1.2);
          memorySet.add(c);
        }
      });
      /* the handmade ribbon: two loops, two tails, a stitched knot */
      ribbon = new THREE.Group(); scene.add(ribbon);
      var ribMat = std(0x4a7fc9, .55, { side: THREE.DoubleSide, emissive: 0x142c52, emissiveIntensity: .5 });
      [-1, 1].forEach(function (s) {
        var loop = M(new THREE.TorusGeometry(.052, .018, 8, 20), ribMat, s * .062, .012, 0);
        loop.scale.set(1.25, .72, .5); loop.rotation.z = s * .35; ribbon.add(loop);
        var tail = new THREE.Mesh(new THREE.PlaneGeometry(.045, .17, 1, 6), ribMat);
        var tp = tail.geometry.attributes.position;
        for (var i = 0; i < tp.count; i++) tp.setZ(i, Math.sin(tp.getY(i) * 22) * .012);
        tail.position.set(s * .035, -.1, -.006); tail.rotation.z = s * .3; ribbon.add(tail);
      });
      var knot = ball(.026, std(0x6f9ce0, .5), 1, .85, .7); ribbon.add(knot);
      ribbon.visible = false;
    })();

    /* ---------- (C) under the bridge: arch, stair, floodwater ---------- */
    var underSet = new THREE.Group(); underSet.position.x = STG.U; scene.add(underSet);
    var trapBranch, inscriptionGlow;
    (function buildUnder() {
      groundPlane(underSet, 30, 16, std(0x4a5468, .55, { map: slabTex }), -.02, 0);
      var water = groundPlane(underSet, 15, 6.4,
        new THREE.MeshStandardMaterial({ color: 0x16283f, roughness: .12, metalness: .18,
          transparent: true, opacity: .88, envMapIntensity: 1.1 }), .028, .4);
      water.renderOrder = 1;
      var dark = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), std(0x0a101e, 1));
      dark.position.set(0, 3.4, -4.4); underSet.add(dark);
      var wall = wallWithArches(19, 6.4, [[-5.6, 3.4, 4.3], [0, 4.4, 5], [5.6, 3.4, 4.3]], stoneMat, .8);
      wall.position.set(0, 0, -3.1); underSet.add(wall);
      [-2.85, 2.85, -8.2, 8.2].forEach(function (x) {
        box(underSet, .85, 5.4, 1.1, stoneMat, x, 2.7, -2.75);
        box(underSet, 1.1, .34, 1.3, stoneDarkMat, x, 5.15, -2.75);
        box(underSet, 1.15, .5, 1.35, stoneDarkMat, x, .25, -2.75);
      });
      box(underSet, 19, .55, 1.5, stoneMat, 0, 6.15, -2.8); /* the deck above */
      var shaft = glowSprite(0x5f8fd0, 5.5, 6.5, .2); shaft.position.set(.4, 2.6, -2.2); underSet.add(shaft);
      /* the slick stairway down from the bridge, stage left */
      for (var i = 0; i < 11; i++)
        box(underSet, .42, .16, 1.35, i % 2 ? stoneMat : stoneDarkMat,
          -4.9 + i * .3, 2.42 - i * .225, -.75);
      for (var sw = 0; sw < 6; sw++) /* stepped parapet following the stair */
        box(underSet, .62, .85, .3, stoneDarkMat, -4.8 + sw * .56, 2.75 - sw * .42, -1.55);
      box(underSet, .5, 3.4, 1.6, stoneMat, -5.35, 1.7, -.8);
      rocks(underSet, 510, 34, -6.5, 6.5, -2.2, 1.6, .12);
      rocks(underSet, 511, 8, -4, 5, 2.2, 3.4, .16);
      /* fallen branches; the trapping one pivots so Kael can lift it */
      function branch(len, rad, seed) {
        var g = new THREE.Group(), r = rng(seed);
        var mat = std(0x2e2418, .92);
        var main = cyl(g, rad * .55, rad, len, mat, len / 2, 0, 0, 9);
        main.rotation.z = Math.PI / 2;
        for (var i = 0; i < 7; i++) {
          var t = .15 + r() * .8, tl = .16 + r() * .3;
          var twig = cyl(g, .006, .018, tl, mat, len * t, tl * .3, (r() - .5) * .15, 6);
          twig.rotation.z = -.5 - r() * .8; twig.rotation.x = (r() - .5) * 1.1;
        }
        return g;
      }
      trapBranch = new THREE.Group(); trapBranch.position.set(-.15, .1, .32); underSet.add(trapBranch);
      var tb = branch(1.9, .055, 520); tb.rotation.y = -.32; trapBranch.add(tb);
      var tb2 = branch(1.3, .035, 521); tb2.position.set(.25, .05, -.3); tb2.rotation.y = .5; trapBranch.add(tb2);
      [[-2.2, 1.4, .7], [2.9, 1.7, -2.4], [-1.4, -1.7, 2.8], [4.4, -.6, 1.2]].forEach(function (p, i) {
        var b = branch(1.4 + i * .25, .04, 530 + i);
        b.position.set(p[0], .07, p[1]); b.rotation.y = p[2]; underSet.add(b);
      });
      /* the ancient inscription marker */
      var inscTex = ctex(384, 512, function (x, w, h) {
        var g = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#46536e"); g.addColorStop(.6, "#333f58"); g.addColorStop(1, "#232d44");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        var r = rng(540); speckle(x, r, w, h, 900, ["#1c2538", "#5a6a8c", "#2c3850"], .5, 4);
        x.strokeStyle = "rgba(16,22,38,.9)"; x.lineWidth = 5;
        x.strokeRect(26, 26, w - 52, h - 52);
        x.strokeStyle = "rgba(150,175,220,.5)"; x.lineWidth = 2;
        x.strokeRect(34, 34, w - 68, h - 68);
        function carve(draw) {
          x.save(); x.translate(2, 3); x.strokeStyle = "rgba(160,185,228,.55)"; draw(); x.restore();
          x.strokeStyle = "rgba(12,17,30,.95)"; draw();
        }
        x.lineWidth = 5; x.lineCap = "round";
        carve(function () { /* a heart held inside a ring of paws and stars */
          x.beginPath(); x.arc(w / 2, 138, 72, 0, 7); x.stroke();
          x.beginPath(); x.arc(w / 2, 138, 58, 0, 7); x.stroke();
          x.beginPath();
          x.moveTo(w / 2, 178);
          x.bezierCurveTo(w / 2 - 52, 138, w / 2 - 34, 96, w / 2, 118);
          x.bezierCurveTo(w / 2 + 34, 96, w / 2 + 52, 138, w / 2, 178);
          x.stroke();
          for (var i = 0; i < 8; i++) {
            var a = i / 8 * 6.28;
            x.beginPath();
            x.moveTo(w / 2 + Math.cos(a) * 82, 138 + Math.sin(a) * 82);
            x.lineTo(w / 2 + Math.cos(a) * 96, 138 + Math.sin(a) * 96);
            x.stroke();
          }
        });
        for (var row = 0; row < 4; row++) /* weathered script, rune by rune */
          for (var i = 0; i < 7; i++) {
            var cx = 66 + i * 42, cy = 282 + row * 52, s = rng(600 + row * 20 + i);
            if (s() < .14) continue; /* worn away */
            carve(function () {
              x.beginPath(); x.moveTo(cx, cy - 16); x.lineTo(cx, cy + 16); x.stroke();
              for (var k = 0; k < 3; k++) {
                if (s() < .3) continue;
                var yy = cy - 12 + k * 12;
                x.beginPath(); x.moveTo(cx, yy);
                x.lineTo(cx + (s() > .5 ? 14 : -14), yy + (s() - .3) * 16); x.stroke();
              }
              if (s() > .55) { x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.stroke(); }
            });
          }
        for (var m = 0; m < 46; m++) { /* moss creeping over the carving */
          var px = r() * w, py = h * .35 + r() * h * .65, pr = 8 + r() * 30;
          var mg = x.createRadialGradient(px, py, 1, px, py, pr);
          mg.addColorStop(0, "rgba(52,78,52,.75)"); mg.addColorStop(1, "rgba(52,78,52,0)");
          x.fillStyle = mg; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill();
        }
      });
      var marker = new THREE.Group(); marker.position.set(2.75, 0, -.85);
      marker.rotation.y = -.22; underSet.add(marker);
      var slab = M(new THREE.RoundedBoxGeometry(.86, 1.5, .18, 2, .05), stoneDarkMat, 0, .82, 0);
      slab.rotation.x = -.06; marker.add(slab);
      var face = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.4),
        std(0xffffff, .82, { map: inscTex }));
      face.position.set(0, .82, .1); face.rotation.x = -.06; marker.add(face);
      box(marker, 1.15, .22, .55, stoneMat, 0, .1, 0);
      rocks(marker, 545, 7, -.6, .6, .1, .6, .13);
      inscriptionGlow = glowSprite(0x7fc4f0, 1.5, 1.9, 0);
      inscriptionGlow.position.set(0, .9, .3); marker.add(inscriptionGlow);
      var drip = dustPoints(120, 550, 11, 4.6, 3, 0x9fc4ee, .035);
      drip.position.set(0, .2, -1.2); drip.name = "drips"; underSet.add(drip);
    })();

    /* ---------- (D) the passage under the old city wall ---------- */
    var passageSet = new THREE.Group(); passageSet.position.x = STG.P; scene.add(passageSet);
    (function buildPassage() {
      groundPlane(passageSet, 30, 12, wetGroundMat, 0, .5);
      var dark = new THREE.Mesh(new THREE.PlaneGeometry(28, 8), std(0x0b1120, 1));
      dark.position.set(0, 3.2, -3.6); passageSet.add(dark);
      var wall = wallWithArches(24, 5.2,
        [[-9, 2.2, 3.6], [-5.4, 2.2, 3.6], [-1.8, 2.2, 3.6], [1.8, 2.2, 3.6], [5.4, 2.2, 3.6], [9, 2.2, 3.6]],
        stoneMat, .7);
      wall.position.set(0, 0, -2.5); passageSet.add(wall);
      for (var x = -11.5; x <= 11.5; x += .95) /* battlements */
        box(passageSet, .58, .62, .6, stoneDarkMat, x, 5.5, -2.4);
      [-7.2, -3.6, 0, 3.6, 7.2].forEach(function (x, i) {
        box(passageSet, .7, 4.6, .95, stoneDarkMat, x, 2.3, -2.25);
        var lamp = glowSprite(0x4f9fe8, 1.5, 1.5, .5);
        lamp.position.set(x, 2.9, -1.6); passageSet.add(lamp);
        var cage = ball(.09, std(0x9fd4ff, .3, { emissive: 0x2f7fc9, emissiveIntensity: 1.6 }), 1, 1.3, 1);
        cage.position.set(x, 2.9, -1.68); passageSet.add(cage);
        cyl(passageSet, .015, .015, .5, woodDarkMat, x, 3.3, -1.85).rotation.x = .6;
      });
      for (var px = -9; px <= 9; px += 3.6) { /* foreground piers: the parallax */
        box(passageSet, .62, 5.2, .8, stoneDarkMat, px + 1.8, 2.6, 2.9);
        box(passageSet, .9, .4, 1.05, stoneMat, px + 1.8, 4.7, 2.9);
      }
      box(passageSet, 24, .5, 1.1, stoneDarkMat, 0, 5.15, 2.9);
      var r = rng(560), city = dustPoints(90, 561, 22, 1.6, .5, 0xffc478, .09);
      city.position.set(0, 6.1, -5.5); city.material.opacity = .85; passageSet.add(city);
      for (var i = 0; i < 12; i++) { /* rooftops beyond the wall */
        var bx = -11 + i * 2 + r(), bh = 6.4 + r() * 2.4;
        box(passageSet, 1.7, bh, 1.2, std(0x141e36, 1), bx, bh / 2, -6.4);
        var cone = M(new THREE.ConeGeometry(1.25, 1.3, 4), std(0x0e1628, 1), bx, bh + .6, -6.4);
        cone.rotation.y = Math.PI / 4; passageSet.add(cone);
      }
      rocks(passageSet, 565, 18, -8, 8, -1.8, 2, .14);
      var drip = dustPoints(140, 566, 16, 4.4, 2.4, 0x9fc4ee, .032);
      drip.position.set(0, .2, -.6); drip.name = "drips"; passageSet.add(drip);
    })();

    /* ---------- (E+F) the sealed door and the dark chamber ---------- */
    var doorSet = new THREE.Group(); doorSet.position.x = STG.D; scene.add(doorSet);
    var stoneDoor, doorCarving, doorLight, doorDust, crystal, crystalCore, crystalLight,
        crystalGlow, chamberDust, spill;
    (function buildDoor() {
      groundPlane(doorSet, 26, 10, wetGroundMat, 0, 2.4);
      var facade = wallWithArches(15, 7.2, [[0, 2.15, 3.85]], stoneDarkMat, .8);
      facade.position.set(0, 0, -2.2); doorSet.add(facade);
      [-1.85, 1.85].forEach(function (x) {
        cyl(doorSet, .3, .36, 5.6, stoneMat, x, 2.8, -1.55, 18);
        box(doorSet, .92, .4, .92, stoneDarkMat, x, 5.75, -1.55);
        box(doorSet, .98, .55, .98, stoneDarkMat, x, .27, -1.55);
        var orb = ball(.2, std(0x3a4666, .5, { map: bridgeTex })); orb.position.set(x, 6.2, -1.55); doorSet.add(orb);
      });
      [-4.6, 4.6].forEach(function (x) {
        box(doorSet, .8, 6.2, .9, stoneMat, x, 3.1, -1.8);
        box(doorSet, 1.05, .4, 1.1, stoneDarkMat, x, 6.3, -1.8);
      });
      var ped = M(new THREE.CylinderGeometry(.02, 2.6, 5.6, 4, 1), stoneMat, 0, 6.6, -1.8);
      ped.rotation.z = Math.PI / 2; ped.rotation.y = Math.PI / 4; ped.scale.set(1, 1, .3);
      doorSet.add(ped);
      [0, 1, 2].forEach(function (i) {
        box(doorSet, 3.6 - i * .5, .13, .55, i % 2 ? stoneDarkMat : stoneMat, 0, .065 + i * .12, -.75 - i * .34);
      });
      rocks(doorSet, 570, 20, -7, 7, -1.2, 3, .2);
      var doorTex = ctex(512, 768, function (x, w, h) {
        var g = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#3d4a68"); g.addColorStop(.55, "#2c3752"); g.addColorStop(1, "#1e2740");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        var r = rng(580); speckle(x, r, w, h, 1500, ["#182136", "#52648c", "#26314c"], .55, 5);
        x.strokeStyle = "rgba(10,14,26,.85)"; x.lineWidth = 4;
        for (var i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * h / 5); x.lineTo(w, i * h / 5); x.stroke(); }
        x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke();
        function ring(cx, cy, rad, col, lw) {
          x.strokeStyle = col; x.lineWidth = lw;
          x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.stroke();
        }
        /* faded royal-mage markings: rings, a crown, a sealed heart */
        [150, 128, 84].forEach(function (rad, i) {
          ring(w / 2, 300, rad, "rgba(12,16,30,.9)", 7);
          ring(w / 2, 300, rad, i === 1 ? "rgba(150,118,220,.5)" : "rgba(165,185,225,.42)", 3);
        });
        for (var k = 0; k < 24; k++) {
          var a = k / 24 * 6.28, s = rng(700 + k);
          x.save();
          x.translate(w / 2 + Math.cos(a) * 139, 300 + Math.sin(a) * 139);
          x.rotate(a + Math.PI / 2);
          x.strokeStyle = "rgba(175,195,235,.6)"; x.lineWidth = 3.4; x.lineCap = "round";
          x.beginPath(); x.moveTo(0, -9); x.lineTo(0, 9); x.stroke();
          x.beginPath(); x.moveTo(0, -4); x.lineTo(s() > .5 ? 8 : -8, 3); x.stroke();
          x.restore();
        }
        x.strokeStyle = "rgba(190,210,245,.72)"; x.lineWidth = 5; x.lineJoin = "round";
        x.beginPath(); /* the crown above the seal */
        x.moveTo(w / 2 - 58, 118); x.lineTo(w / 2 - 58, 74); x.lineTo(w / 2 - 28, 98);
        x.lineTo(w / 2, 58); x.lineTo(w / 2 + 28, 98); x.lineTo(w / 2 + 58, 74);
        x.lineTo(w / 2 + 58, 118); x.closePath(); x.stroke();
        x.beginPath(); /* a heart with no gift in it */
        x.moveTo(w / 2, 356);
        x.bezierCurveTo(w / 2 - 74, 300, w / 2 - 46, 238, w / 2, 268);
        x.bezierCurveTo(w / 2 + 46, 238, w / 2 + 74, 300, w / 2, 356);
        x.stroke();
        x.strokeStyle = "rgba(150,118,220,.55)"; x.lineWidth = 4;
        [-1, 1].forEach(function (s) {
          x.beginPath();
          x.moveTo(w / 2 + s * 40, 470);
          x.bezierCurveTo(w / 2 + s * 130, 500, w / 2 + s * 90, 600, w / 2 + s * 150, 680);
          x.stroke();
          for (var i = 0; i < 5; i++)
            ring(w / 2 + s * (70 + i * 18), 500 + i * 42, 9 - i, "rgba(165,185,225,.5)", 3);
        });
        for (var m = 0; m < 60; m++) { /* centuries of rain and moss */
          var px = r() * w, py = r() * h, pr = 10 + r() * 46;
          var mg = x.createRadialGradient(px, py, 1, px, py, pr);
          mg.addColorStop(0, m % 2 ? "rgba(40,62,46,.5)" : "rgba(14,20,36,.55)");
          mg.addColorStop(1, "rgba(14,20,36,0)");
          x.fillStyle = mg; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill();
        }
      });
      stoneDoor = new THREE.Group(); stoneDoor.position.set(-1.06, 0, -1.95); doorSet.add(stoneDoor);
      var slabShape = new THREE.Shape();
      slabShape.moveTo(0, 0); slabShape.lineTo(0, 2.78);
      slabShape.absarc(1.06, 2.78, 1.06, Math.PI, 0, true);
      slabShape.lineTo(2.12, 0); slabShape.closePath();
      var slabGeo = new THREE.ExtrudeGeometry(slabShape, { depth: .24, bevelEnabled: false });
      var uv = slabGeo.attributes.uv, pp = slabGeo.attributes.position;
      for (var i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 2.12, pp.getY(i) / 3.84);
      stoneDoor.add(M(slabGeo, std(0xffffff, .8, { map: doorTex })));
      /* the one carving that answers: a thin pale-blue ring of light */
      doorCarving = new THREE.Group(); doorCarving.position.set(1.06, 2.34, .28); stoneDoor.add(doorCarving);
      var carveMat = new THREE.MeshBasicMaterial({ color: 0xaee2ff, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      doorCarving.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .011, 8, 72), carveMat));
      doorCarving.add(new THREE.Mesh(new THREE.TorusGeometry(.5, .007, 8, 64), carveMat));
      var seam = new THREE.Mesh(new THREE.PlaneGeometry(.022, 3.5), carveMat);
      seam.position.set(0, -.55, 0); doorCarving.add(seam);
      doorCarving.userData.mat = carveMat;
      var cg = glowSprite(0x7fc4f0, 2.2, 2.2, 0); cg.position.z = .15; doorCarving.add(cg);
      doorCarving.userData.glow = cg;
      doorLight = new THREE.PointLight(0x8fd0ff, 0, 7, 2);
      doorLight.position.set(0, 2.1, -1.1); doorSet.add(doorLight);
      spill = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 4.6),
        new THREE.MeshBasicMaterial({ map: streakTex, color: 0x7fc4f0, transparent: true, opacity: 0,
          depthWrite: false, blending: THREE.AdditiveBlending }));
      spill.rotation.x = -Math.PI / 2; spill.position.set(.15, .03, .4); spill.renderOrder = 3;
      doorSet.add(spill);
      doorDust = dustPoints(170, 590, 2.4, 3.6, .8, 0xbdd4ee, .035);
      doorDust.position.set(0, .1, -1.5); doorDust.material.opacity = 0; doorSet.add(doorDust);

      var cityBack = wallWithArches(20, 6.5, [[-6, 2.4, 4], [0, 2.4, 4], [6, 2.4, 4]], stoneDarkMat, .7);
      cityBack.position.set(0, 0, 8.6); cityBack.rotation.y = Math.PI; doorSet.add(cityBack);
      [-3.4, 3.4].forEach(function (x) {
        var lamp = glowSprite(0x4f9fe8, 1.8, 1.8, .55);
        lamp.position.set(x, 3.1, 7.6); doorSet.add(lamp);
        var cage = ball(.1, std(0x9fd4ff, .3, { emissive: 0x2f7fc9, emissiveIntensity: 1.7 }), 1, 1.3, 1);
        cage.position.set(x, 3.1, 7.7); doorSet.add(cage);
      });
      /* the chamber beyond */
      var floor = groundPlane(doorSet, 17, 17, std(0x2c3752, .28, { map: slabTex, metalness: .1 }), .01, -10.4);
      floor.receiveShadow = true;
      var back = new THREE.Mesh(new THREE.PlaneGeometry(19, 11), std(0x111a2e, 1, { map: bridgeTex }));
      back.position.set(0, 4.6, -17.5); doorSet.add(back);
      [-1, 1].forEach(function (s) {
        var side = new THREE.Mesh(new THREE.PlaneGeometry(17, 11), std(0x141e36, 1, { map: bridgeTex }));
        side.position.set(s * 7.6, 4.6, -9.5); side.rotation.y = -s * Math.PI / 2; doorSet.add(side);
      });
      [-4.6, -7.4, -10.2, -13, -15.6].forEach(function (z, i) {
        [-3.6, 3.6].forEach(function (x) {
          cyl(doorSet, .34, .42, 8.4, i % 2 ? stoneDarkMat : stoneMat, x, 4.2, z, 18);
          box(doorSet, 1.05, .45, 1.05, stoneDarkMat, x, 7.6, z);
          box(doorSet, 1.1, .6, 1.1, stoneDarkMat, x, .3, z);
          var ringM = M(new THREE.TorusGeometry(.4, .045, 8, 22), stoneMat, x, 5.6, z);
          ringM.rotation.x = Math.PI / 2; doorSet.add(ringM);
        });
      });
      var dais = cyl(doorSet, 1.7, 2.0, .3, stoneDarkMat, 0, .15, -10.2, 28);
      cyl(doorSet, 1.15, 1.4, .26, stoneMat, 0, .42, -10.2, 28);
      var inlay = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.58, 48).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x6fb3e8, transparent: true, opacity: .18,
          depthWrite: false, blending: THREE.AdditiveBlending }));
      inlay.position.set(0, .32, -10.2); doorSet.add(inlay);
      doorSet.userData.inlay = inlay;
      /* the suspended crystal, unlit until the chamber answers */
      crystal = new THREE.Group(); crystal.position.set(0, 3.05, -10.2); doorSet.add(crystal);
      var cryMat = new THREE.MeshStandardMaterial({ color: 0x243650, roughness: .16, metalness: .25,
        emissive: 0x5fb4e8, emissiveIntensity: .04, flatShading: true, transparent: true, opacity: .96 });
      var main = M(new THREE.OctahedronGeometry(1, 0), cryMat);
      main.scale.set(.52, 1.38, .52); crystal.add(main);
      crystal.userData.mat = cryMat; crystal.userData.main = main;
      var rr = rng(595);
      for (var i = 0; i < 9; i++) {
        var a = i / 9 * 6.28, sh = M(new THREE.OctahedronGeometry(.16 + rr() * .14, 0), cryMat,
          Math.cos(a) * (1.05 + rr() * .4), -1 + rr() * 2, Math.sin(a) * (1.05 + rr() * .4));
        sh.scale.y = 2.1; sh.rotation.set(rr(), rr() * 3, rr()); crystal.add(sh);
      }
      crystalCore = glowSprite(0xaee2ff, 2.4, 3.6, 0); crystal.add(crystalCore);
      crystalGlow = glowSprite(0x4f9fe8, 8.5, 8.5, 0); crystal.add(crystalGlow);
      crystalLight = new THREE.PointLight(0x8fd0ff, 0, 17, 1.8);
      crystalLight.position.set(0, 3.1, -10.2); doorSet.add(crystalLight);
      [-1, 1].forEach(function (s) { /* broken chains, long since useless */
        var chain = cyl(doorSet, .018, .018, 4.4, std(0x1a2236, .45, { metalness: .8 }),
          s * 1.5, 7.2, -10.2, 6);
        chain.rotation.z = s * .34;
      });
      chamberDust = dustPoints(420, 596, 11, 6.5, 13, 0x9fc4ee, .045);
      chamberDust.position.set(0, .3, -9.5); chamberDust.material.opacity = .16; doorSet.add(chamberDust);
      rocks(doorSet, 597, 16, -6, 6, -15, -4, .3);
    })();

    /* a hooded silhouette — the watcher, and the shadow in the light.
       No face, ever: a still outline and a faint eye reflection. */
    function makeSilhouette(scale, eyeColor) {
      var g = new THREE.Group();
      var cloth = std(0x0a0f1e, .96, { side: THREE.DoubleSide });
      var body = M(foldGeo(lathe([[.46, 0], [.42, .3], [.3, .85], [.24, 1.3], [.27, 1.52],
        [.17, 1.68], [.08, 1.76]], 26), 1.76, 1.76, 9, .05, 1.2), cloth);
      body.scale.z = .8; g.add(body);
      var hood = ball(.17, cloth, 1, 1.22, 1.05); hood.position.set(0, 1.82, -.015); g.add(hood);
      var peak = M(new THREE.ConeGeometry(.13, .34, 14), cloth, 0, 2.02, -.07);
      peak.rotation.x = .5; g.add(peak);
      var voidFace = ball(.125, new THREE.MeshBasicMaterial({ color: 0x02040a }), .92, 1.12, .8);
      voidFace.position.set(0, 1.8, .055); g.add(voidFace);
      var eyes = [];
      [-1, 1].forEach(function (s) {
        var e = glowSprite(eyeColor, .045, .03, .8);
        e.position.set(s * .045, 1.83, .15); g.add(e); eyes.push(e);
      });
      [-1, 1].forEach(function (s) { /* sleeves hanging still */
        var arm = M(limbGeo(.085, .055, .78), cloth, s * .26, 1.5, .02);
        arm.rotation.z = s * .14; g.add(arm);
      });
      var hem = new THREE.Mesh(new THREE.PlaneGeometry(1.25, .65),
        new THREE.MeshBasicMaterial({ map: glowTex, color: 0x02040a, transparent: true,
          opacity: .8, depthWrite: false }));
      hem.rotation.x = -Math.PI / 2; hem.position.y = .015; g.add(hem);
      g.scale.setScalar(scale);
      g.userData.eyes = eyes; g.userData.cloth = cloth;
      scene.add(g);
      return g;
    }
    var watcher = makeSilhouette(1.02, 0xbdd8f6);
    var chamberShadow = makeSilhouette(1.5, 0x8fd0ff);
    watcher.visible = chamberShadow.visible = false;

    /* ================= EPISODE 02 chamber extension =================
       Name walls, crescent-hand panel, memory image, trial platforms,
       archive, glass case/pendant/key, scroll, guardian projection,
       map + drawer, violet door seam. Pale blue = chamber/guardian/
       fox/map. Violet = Lucien only. Nothing glows from Kael. */
    var ep2 = {};
    (function buildEp2() {
      function textTex(w, h, draw) { return ctex(w, h, draw); }
      /* carved-name wall (right side of chamber) */
      var nameTex = textTex(1024, 640, function (x, w, h) {
        x.fillStyle = "#232e4a"; x.fillRect(0, 0, w, h);
        var r = rng(910); speckle(x, r, w, h, 1800, ["#141c30", "#3a4a72", "#1c2742"], .5, 5);
        x.strokeStyle = "rgba(8,12,24,.8)"; x.lineWidth = 3;
        for (var i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); }
        /* spoiler lock: >=200 small low-contrast names, none legible at
           reading distance and no AUREL/AUREN before beat 36 */
        var syl = ["mi","ra","ta","len","so","rin","ve","la","o","rin","ly","ca","ni","ma",
                   "ash","e","lin","mo","ro","sa","ble","io","na","fen","ha","os","ric","wren","ya"];
        x.font = "600 13px Georgia, serif"; x.textAlign = "center";
        for (var row = 0; row < 20; row++) for (var col = 0; col < 12; col++) {
          var nm = (syl[(row * 7 + col * 3) % syl.length] +
                    syl[(row * 5 + col * 11 + 4) % syl.length] +
                    syl[(row * 3 + col * 7 + 9) % syl.length]).toUpperCase();
          x.fillStyle = "rgba(10,14,26,.55)";
          x.fillText(nm, 46 + col * 85 + 1, 30 + row * 32 + 1);
          x.fillStyle = "rgba(175,198,235,.26)";
          x.fillText(nm, 46 + col * 85, 30 + row * 32);
        }
      });
      var nameWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6),
        std(0xffffff, .92, { map: nameTex }));
      nameWall.position.set(6.4, 2.8, -6.4); nameWall.rotation.y = -Math.PI / 2;
      nameWall.receiveShadow = true; doorSet.add(nameWall);
      ep2.nameGlow = glowSprite(0x8fd0ff, 2.6, 1.6, 0);
      ep2.nameGlow.position.set(6.1, 2.6, -6.2); doorSet.add(ep2.nameGlow);
      ep2.nameLight = new THREE.PointLight(0x8fd0ff, 0, 6, 2);
      ep2.nameLight.position.set(5.2, 2.6, -6.2); doorSet.add(ep2.nameLight);
      /* crescent-over-open-hand panel (low, right) */
      function symbolTex() {
        return textTex(256, 256, function (x, w, h) {
          x.fillStyle = "#2a3552"; x.fillRect(0, 0, w, h);
          var r = rng(920); speckle(x, r, w, h, 500, ["#182136", "#46587e"], .5, 4);
          x.strokeStyle = "rgba(190,220,255,.95)"; x.lineWidth = 9; x.lineCap = "round";
          x.beginPath(); x.arc(128, 92, 52, Math.PI * .25, Math.PI * 1.55); x.stroke();
          x.beginPath(); x.arc(152, 80, 44, Math.PI * .3, Math.PI * 1.5); x.stroke();
          x.lineWidth = 7;
          x.beginPath(); x.moveTo(78, 208); x.quadraticCurveTo(128, 168, 178, 208); x.stroke();
          [-34, -12, 12, 34].forEach(function (o) {
            x.beginPath(); x.moveTo(128 + o, 196); x.lineTo(128 + o * 1.25, 158 - Math.abs(o) * .4); x.stroke();
          });
        });
      }
      ep2.panel = new THREE.Group(); ep2.panel.position.set(2.98, .62, -6.6);
      ep2.panel.rotation.y = -Math.PI / 2; doorSet.add(ep2.panel);
      var panelSlab = box(ep2.panel, 1.05, 1.24, .16, stoneMat, 0, 0, 0);
      var panelFace = new THREE.Mesh(new THREE.PlaneGeometry(.92, .92),
        new THREE.MeshStandardMaterial({ map: symbolTex(), roughness: .8,
          emissive: 0x2f6fae, emissiveIntensity: .25 }));
      panelFace.position.z = .09; ep2.panel.add(panelFace);
      ep2.panelFace = panelFace;
      ep2.panelGlow = glowSprite(0x8fd0ff, 1.7, 1.7, 0);
      ep2.panelGlow.position.set(2.66, .75, -6.6); doorSet.add(ep2.panelGlow);
      /* memory in stone: faceless guardian + child, falling ash (beat 9) */
      var memTex = textTex(512, 640, function (x, w, h) {
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#93a9c9"); g.addColorStop(1, "#33415f");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = "rgba(14,20,36,.94)";
        x.beginPath(); /* cloaked guardian silhouette, no face */
        x.moveTo(256, 92); x.quadraticCurveTo(330, 150, 338, 330);
        x.quadraticCurveTo(344, 500, 372, 600); x.lineTo(140, 600);
        x.quadraticCurveTo(168, 500, 174, 330); x.quadraticCurveTo(182, 150, 256, 92);
        x.fill();
        x.fillStyle = "rgba(226,238,255,.95)";
        x.beginPath(); x.ellipse(292, 330, 62, 40, -.5, 0, 7); x.fill(); /* carried child bundle */
        x.beginPath(); x.arc(338, 306, 24, 0, 7); x.fill();
        var r = rng(930);
        x.fillStyle = "rgba(235,242,255,.8)";
        for (var i = 0; i < 260; i++) { x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2.6, 0, 7); x.fill(); }
        x.globalCompositeOperation = "destination-out";
        for (var j = 0; j < 26; j++) { x.beginPath(); x.arc(r() * w, r() * h, 12 + r() * 44, 0, 7); x.fill(); }
      });
      ep2.memory = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.7),
        new THREE.MeshBasicMaterial({ map: memTex, transparent: true, opacity: 0,
          depthWrite: false }));
      /* director set fix: image forms above the touched panel, not
         floating mid-chamber at x=5.0 */
      ep2.memory.position.set(2.86, 2.15, -6.6); ep2.memory.rotation.y = -Math.PI / 2;
      doorSet.add(ep2.memory);
      /* trial: void + platforms (lane x=-2.2) + far lantern */
      var voidPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5.4),
        new THREE.MeshBasicMaterial({ color: 0x02040a, transparent: true, opacity: 1 }));
      voidPlane.rotation.x = -Math.PI / 2; voidPlane.position.set(-2.2, .015, -8.9); voidPlane.renderOrder = 1;
      doorSet.add(voidPlane); ep2.voidPlane = voidPlane;
      ep2.platforms = [];
      for (var pi = 0; pi < 6; pi++) {
        var plat = box(doorSet, 1.25, .34, .6, pi % 2 ? stoneDarkMat : stoneMat,
          -2.2 + (pi % 2 ? .22 : -.18), -.75, -7.15 - pi * .78);
        plat.userData = { y0: .12, z: -7.15 - pi * .78, i: pi };
        ep2.platforms.push(plat);
      }
      ep2.ledge = box(doorSet, 1.5, .3, 1.1, stoneMat, -1.15, .1, -9.55);
      ep2.lantern = new THREE.Group(); ep2.lantern.position.set(-2.8, .55, -11.25); doorSet.add(ep2.lantern);
      cyl(ep2.lantern, .16, .2, .1, stoneDarkMat, 0, -.45, 0, 10);
      var lampCore = ball(.13, std(0xffe0b0, .3, { emissive: 0xe89a4a, emissiveIntensity: 1.6 }), 1, 1.25, 1);
      ep2.lantern.add(lampCore); ep2.lampCore = lampCore;
      ep2.lampGlow = glowSprite(0xffb36b, 1.9, 1.9, 0); ep2.lantern.add(ep2.lampGlow);
      ep2.lampLight = new THREE.PointLight(0xffb36b, 0, 7, 2); ep2.lantern.add(ep2.lampLight);
      [-1, 1].forEach(function (s) { box(ep2.lantern, .04, .62, .04, stoneDarkMat, s * .17, -.05, 0); });
      box(ep2.lantern, .44, .05, .44, stoneDarkMat, 0, .3, 0);
      /* archive wall (left/back): scroll tubes, maps, damaged portrait */
      ep2.archive = new THREE.Group(); ep2.archive.position.set(-5.6, 0, -12.1);
      ep2.archive.rotation.y = Math.PI / 2.6; doorSet.add(ep2.archive);
      box(ep2.archive, 5.6, 5.2, .5, stoneDarkMat, 0, 2.6, -.3);
      var tubeMats = [std(0x8a6b48, .85), std(0x6d7ea3, .7), std(0x9a7c52, .85)];
      ep2.tubeCentres = [];
      for (var ti = 0; ti < 18; ti++) {
        /* director blocker: no tube on the case sightline (cols 2-3,
           lower rows) — a tube behind the glass read as passing
           through the case/pendant/key in every insert still */
        if (ti < 12) continue; /* lower rows removed: any tube at glass height reads through the case */
        var tube = cyl(ep2.archive, .11, .11, .95, tubeMats[ti % 3],
          -2.2 + (ti % 6) * .52, 1.15 + Math.floor(ti / 6) * .85, .12, 12);
        tube.rotation.z = Math.PI / 2; ep2.tubeCentres.push(tube);
        cyl(ep2.archive, .125, .125, .07, std(0xc9a24d, .45, { metalness: .7 }),
          -2.2 + (ti % 6) * .52 + .42, 1.15 + Math.floor(ti / 6) * .85, .12, 12).rotation.z = Math.PI / 2;
      }
      [-0.9].forEach(function (sx) { /* empty lower shelves where tubes were */
        box(ep2.archive, 3.4, .07, .36, stoneDarkMat, sx, .92, .1);
        box(ep2.archive, 3.4, .07, .36, stoneDarkMat, sx, 1.78, .1);
      });
      var mapTexA = textTex(256, 320, function (x, w, h) {
        x.fillStyle = "#cbb98f"; x.fillRect(0, 0, w, h);
        x.strokeStyle = "rgba(90,70,40,.8)"; x.lineWidth = 3;
        x.beginPath(); x.moveTo(30, 280); x.quadraticCurveTo(120, 170, 200, 60); x.stroke();
        x.beginPath(); x.arc(70, 90, 26, 0, 7); x.stroke();
        x.beginPath(); x.moveTo(160, 250); x.lineTo(190, 200); x.lineTo(220, 250); x.closePath(); x.stroke();
      });
      [[1.55, 3.5], [2.35, 2.2]].forEach(function (mp) {
        var mpMesh = new THREE.Mesh(new THREE.PlaneGeometry(.72, .92),
          std(0xffffff, .9, { map: mapTexA }));
        mpMesh.position.set(mp[0], mp[1], .02); mpMesh.rotation.z = .05; ep2.archive.add(mpMesh);
      });
      var portraitTex = textTex(256, 340, function (x, w, h) {
        x.fillStyle = "#2c3550"; x.fillRect(0, 0, w, h);
        x.fillStyle = "rgba(210,225,250,.75)";
        x.beginPath(); x.ellipse(128, 130, 46, 58, 0, 0, 7); x.fill();
        x.beginPath(); x.moveTo(52, 340); x.quadraticCurveTo(128, 210, 204, 340); x.closePath(); x.fill();
        x.globalCompositeOperation = "destination-out";
        var r = rng(940);
        for (var i = 0; i < 14; i++) { x.beginPath(); x.arc(90 + r() * 80, 80 + r() * 110, 8 + r() * 26, 0, 7); x.fill(); }
      });
      var portrait = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.28),
        new THREE.MeshStandardMaterial({ map: portraitTex, transparent: true, roughness: .9 }));
      portrait.position.set(1.9, 4.15, .03); ep2.archive.add(portrait);
      box(ep2.archive, 1.1, 1.44, .07, std(0x8a6b32, .5, { metalness: .55 }), 1.9, 4.15, -.02);
      /* glass case with pendant, then crescent key (same case, staged reveal) */
      ep2.caseGroup = new THREE.Group(); ep2.caseGroup.position.set(-4.35, 0, -11.55);
      ep2.caseGroup.rotation.y = .65; doorSet.add(ep2.caseGroup);
      box(ep2.caseGroup, .72, .95, .72, stoneDarkMat, 0, .48, 0);
      box(ep2.caseGroup, .84, .09, .84, stoneMat, 0, .99, 0);
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbfe0f5, roughness: .08,
        metalness: 0, transparent: true, opacity: .10, depthWrite: false });
      ep2.caseGlass = box(ep2.caseGroup, .62, .72, .62, glassMat, 0, 1.4, 0);
      ep2.caseGlass.castShadow = false; ep2.caseGlass.renderOrder = 5;
      var brassMat = std(0x8a6b32, .45, { metalness: .6 });
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) {
        box(ep2.caseGroup, .035, .74, .035, brassMat, sx * .31, 1.4, sz * .31); }); });
      box(ep2.caseGroup, .66, .035, .66, brassMat, 0, 1.05, 0);
      box(ep2.caseGroup, .66, .035, .66, brassMat, 0, 1.75, 0);
      /* dark backing inside the glass: pendant/key silhouette reads
         against it, archive tubes behind the case are occluded */
      box(ep2.caseGroup, .64, .72, .03, std(0x111a2c, .95), 0, 1.4, -.26);
      /* hinged lid: pivot on the back (local -x) edge, never floats */
      ep2.caseLidPivot = new THREE.Group();
      ep2.caseLidPivot.position.set(-.35, 1.79, 0); ep2.caseGroup.add(ep2.caseLidPivot);
      ep2.caseLid = box(ep2.caseLidPivot, .68, .07, .68, std(0x5f4a24, .5, { metalness: .55 }), .34, 0, 0);
      /* lid rim: reads as a framed lid, not a floating slab */
      box(ep2.caseLidPivot, .68, .1, .05, brassMat, .34, -.02, .32);
      box(ep2.caseLidPivot, .68, .1, .05, brassMat, .34, -.02, -.32);
      box(ep2.caseLidPivot, .05, .1, .68, brassMat, .655, -.02, 0);
      box(ep2.caseLidPivot, .05, .1, .68, brassMat, .025, -.02, 0);
      [-.22, 0, .22].forEach(function (hz) {
        var hinge = cyl(ep2.caseGroup, .045, .045, .15, brassMat, -.35, 1.79, hz, 12);
        hinge.rotation.x = Math.PI / 2;
      });
      ep2.caseGlow = glowSprite(0x8fd0ff, .72, .72, 0);
      ep2.caseGlow.position.set(0, 1.42, -.2); ep2.caseGroup.add(ep2.caseGlow);
      ep2.caseLight = new THREE.PointLight(0x8fd0ff, 0, 3, 2);
      ep2.caseLight.position.set(-4.0, 1.5, -11.2); doorSet.add(ep2.caseLight);
      /* crescent (horns up) over an open hand, shaded metal — not
         emissive white; silhouette must read at insert distance */
      ep2.pendant = new THREE.Group(); ep2.pendant.position.set(0, 1.42, .02);
      ep2.pendant.scale.setScalar(1.55); ep2.caseGroup.add(ep2.pendant);
      var pendMat = std(0x9a7434, .34, { metalness: .85, emissive: 0x2e1c06, emissiveIntensity: .5 });
      var pendDark = std(0x6d5020, .42, { metalness: .8, emissive: 0x1c1002, emissiveIntensity: .4 });
      var pendRing = new THREE.Mesh(new THREE.TorusGeometry(.135, .027, 10, 40, 3.6), pendMat);
      pendRing.rotation.z = 2.91; ep2.pendant.add(pendRing);
      [-1, 1].forEach(function (sd) { /* pointed crescent horns */
        var horn = M(new THREE.ConeGeometry(.021, .07, 10), pendMat, sd * .14, .055, 0);
        horn.rotation.z = -sd * .48; ep2.pendant.add(horn);
      });
      var pendPalm = ball(.056, pendDark, 1.35, .55, .65);
      pendPalm.position.set(0, -.165, .012); ep2.pendant.add(pendPalm);
      [-.048, -.016, .016, .048].forEach(function (fx) { /* open fingers */
        var fing = cyl(ep2.pendant, .0115, .0135, .11, pendDark, fx, -.108, .012, 8);
        fing.rotation.z = fx * 4.2;
      });
      var pendThumb = cyl(ep2.pendant, .0105, .0125, .07, pendDark, .072, -.162, .012, 8);
      pendThumb.rotation.z = -.85;
      /* crescent bow + straight shaft + two teeth, shaded steel-blue */
      ep2.key = new THREE.Group(); ep2.key.position.set(0, 1.6, .12); ep2.caseGroup.add(ep2.key);
      var keyMat = std(0x8fa6c2, .32, { metalness: .85, emissive: 0x142c46, emissiveIntensity: .55 });
      var keyDark = std(0x5d718c, .4, { metalness: .8, emissive: 0x0c1c30, emissiveIntensity: .45 });
      var keyRing = new THREE.Mesh(new THREE.TorusGeometry(.115, .027, 10, 40, 3.6), keyMat);
      keyRing.rotation.z = 2.91; ep2.key.add(keyRing);
      [-1, 1].forEach(function (sd) {
        var khorn = M(new THREE.ConeGeometry(.021, .065, 10), keyMat, sd * .12, .05, 0);
        khorn.rotation.z = -sd * .48; ep2.key.add(khorn);
      });
      var keyCollar = new THREE.Mesh(new THREE.TorusGeometry(.045, .016, 8, 20), keyDark);
      keyCollar.position.set(0, -.145, 0); keyCollar.rotation.x = Math.PI / 2; ep2.key.add(keyCollar);
      box(ep2.key, .046, .27, .046, keyMat, 0, -.27, 0);
      box(ep2.key, .13, .045, .045, keyDark, .05, -.39, 0);
      box(ep2.key, .1, .045, .045, keyDark, .038, -.315, 0);
      ep2.key.visible = false;
      /* self-unrolling scroll with the record text */
      var scrollTex = textTex(640, 300, function (x, w, h) {
        x.fillStyle = "#d8c69c"; x.fillRect(0, 0, w, h);
        var r = rng(950); speckle(x, r, w, h, 700, ["#b39d6e", "#8a744a"], .4, 4);
        x.fillStyle = "#3d2f1a"; x.textAlign = "center";
        x.font = "italic 34px Georgia, serif";
        x.fillText("When the nameless child returns,", w / 2, 118);
        x.fillText("the sleeping witness shall speak.", w / 2, 172);
        x.strokeStyle = "rgba(90,70,40,.7)"; x.lineWidth = 3;
        x.beginPath(); x.arc(w / 2, 238, 26, Math.PI * .25, Math.PI * 1.55); x.stroke();
      });
      ep2.scroll = new THREE.Mesh(new THREE.PlaneGeometry(1.35, .64),
        new THREE.MeshStandardMaterial({ map: scrollTex, roughness: .9, side: THREE.DoubleSide }));
      ep2.scroll.position.set(-4.35, 1.35, -12.78); ep2.scroll.rotation.y = .8;
      ep2.scroll.scale.x = .06; doorSet.add(ep2.scroll);
      /* guardian witness: translucent pale-blue projection, never solid */
      ep2.guardian = new THREE.Group(); ep2.guardian.position.set(0, .32, -10.2); ep2.guardian.scale.setScalar(.88);
      doorSet.add(ep2.guardian);
      var gMat = new THREE.MeshBasicMaterial({ color: 0x5ea9dd, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      ep2.guardianMat = gMat;
      var gDress = M(lathe([[.02, 0], [.52, .06], [.4, .8], [.26, 1.35], [.3, 1.62], [.16, 1.95], [.02, 2.02]], 22), gMat, 0, 0, 0, false);
      ep2.guardian.add(gDress);
      var gHead = ball(.21, gMat, .92, 1.08, .95); gHead.position.set(0, 2.22, 0); ep2.guardian.add(gHead);
      var gHair = ball(.23, gMat, 1, 1.25, 1); gHair.position.set(0, 2.3, -.07); ep2.guardian.add(gHair);
      [-1, 1].forEach(function (s) {
        var pauldron = ball(.17, gMat, 1.25, .7, 1.1); pauldron.position.set(s * .34, 1.86, 0); ep2.guardian.add(pauldron);
        var arm = M(limbGeo(.075, .05, .78), gMat, s * .42, 1.82, .04, false);
        arm.rotation.z = s * .34; ep2.guardian.add(arm);
      });
      [-1, 1].forEach(function (s) { /* face: eyes + brow, projection-pale */
        var eye = ball(.022, gMat, 1, 1.35, .5); eye.position.set(s * .07, 2.26, .185); ep2.guardian.add(eye);
      });
      var gMouth = box(ep2.guardian, .07, .012, .01, gMat, 0, 2.12, .19);
      var gCrest = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 8, 32, 4.4), gMat);
      gCrest.position.set(0, 1.68, .24); gCrest.rotation.z = 2.2; ep2.guardian.add(gCrest);
      ep2.guardianGlow = glowSprite(0x8fd0ff, 3.4, 4.6, 0);
      ep2.guardianGlow.position.set(0, 1.6, 0); ep2.guardian.add(ep2.guardianGlow);
      ep2.guardian.visible = false;
      ep2.motes = dustPoints(240, 960, 2.6, 3.2, 2.6, 0xaee2ff, .05);
      ep2.motes.position.set(0, .6, -10.2); ep2.motes.material.opacity = 0; doorSet.add(ep2.motes);
      /* floor drawer + folded map (bridge / castle / northern forest / AUREL) */
      ep2.drawer = box(doorSet, .95, .16, .7, stoneDarkMat, -1.2, -.06, -9.35);
      var mapTex = textTex(640, 480, function (x, w, h) {
        x.fillStyle = "#d8c69c"; x.fillRect(0, 0, w, h);
        var r = rng(970); speckle(x, r, w, h, 900, ["#b39d6e", "#8a744a"], .35, 4);
        x.strokeStyle = "rgba(70,54,30,.9)"; x.lineWidth = 5; x.lineCap = "round";
        x.beginPath(); x.moveTo(70, 400); x.quadraticCurveTo(300, 330, 520, 400); x.stroke(); /* bridge */
        [-.5, 0, .5].forEach(function (o) {
          x.beginPath(); x.arc(300 + o * 260, 398, 52, Math.PI, 0); x.stroke();
        });
        x.strokeRect(452, 120, 92, 150); /* castle */
        x.beginPath(); x.moveTo(452, 120); x.lineTo(498, 62); x.lineTo(544, 120); x.closePath(); x.stroke();
        x.beginPath(); x.moveTo(498, 62); x.lineTo(498, 34); x.stroke();
        for (var ti = 0; ti < 12; ti++) { /* northern forest */
          var tx = 70 + (ti % 6) * 52, ty = 84 + Math.floor(ti / 6) * 74;
          x.beginPath(); x.moveTo(tx, ty - 34); x.lineTo(tx - 20, ty + 22); x.lineTo(tx + 20, ty + 22);
          x.closePath(); x.stroke();
          x.beginPath(); x.moveTo(tx, ty + 22); x.lineTo(tx, ty + 38); x.stroke();
        }
        x.setLineDash([8, 8]); x.lineWidth = 3.4;
        x.beginPath(); x.moveTo(300, 392); x.quadraticCurveTo(330, 250, 210, 190); x.stroke();
        x.setLineDash([]);
      });
      ep2.map = new THREE.Mesh(new THREE.PlaneGeometry(.92, .69),
        new THREE.MeshStandardMaterial({ map: mapTex, roughness: .9, side: THREE.DoubleSide }));
      ep2.map.position.set(-1.2, .12, -9.35); ep2.map.rotation.x = -Math.PI / 2.4;
      ep2.map.visible = false; doorSet.add(ep2.map);
      var aurelTex = textTex(640, 110, function (x, w, h) {
        x.clearRect(0, 0, w, h);
        x.fillStyle = "rgba(30,60,110,.95)"; x.textAlign = "center";
        x.font = "600 44px Georgia, serif";
        x.fillText("AUREL \u2014 THE FIRST WITNESS", w / 2, 70);
      });
      ep2.aurel = new THREE.Mesh(new THREE.PlaneGeometry(.86, .15),
        new THREE.MeshBasicMaterial({ map: aurelTex, transparent: true, opacity: 0, depthWrite: false }));
      ep2.aurel.position.set(0, -.2, .012); ep2.map.add(ep2.aurel);
      ep2.mapGlow = glowSprite(0x8fd0ff, 1.6, 1.2, 0); doorSet.add(ep2.mapGlow);
      /* violet seam under the door + spell strike (Lucien only) */
      ep2.violetSeam = glowSprite(0x9a5cff, 3.3, .68, 0);
      ep2.violetSeam.position.set(0, .14, -1.8); doorSet.add(ep2.violetSeam);
      ep2.violetLight = new THREE.PointLight(0x9a5cff, 0, 8, 2);
      ep2.violetLight.position.set(.55, 1.7, -1.05); doorSet.add(ep2.violetLight);
      ep2.spell = glowSprite(0xb07fff, 1.7, 2.4, 0);
      ep2.spell.position.set(.85, 1.85, -2.95); doorSet.add(ep2.spell);
      /* violet backlight OUTSIDE the door, behind Lucien: his dark
         figure silhouettes against it in the crack (b34-36) */
      ep2.crackGlow = glowSprite(0x8a4fff, 2.3, 3.6, 0);
      ep2.crackGlow.position.set(.68, 1.75, -.35); doorSet.add(ep2.crackGlow);
    })();

    function aimCord(c, ax, ay, az, bx, by, bz) {
      var dx = bx - ax, dy = by - ay, dz = bz - az;
      var len = Math.max(.01, Math.hypot(dx, dy, dz));
      c.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      c.scale.set(1, len, 1);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx / len, dy / len, dz / len));
    }
    function gateOpenAt(f) { return 1; } /* Ep4 opened the Gate; Ep5 keeps it open */
    function shutterAt(f) {
      /* 1 = descended (Ep4 final). Held through the witness beats,
         then every shutter rises as the key turns (beats 14-15). */
      return 1 - ss((f - 1720) / 210);
    }
    function keyTurnAt(f) { return ss((f - 1680) / 85); } /* beat 14 */
    var _elaraMats = null;
    function setElaraOpacity(o) {
      if (!_elaraMats) {
        /* clone every Elara material first: memory fading must never
           leak into a material shared with the present timeline */
        _elaraMats = [];
        var cloned = new Map();
        elara.root.traverse(function (c) {
          if (c.material && c.material.opacity !== undefined) {
            var ms = Array.isArray(c.material) ? c.material : [c.material];
            var out = ms.map(function (m) {
              if (!cloned.has(m)) {
                var cm = m.clone();
                cm.userData._op0 = m.opacity;
                cm.userData._tr0 = m.transparent;
                cm.userData._dw0 = m.depthWrite;
                cloned.set(m, cm); _elaraMats.push(cm);
              }
              return cloned.get(m);
            });
            c.material = Array.isArray(c.material) ? out : out[0];
          }
        });
      }
      _elaraMats.forEach(function (m) {
        m.transparent = o < .999 || m.userData._tr0;
        m.opacity = m.userData._op0 * o;
        m.depthWrite = o > .999 ? m.userData._dw0 : o > .6;
      });
    }
    function updateEp5(f, pulse) {
      doorSet.children.forEach(function (c) {
        c.visible = (c === ep4.group || c === ep5.group || c === ep2.map ||
                     c === ep2.mapGlow || c === ep2.key ||
                     ep5.guards.indexOf(c) >= 0);
      });
      ep2.guardian.visible = false;
      watcher.visible = false;
      driftDust(ep4.dust, f, true);
      var dawn = K(f, [[1, 0], [2669, 0], [2922, .55], [3432, .82], [4320, 1]]);
      ep4.beamMat.opacity = .05 * (1 - dawn);
      ep4.dawnGlow.material.opacity = .18 * (1 - dawn) + .3 * dawn;
      ep4.dawnLight.intensity = 5 + 9 * dawn;
      ep5.shaftMat.opacity = .13 * dawn;
      ep5.riverGlow.material.opacity = .4 * dawn;
      ep5.winMat.opacity = .85 * ss((f - 3432) / 300);
      /* Mira: hood down; amber lantern lit, dimming into morning;
         binding charm UNLIT all film (witness, not binding) */
      mira.hood.visible = false;
      var flick = 1 + Math.sin(f * 1.9) * .06 + Math.sin(f * 4.7 + 1) * .045;
      var lampK = 1 - .55 * dawn;
      mira.lampGlow.material.opacity = .82 * flick * lampK;
      mira.lampLight.intensity = 9.5 * flick * lampK;
      mira.lampCore.material.emissiveIntensity = 2.25 * flick * lampK;
      mira.lampGlass.material.opacity = .36;
      mira.lantern.rotation.x = Math.sin(f * .34) * .09;
      mira.lantern.rotation.z = Math.cos(f * .29) * .07;
      mira.charmGlow.material.opacity = .1;
      mira.charmMat.emissiveIntensity = .35;
      birthmark.material.opacity = .45; /* faint, ordinary, never glows */
      /* Lucien: violet dies with his choice — no cords, no aura,
         gemstone dark from beat 6 (pose aura track fades it) */
      ep4.tunnelGlow.material.opacity = 0;
      ep4.violet.mat.opacity = 0;
      ep4.violetLight.intensity = 0;
      ep4.amber.mat.opacity = 0;
      ep4.amberLight.intensity = 0;
      /* Gate already open; pale-blue ancient light answers the
         turning key and the witnessed names */
      var open = gateOpenAt(f);
      ep4.gateL.position.x = -1.15 - open * 2.2;
      ep4.gateR.position.x = 1.15 + open * 2.2;
      var lines = K(f, [[1, .45], [1653, .45], [1780, 1], [2160, .8],
        [2796, .55], [4320, .4]]);
      ep4.lineMat.opacity = lines * .8;
      ep4.gateGlowMat.opacity = .05 + lines * .3;
      ep4.gateLight.intensity = lines * 12;
      ep4.lockGlow.material.opacity = lines * .55;
      var names = K(f, [[1, .55], [1653, .55], [1907, 1], [2669, .85], [4320, .7]]);
      ep4.namesMat.emissiveIntensity = .1 + names * .85;
      ep4.nameLight.intensity = names * 11;
      var sh = shutterAt(f);
      ep4.shutterL.position.y = lerp(4.6, .4, sh);
      ep4.shutterR.position.y = lerp(4.6, .4, sh);
      /* guards arrive beat 19, hold south of the lock, faces hidden */
      var gIn = ss((f - 2288) / 110);
      ep5.guards.forEach(function (gd, i) {
        gd.visible = f >= 2288;
        var gx = i ? 1.7 : -1.7;
        gd.position.set(gx, -2.6, lerp(85.6, 89.3, gIn) + (i ? .35 : 0)); /* doorSet local */
        gd.rotation.y = Math.sin(f * .04 + i * 2) * .03;
        gd.userData.eyes.forEach(function (e) { e.material.opacity = .22; });
      });
      /* birds cross the morning sky from beat 23 */
      ep5.birds.forEach(function (b, i) {
        var bt = ((f - 2796) / 24 + i * 7.3) % 46;
        b.visible = f >= 2796;
        b.position.set(-14 + bt * .62, 5.6 + Math.sin(i * 2.1) * 1.1 + Math.sin(f * .3 + i) * .12,
                       58 - i * 3.4 - bt * .34);
        b.rotation.y = 2.25;
        b.children.forEach(function (w, wi) {
          w.rotation.z = (wi ? 1 : -1) * (.5 + Math.sin(f * .85 + i * 1.7) * .38);
        });
      });
      /* ---- props: map folded at Kael's belt all film ---- */
      var kp = resolvedKael(f);
      var yr = kp.yaw * DEG, fx = Math.sin(yr), fz = Math.cos(yr);
      ep2.map.visible = f < 4067; /* hidden with Kael, beats 33-34 */
      ep2.map.position.set(kp.x - DX - fz * .24 + fx * .08,
        (kp.y || 0) + .94 - (kp.kneel || 0) * .3,
        kp.z + fx * .24 + fz * .08);
      ep2.map.rotation.set(-.95, yr, Math.sin(f * .05) * .015);
      ep2.map.scale.set(.34, .35, 1);
      if (ep2.aurel) ep2.aurel.material.opacity = .16;
      ep2.mapGlow.position.copy(ep2.map.position);
      ep2.mapGlow.visible = f < 4067;
      ep2.mapGlow.material.opacity = .02;
      /* ---- the crescent key: inserted unturned (Ep4 match), turned
         by ordinary effort in beat 14, left in the lock, archive open ---- */
      if (ep2.key.parent !== doorSet) doorSet.add(ep2.key);
      ep2.key.visible = true;
      var turn = keyTurnAt(f);
      var tremble = f < 255 ? Math.sin(f * 2.6) * .008 * (1 - f / 255) : 0;
      var strain = (f >= 1653 && f < 1780) ? Math.sin(f * 1.7) * .004 : 0;
      ep2.key.position.set(tremble + strain, -1.58, 92.5);
      ep2.key.rotation.set(1.15, .4 + turn * 1.85, .1 + turn * .35);
      ep2.key.scale.set(1.05, 1.05, 1.05);
      /* ---- Aurel's token: worn, then placed beside the lock (beat 4),
         left there as witness ---- */
      var place = ss((f - 430) / 55);
      if (place <= 0) {
        if (aurel.token.parent !== aurel.torso) {
          aurel.torso.add(aurel.token);
          aurel.token.position.set(0, .425, .135);
          aurel.token.rotation.set(0, 0, 2.35);
          aurel.token.scale.set(1, 1, 1);
        }
      } else {
        if (aurel.token.parent !== doorSet) doorSet.add(aurel.token);
        var ap = resolvedAurel(f);
        var ayr = ap.yaw * DEG;
        var hx = ap.x - DX + Math.sin(ayr) * .48, hz = ap.z + Math.cos(ayr) * .48;
        var hy = (ap.y || 0) + 1.18;
        aurel.token.position.set(lerp(hx, .3, place), lerp(hy, -1.58, place),
                                 lerp(hz, 92.28, place));
        aurel.token.rotation.set(lerp(0, 1.25, place), 0, 2.35);
        var ts = lerp(1, 1.7, place);
        aurel.token.scale.set(ts, ts, ts);
      }
    }


    /* ================= EPISODE 03 sets =================
       One continuous northward world in doorSet-local coordinates:
       archive chamber (z<2) -> west corridor -> ruined courtyard ->
       northern forest + fire alcove -> ravine footbridge ->
       ivy watchtower -> hidden stair + buried road. Pale blue =
       ancient/guardian/fox/map. Violet = Lucien only. Amber = Mira's
       lantern/charm only (the alcove fire is natural flame). */
    var ep3 = { trees: [], hunters: [] };
    (function buildEp3() {
      var pineMat = std(0x16281e, .95, { flatShading: true });
      var pineMat2 = std(0x1d3526, .95, { flatShading: true });
      var trunkMat = std(0x2e2118, .92);
      var rockMat = std(0x46536e, .95, { map: bridgeTex, flatShading: true });
      var groundMat = std(0x24382c, .94, { map: slabTex });
      var trailMat = std(0x4a3a28, .92, { map: slabTex });
      function grp(parent) { var g = new THREE.Group(); parent.add(g); return g; }
      ep3.corridor = grp(doorSet); ep3.courtyard = grp(doorSet);
      ep3.forest = grp(doorSet); ep3.bridge = grp(doorSet);
      ep3.towerSet = grp(doorSet); ep3.stairSet = grp(doorSet);

      /* ---- west escape corridor (x -7.6..-5.0, z -11..5) ---- */
      var innerWall = box(ep3.corridor, .45, 5.2, 12.1, stoneDarkMat, -5.05, 2.6, -1.75);
      for (var bz = -10; bz <= 4; bz += 2.8)
        box(ep3.corridor, 2.9, .34, .42, woodDarkMat, -6.3, 3.35, bz);
      /* the low beam Kael ducks under (beat 7) */
      ep3.lowBeam = box(ep3.corridor, 2.9, .3, .36, woodMat, -6.3, 1.98, -2.0);
      box(ep3.corridor, .3, 1.1, .3, woodDarkMat, -7.35, 1.45, -2.0);
      /* stone slab that drops behind him (beat 7) */
      ep3.slab = box(ep3.corridor, 2.5, 3.4, .34, stoneMat, -6.3, 4.6, -.55);
      ep3.slab.rotation.x = .06;
      rocks(ep3.corridor, 1201, 14, -7.3, -5.4, -9, 4.5, .16);
      var corrGlow = glowSprite(0x8fd0ff, 2.6, 3.2, 0);
      corrGlow.position.set(-6.2, 1.7, -10.4); ep3.corridor.add(corrGlow);
      ep3.corrLight = new THREE.PointLight(0x8fd0ff, 0, 9, 1.6);
      ep3.corrLight.position.set(-6.2, 2.5, -2.2); ep3.corridor.add(ep3.corrLight);
      ep3.corrGlow = corrGlow;
      ep3.corrDust = dustPoints(220, 1202, 2.2, 3.2, 14, 0x9fc4ee, .04);
      ep3.corrDust.position.set(-6.3, .2, -3); ep3.corrDust.material.opacity = .3;
      ep3.corridor.add(ep3.corrDust);
      /* portal where the corridor pierces the chamber facade */
      var portal = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.1),
        new THREE.MeshBasicMaterial({ color: 0x05080f }));
      portal.position.set(-6.2, 1.55, -1.44); ep3.corridor.add(portal);
      box(ep3.corridor, .22, 3.3, .5, stoneMat, -7.08, 1.65, -1.8);
      box(ep3.corridor, .22, 3.3, .5, stoneMat, -5.32, 1.65, -1.8);
      box(ep3.corridor, 1.98, .34, .5, stoneMat, -6.2, 3.27, -1.8);
      /* fallen pillar blocking Lucien (beat 6): pivot at its base */
      ep3.pillarPivot = new THREE.Group();
      ep3.pillarPivot.position.set(-2.55, 0, -6.55); doorSet.add(ep3.pillarPivot);
      cyl(ep3.pillarPivot, .3, .38, 4.6, stoneMat, 0, 2.3, 0, 16);
      box(ep3.pillarPivot, .95, .42, .95, stoneDarkMat, 0, 4.75, 0);
      box(ep3.pillarPivot, 1.0, .5, 1.0, stoneDarkMat, 0, .25, 0);
      ep3.pillarDust = dustPoints(160, 1203, 3.4, 2.6, 2.4, 0xbdd4ee, .05);
      ep3.pillarDust.position.set(-1.4, .2, -6.5); ep3.pillarDust.material.opacity = 0;
      doorSet.add(ep3.pillarDust);
      ep3.shakeDust = dustPoints(300, 1204, 9, 5.5, 12, 0x9fc4ee, .045);
      ep3.shakeDust.position.set(0, .4, -8.5); ep3.shakeDust.material.opacity = .12;
      doorSet.add(ep3.shakeDust);

      /* ---- ruined courtyard (z 4..17) ---- */
      groundPlane(ep3.courtyard, 30, 20, wetGroundMat, .005, 10.5);
      /* city wall across the south, arch over the corridor exit */
      var cityWall = wallWithArches(22, 6.2, [[-6.2, 2.3, 3.9], [1.5, 2.6, 4.3]], stoneDarkMat, .8);
      cityWall.position.set(0, 0, 4.4); ep3.courtyard.add(cityWall);
      for (var bx = -10.5; bx <= 10.5; bx += 1.05)
        box(ep3.courtyard, .62, .66, .7, stoneDarkMat, bx, 6.5, 4.55);
      /* ruined side walls + broken columns */
      [[-8.6, 10, .7, 5.2, 11], [8.6, 10.5, .7, 4.4, 10], [-8.6, 16.5, .7, 3.4, 3],
       [8.6, 16, .7, 3.0, 2.6]].forEach(function (w) {
        box(ep3.courtyard, w[2], w[3], w[4], stoneDarkMat, w[0], w[3] / 2, w[1]);
      });
      [[-5.8, 12.5, 2.6], [5.6, 9.5, 3.4], [6.4, 14.5, 1.7], [-6.6, 15.5, 1.3]].forEach(function (c) {
        cyl(ep3.courtyard, .34, .42, c[2], stoneMat, c[0], c[2] / 2, c[1], 16);
        box(ep3.courtyard, 1.0, .4, 1.0, stoneDarkMat, c[0], .2, c[1]);
      });
      rocks(ep3.courtyard, 1211, 22, -8, 8, 5.5, 16.5, .22);
      /* castle towers glowing in the distance (east) */
      [[17, 20, 2.2, 13], [21, 14, 1.7, 10.5], [15.5, 9, 1.4, 8.5]].forEach(function (t, ti) {
        cyl(ep3.courtyard, t[2] * .88, t[2] * 1.08, t[3], stoneDarkMat, t[0], t[3] / 2, t[1], 18);
        var roof = M(new THREE.ConeGeometry(t[2] * 1.25, 3.6, 18), std(0x1c2440, .85),
          t[0], t[3] + 1.8, t[1]);
        ep3.courtyard.add(roof);
        var rr = rng(1220 + ti);
        for (var wi = 0; wi < 9; wi++) {
          var win = glowSprite(rr() > .35 ? 0xffc476 : 0x8fc0ff, .55, .8, .75);
          win.position.set(t[0] - t[2] * .92, 1.6 + rr() * (t[3] - 2.6), t[1] + (rr() - .5) * t[2]);
          ep3.courtyard.add(win);
        }
      });

      /* ---- northern forest (z 12..48) ---- */
      var fGround = groundPlane(ep3.forest, 34, 42, groundMat, .002, 30);
      fGround.position.x = 0;
      /* trail: courtyard -> fork -> ravine lane -> bridge -> tower */
      function trailSeg(x0, z0, x1, z1, w) {
        var len = Math.hypot(x1 - x0, z1 - z0);
        var m = M(new THREE.PlaneGeometry(w || 2.1, len), trailMat,
          (x0 + x1) / 2, .012, (z0 + z1) / 2, false);
        m.rotation.x = -Math.PI / 2;
        m.rotation.z = Math.atan2(x1 - x0, z1 - z0);
        m.receiveShadow = true; ep3.forest.add(m); return m;
      }
      trailSeg(-2.4, 9, -1.2, 20.5); trailSeg(-1.2, 20.5, -2.4, 24.5);
      trailSeg(-2.4, 24.5, -2.4, 30.2); trailSeg(-2.35, 39.2, -.8, 45.5);
      trailSeg(.8, 23.5, 3.6, 27.5, 1.6); /* exposed ridge path, not taken */
      function pine(parent, x, z, s, seed, solid) {
        var g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
        cyl(g, .09 * s, .16 * s, 2.2 * s, trunkMat, 0, 1.1 * s, 0, 10);
        var rr = rng(seed);
        for (var i = 0; i < 4; i++) {
          var cone = M(new THREE.ConeGeometry((1.35 - i * .27) * s, 2.1 * s, 9),
            i % 2 ? pineMat : pineMat2, (rr() - .5) * .14, (2.1 + i * 1.05) * s, (rr() - .5) * .14);
          cone.rotation.y = rr() * 3; g.add(cone);
        }
        if (solid !== false) ep3.trees.push({ x: x, z: z, r: .24 * s });
        return g;
      }
      var tr = rng(1230);
      for (var ti = 0; ti < 64; ti++) {
        var tz = 12.5 + tr() * 35;
        var side = tr() > .5 ? 1 : -1;
        var tx = side * (5.6 + tr() * 6.5);
        pine(ep3.forest, tx, tz, .85 + tr() * .85, 1300 + ti);
      }
      /* nearer framing pines, clear of paths and camera lanes */
      [[-5.2, 15.5], [5.4, 17.5], [-5.4, 21.5], [5.2, 22.5], [-5.6, 26],
       [4.8, 29.5], [-6.2, 33], [3.9, 36.5], [-5.8, 41], [5.6, 43.5],
       [-5.0, 45.5], [6.0, 47]].forEach(function (p, i) {
        pine(ep3.forest, p[0], p[1], 1.05 + (i % 3) * .22, 1400 + i);
      });
      pine(ep3.forest, 7.3, 25.6, 1.35, 1499); /* the watcher's tree */
      rocks(ep3.forest, 1241, 30, -8.5, 8.5, 13, 47, .2);
      /* wet grass tufts + pine roots along the trail */
      var grassMat = std(0x2c4a34, .95, { side: THREE.DoubleSide });
      var gr = rng(1250);
      for (var gi = 0; gi < 90; gi++) {
        var gx = (gr() - .5) * 13, gz = 13 + gr() * 34;
        if (Math.abs(gx + 1.6) < 1.3 && gz < 30) gx += gx < -1.6 ? -1.6 : 1.6;
        var tuft = M(new THREE.ConeGeometry(.13 + gr() * .12, .34 + gr() * .3, 6),
          grassMat, gx, .16, gz, false);
        tuft.rotation.z = (gr() - .5) * .35; ep3.forest.add(tuft);
      }
      /* fresh boot prints beside the path (beat 17) */
      var printMat = new THREE.MeshBasicMaterial({ color: 0x14100a, transparent: true, opacity: .72 });
      for (var pi = 0; pi < 9; pi++) {
        var pr = new THREE.Mesh(new THREE.CircleGeometry(.085, 12), printMat);
        pr.rotation.x = -Math.PI / 2; pr.rotation.z = .25 + (pi % 2) * .2;
        pr.scale.set(.62, 1.5, 1);
        pr.position.set(-.35 + (pi % 2) * .34, .02, 19.2 + pi * .42);
        pr.renderOrder = 2; ep3.forest.add(pr);
      }
      /* sheltered fire alcove (west, z~14.6) */
      [[-4.9, 13.6, .8], [-5.2, 14.8, 1.0], [-4.8, 16.0, .85], [-4.0, 16.5, .6]].forEach(function (rk) {
        var rock = M(new THREE.DodecahedronGeometry(rk[2], 0), rockMat, rk[0], rk[2] * .55, rk[1]);
        rock.scale.y = .82; rock.rotation.set(rk[0], rk[1], 0); ep3.forest.add(rock);
        ep3.trees.push({ x: rk[0], z: rk[1], r: rk[2] * .8 });
      });
      var log1 = cyl(ep3.forest, .13, .15, 1.7, trunkMat, -3.15, .15, 13.75, 10);
      log1.rotation.z = Math.PI / 2; log1.rotation.y = .5;
      var log2 = cyl(ep3.forest, .12, .14, 1.5, trunkMat, -2.55, .14, 15.55, 10);
      log2.rotation.z = Math.PI / 2; log2.rotation.y = -.7;
      ep3.fire = new THREE.Group(); ep3.fire.position.set(-3.35, 0, 14.65);
      ep3.forest.add(ep3.fire);
      for (var li = 0; li < 6; li++) {
        var a = li / 6 * 6.28;
        var st = M(new THREE.DodecahedronGeometry(.13, 0), rockMat,
          Math.cos(a) * .34, .07, Math.sin(a) * .34);
        ep3.fire.add(st);
        var lg = cyl(ep3.fire, .035, .045, .55, woodDarkMat, Math.cos(a) * .12, .07, Math.sin(a) * .12, 8);
        lg.rotation.z = Math.PI / 2.4; lg.rotation.y = -a;
      }
      ep3.fireFlames = [];
      [0, 1.05, 2.1].forEach(function (ry, i) {
        var fl = new THREE.Mesh(new THREE.PlaneGeometry(.42, .72),
          new THREE.MeshBasicMaterial({ map: flameTex, color: 0xffa04a, transparent: true,
            opacity: 0, depthWrite: false, side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending }));
        fl.position.y = .34; fl.rotation.y = ry; ep3.fire.add(fl);
        ep3.fireFlames.push(fl);
      });
      ep3.fireGlow = glowSprite(0xff9040, 2.6, 2.2, 0);
      ep3.fireGlow.position.y = .42; ep3.fire.add(ep3.fireGlow);
      ep3.fireLight = new THREE.PointLight(0xff9040, 0, 9, 2);
      ep3.fireLight.position.y = .7; ep3.fire.add(ep3.fireLight);
      ep3.embers = dustPoints(90, 1260, .7, 1.6, .7, 0xffb45e, .035);
      ep3.embers.position.set(-3.35, .25, 14.65); ep3.embers.material.opacity = 0;
      ep3.forest.add(ep3.embers);
      /* mist banks in the trees */
      ep3.mist = [];
      var mr = rng(1270);
      for (var mi = 0; mi < 14; mi++) {
        var ms = glowSprite(0x8fa8c8, 7 + mr() * 7, 1.6 + mr() * 1.4, .1);
        ms.position.set((mr() - .5) * 15, .8 + mr() * 1.3, 14 + mr() * 33);
        ms.userData.x0 = ms.position.x;
        ep3.forest.add(ms); ep3.mist.push(ms);
      }
      /* violet flare beyond the trees (beat 25, Lucien's trail) */
      ep3.violetFlare = glowSprite(0x8a4fff, 5.5, 7.5, 0);
      ep3.violetFlare.position.set(-1.2, 3.4, 21.5); ep3.forest.add(ep3.violetFlare);
      ep3.violetFlareLight = new THREE.PointLight(0x8a4fff, 0, 16, 2);
      ep3.violetFlareLight.position.set(-1.2, 3, 23); ep3.forest.add(ep3.violetFlareLight);

      /* ---- ravine + footbridge (lane x=-2.4, z 27..42) ---- */
      [[-5.4, 34.5, 1.7, 15], [0.9, 34.5, 1.1, 15]].forEach(function (w) {
        var wall = box(ep3.bridge, w[2], 4.6, w[3], rockMat, w[0], .9, w[1]);
        wall.rotation.y = w[0] < 0 ? .04 : -.04;
      });
      rocks(ep3.bridge, 1281, 26, -5.6, .8, 27.5, 41.5, .3);
      var streamTex = ctex(256, 256, function (x, w, h) {
        x.fillStyle = "#14263f"; x.fillRect(0, 0, w, h);
        var r2 = rng(1290);
        for (var i = 0; i < 130; i++) {
          x.strokeStyle = "rgba(150,195,240," + (.14 + r2() * .4) + ")";
          x.lineWidth = 1 + r2() * 2.4;
          var y = r2() * h;
          x.beginPath(); x.moveTo(r2() * w * .5, y);
          x.quadraticCurveTo(w * .5, y + (r2() - .5) * 14, w * (.55 + r2() * .45), y);
          x.stroke();
        }
      }, 3, 2);
      ep3.streamTex = streamTex;
      var stream = M(new THREE.PlaneGeometry(9, 5.6),
        new THREE.MeshStandardMaterial({ map: streamTex, color: 0x9fc4ee, roughness: .12,
          metalness: .15, transparent: true, opacity: .94 }), -2.4, -1.28, 34.6, false);
      stream.rotation.x = -Math.PI / 2; ep3.bridge.add(stream);
      ep3.stream = stream;
      /* bridge: posts, planks (two missing), rope rails */
      ep3.planks = [];
      for (var pz = 30.1; pz <= 39.0; pz += .52) {
        if (Math.abs(pz - 32.7) < .2 || Math.abs(pz - 36.9) < .2) continue; /* missing */
        var plank = box(ep3.bridge, 1.14, .07, .44, (ep3.planks.length % 2) ? woodMat : woodDarkMat,
          -2.4 + Math.sin(pz * 2.2) * .02, .52 + Math.sin((pz - 30.1) / 8.9 * Math.PI) * .09, pz);
        plank.rotation.y = Math.sin(pz * 3.1) * .03;
        ep3.planks.push(plank);
      }
      [[-3.05, 29.9], [-1.75, 29.9], [-3.05, 39.2], [-1.75, 39.2]].forEach(function (p) {
        cyl(ep3.bridge, .07, .09, 1.75, woodDarkMat, p[0], .85, p[1], 10);
        var cap = ball(.085, woodMat); cap.position.set(p[0], 1.76, p[1]); ep3.bridge.add(cap);
      });
      function rope(x, z0, z1, y0, sag, mat) {
        var pts = [];
        for (var i = 0; i <= 16; i++) {
          var t = i / 16;
          pts.push(new THREE.Vector3(x, y0 - Math.sin(t * Math.PI) * sag, lerp(z0, z1, t)));
        }
        var m = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, .026, 7),
          mat || std(0x8a744e, .92));
        ep3.bridge.add(m); return m;
      }
      ep3.ropeWest = rope(-3.02, 29.9, 39.2, 1.62, .34);
      ep3.ropeEast = rope(-1.78, 29.9, 39.2, 1.62, .34);
      rope(-3.02, 29.9, 39.2, .98, .3); rope(-1.78, 29.9, 39.2, .98, .3);
      /* snapped east rope: two dangling ends (beat 23) */
      ep3.ropeSnapA = rope(-1.78, 34.2, 36.05, 1.44, .1);
      ep3.ropeSnapB = rope(-1.78, 36.35, 38.6, 1.5, .12);
      ep3.ropeSnapA.visible = ep3.ropeSnapB.visible = false;
      ep3.ropeSnapA.position.y = -.34; ep3.ropeSnapB.position.y = -.22;
      /* amber binding rings Mira's charm sets on the west rope (beat 24) */
      ep3.bindRings = [];
      for (var bi = 0; bi < 3; bi++) {
        var ring = M(new THREE.TorusGeometry(.09 + bi * .035, .013, 8, 26),
          new THREE.MeshBasicMaterial({ color: 0xffb45e, transparent: true, opacity: 0,
            depthWrite: false, blending: THREE.AdditiveBlending }),
          -3.02, 1.34, 33.4 + bi * .5, false);
        ring.rotation.x = .4; ep3.bridge.add(ring); ep3.bindRings.push(ring);
      }
      ep3.bindGlow = glowSprite(0xffb45e, 1.7, 1.7, 0);
      ep3.bindGlow.position.set(-3.0, 1.35, 33.9); ep3.bridge.add(ep3.bindGlow);

      /* ---- ivy watchtower (centre 0,52, r 3.2) ---- */
      var tower = cyl(ep3.towerSet, 2.95, 3.35, 10.6, stoneDarkMat, 0, 5.3, 52, 26);
      cyl(ep3.towerSet, 3.3, 3.05, .7, stoneMat, 0, 10.85, 52, 26);
      var troof = M(new THREE.ConeGeometry(3.9, 3.4, 26), std(0x1e2c26, .88), 0, 12.9, 52);
      ep3.towerSet.add(troof);
      /* bell arch + bell under the roof, south face */
      box(ep3.towerSet, 1.15, 1.7, .5, stoneMat, 0, 9.35, 49.35);
      var bellArch = new THREE.Mesh(new THREE.CircleGeometry(.42, 20),
        new THREE.MeshBasicMaterial({ color: 0x05080f }));
      bellArch.position.set(0, 9.5, 49.08); bellArch.rotation.y = Math.PI;
      ep3.towerSet.add(bellArch);
      ep3.bell = new THREE.Group(); ep3.bell.position.set(0, 9.82, 49.22);
      ep3.towerSet.add(ep3.bell);
      var bellBody = M(lathe([[.02, 0], [.3, -.06], [.34, -.3], [.4, -.52], [.44, -.6]], 20),
        std(0x8a743f, .38, { metalness: .85 }), 0, 0, 0);
      ep3.bell.add(bellBody);
      /* door, crescent carving, hidden slot */
      var doorShape = new THREE.Shape();
      doorShape.moveTo(-.62, 0); doorShape.lineTo(-.62, 1.9);
      doorShape.quadraticCurveTo(-.62, 2.75, 0, 2.95);
      doorShape.quadraticCurveTo(.62, 2.75, .62, 1.9); doorShape.lineTo(.62, 0);
      doorShape.closePath();
      var tDoor = new THREE.Mesh(new THREE.ShapeGeometry(doorShape, 14), std(0x1c150e, .92));
      tDoor.position.set(0, 0, 48.72); tDoor.rotation.y = Math.PI; ep3.towerSet.add(tDoor);
      var doorFrame = M(new THREE.TorusGeometry(.78, .09, 10, 28, Math.PI), stoneMat, 0, 2.15, 48.7);
      doorFrame.rotation.y = Math.PI; ep3.towerSet.add(doorFrame);
      [-1, 1].forEach(function (s) {
        box(ep3.towerSet, .2, 2.2, .3, stoneMat, s * .74, 1.1, 48.72);
      });
      var crescent = M(new THREE.TorusGeometry(.34, .045, 10, 36, 4.1),
        std(0x9fc4ee, .5, { emissive: 0x2f6fae, emissiveIntensity: .55 }), 0, 3.55, 48.62);
      crescent.rotation.z = 2.35; crescent.rotation.y = Math.PI; ep3.towerSet.add(crescent);
      ep3.crescent = crescent;
      ep3.crescentGlow = glowSprite(0x8fd0ff, 1.7, 1.7, 0);
      ep3.crescentGlow.position.set(0, 3.55, 48.45); ep3.towerSet.add(ep3.crescentGlow);
      ep3.slot = box(ep3.towerSet, .1, .3, .06,
        std(0x0a101e, .6, { emissive: 0x2f6fae, emissiveIntensity: .2 }), 0, 3.12, 48.66);
      ep3.slotGlow = glowSprite(0x8fd0ff, .8, .8, 0);
      ep3.slotGlow.position.set(0, 3.12, 48.5); ep3.towerSet.add(ep3.slotGlow);
      /* memory window: circular vision of the old kingdom */
      var memTex = ctex(512, 512, function (x, w, h) {
        var g = x.createRadialGradient(256, 210, 30, 256, 256, 270);
        g.addColorStop(0, "#f2d9a8"); g.addColorStop(.55, "#c9a86e"); g.addColorStop(1, "#5d4a30");
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        var r3 = rng(1310);
        x.fillStyle = "rgba(70,52,34,.9)";
        for (var i = 0; i < 7; i++) { /* square buildings */
          var bw = 52 + r3() * 44, bh = 90 + r3() * 110, bx2 = 26 + i * 68;
          x.fillRect(bx2, 330 - bh, bw, bh);
          x.beginPath(); x.moveTo(bx2 - 4, 330 - bh); x.lineTo(bx2 + bw / 2, 292 - bh);
          x.lineTo(bx2 + bw + 4, 330 - bh); x.closePath(); x.fill();
        }
        /* banners */
        ["#7d2c34", "#2c4a7d", "#7d2c34", "#3d6b4a"].forEach(function (col, i) {
          var bx3 = 92 + i * 108;
          x.fillStyle = "#3a2c1c"; x.fillRect(bx3, 78, 5, 190);
          x.fillStyle = col;
          x.beginPath(); x.moveTo(bx3 + 5, 84); x.lineTo(bx3 + 58, 96);
          x.lineTo(bx3 + 5, 128); x.closePath(); x.fill();
        });
        /* crowd: heads and shoulders, no faces */
        for (var ci = 0; ci < 130; ci++) {
          var cx = 30 + r3() * 452, cy = 356 + r3() * 118, cr = 7 + r3() * 8;
          x.fillStyle = "rgba(" + (52 + r3() * 40 | 0) + "," + (40 + r3() * 30 | 0) + ",30,.92)";
          x.beginPath(); x.arc(cx, cy, cr, 0, 7); x.fill();
          x.beginPath(); x.ellipse(cx, cy + cr * 1.7, cr * 1.5, cr * 1.25, 0, 0, 7); x.fill();
        }
        /* guardian beside a child whose face is obscured by light */
        x.fillStyle = "rgba(24,32,52,.96)";
        x.beginPath();
        x.moveTo(216, 196); x.quadraticCurveTo(258, 226, 262, 330);
        x.quadraticCurveTo(264, 410, 280, 462); x.lineTo(156, 462);
        x.quadraticCurveTo(172, 410, 176, 330); x.quadraticCurveTo(180, 226, 216, 196);
        x.fill();
        x.beginPath(); x.arc(218, 192, 27, 0, 7); x.fill();
        x.fillStyle = "rgba(226,234,248,.96)";
        x.beginPath(); x.ellipse(310, 392, 30, 58, .12, 0, 7); x.fill();
        var cg = x.createRadialGradient(312, 322, 2, 312, 322, 42);
        cg.addColorStop(0, "rgba(255,250,235,1)"); cg.addColorStop(1, "rgba(255,250,235,0)");
        x.fillStyle = cg; x.beginPath(); x.arc(312, 322, 42, 0, 7); x.fill();
        /* crescent mark on the child's cloak */
        x.strokeStyle = "rgba(70,110,170,.95)"; x.lineWidth = 6; x.lineCap = "round";
        x.beginPath(); x.arc(310, 404, 17, Math.PI * .3, Math.PI * 1.55); x.stroke();
      });
      ep3.memoryWin = new THREE.Mesh(new THREE.CircleGeometry(1.08, 40),
        new THREE.MeshBasicMaterial({ map: memTex, transparent: true, opacity: 0,
          depthWrite: false }));
      ep3.memoryWin.position.set(0, 5.55, 48.86); ep3.memoryWin.rotation.y = Math.PI;
      ep3.towerSet.add(ep3.memoryWin);
      var winFrame = M(new THREE.TorusGeometry(1.12, .09, 10, 40), stoneMat, 0, 5.55, 48.84);
      ep3.towerSet.add(winFrame);
      var winDark = new THREE.Mesh(new THREE.CircleGeometry(1.08, 40),
        new THREE.MeshBasicMaterial({ color: 0x0a1220 }));
      winDark.position.set(0, 5.55, 48.9); winDark.rotation.y = Math.PI;
      ep3.towerSet.add(winDark);
      ep3.memoryGlow = glowSprite(0xbfd8f2, 4.6, 4.6, 0);
      ep3.memoryGlow.position.set(0, 5.55, 48.4); ep3.towerSet.add(ep3.memoryGlow);
      /* ivy over the stone */
      var ivyMat = std(0x2c4a30, .95, { flatShading: true });
      var ivyMat2 = std(0x3a5f3a, .95, { flatShading: true });
      var ir = rng(1320);
      for (var ii = 0; ii < 170; ii++) {
        var ia = (ir() - .5) * 2.6 + Math.PI; /* south-west face */
        var iy = .4 + ir() * 8.6;
        var irad = 3.32 - iy * .035;
        var leaf = ball(.09 + ir() * .13, ii % 2 ? ivyMat : ivyMat2, 1, .72, .45);
        leaf.position.set(Math.sin(ia) * irad, iy, 52 + Math.cos(ia) * irad);
        leaf.rotation.y = ia; ep3.towerSet.add(leaf);
      }
      rocks(ep3.towerSet, 1331, 18, -6.5, 6.5, 43.5, 49.5, .24);
      ep3.towerDust = dustPoints(180, 1340, 7, 5, 7, 0x9fc4ee, .045);
      ep3.towerDust.position.set(0, .3, 47.5); ep3.towerDust.material.opacity = .1;
      ep3.towerSet.add(ep3.towerDust);
      /* hunters: cold lanterns between the trees (beat 32) */
      [[-3.4, 41.5], [1.8, 40.6], [4.6, 42.8]].forEach(function (p, i) {
        var h = makeSilhouette(1.0, 0xd8e6f8);
        h.position.set(DX + p[0], 0, p[1]);
        h.rotation.y = Math.PI + (i - 1) * .3;
        var lamp = glowSprite(0xd8e6f8, 1.15, 1.15, .85);
        lamp.position.set(.34, 1.05, .18); h.add(lamp);
        var core = ball(.055, std(0xeaf2ff, .3, { emissive: 0x9fc4ee, emissiveIntensity: 1.8 }));
        core.position.copy(lamp.position); h.add(core);
        h.visible = false; ep3.hunters.push(h);
      });

      /* ---- hidden stair + buried road (x~2.6, z 49..62, y to -2.1) ---- */
      box(ep3.stairSet, .35, 5.4, 10.5, stoneDarkMat, 1.72, .4, 53.6);
      box(ep3.stairSet, .35, 5.4, 10.5, stoneDarkMat, 3.48, .4, 53.6);
      box(ep3.stairSet, 2.1, .4, 10.5, stoneDarkMat, 2.6, 2.95, 53.6); /* ceiling */
      ep3.steps = [];
      for (var si = 0; si < 10; si++) {
        var top = -.21 * (si + 1);
        var step = box(ep3.stairSet, 1.45, .22, .72, si % 2 ? stoneMat : stoneDarkMat,
          2.6, top - .11, 49.85 + si * .68);
        ep3.steps.push({ z: 49.85 + si * .68, top: top });
      }
      groundPlane(ep3.stairSet, 3.4, 7, std(0x2c3752, .4, { map: slabTex }), -2.12, 58.6)
        .position.x = 2.6;
      /* stair door at the top, slams in beat 36 */
      ep3.stairDoorPivot = new THREE.Group();
      ep3.stairDoorPivot.position.set(1.95, 0, 49.1); ep3.stairSet.add(ep3.stairDoorPivot);
      var sDoor = box(ep3.stairDoorPivot, 1.3, 2.5, .12, woodDarkMat, .65, 1.25, 0);
      box(ep3.stairDoorPivot, 1.3, .16, .16, iron2(), .65, 2.1, 0);
      box(ep3.stairDoorPivot, 1.3, .16, .16, iron2(), .65, .5, 0);
      function iron2() { return std(0x1a2236, .45, { metalness: .8 }); }
      ep3.stairDoorPivot.rotation.y = -1.85; /* open, against west wall */
      /* buried road arch + dawn beam below (beat 36) */
      var archWall = wallWithArches(5.4, 4.6, [[0, 2.2, 3.6]], stoneDarkMat, .7);
      archWall.position.set(2.6, -2.1, 60.4); ep3.stairSet.add(archWall);
      ep3.roadGlow = glowSprite(0xf2d9a8, 4.2, 4.6, 0);
      ep3.roadGlow.position.set(2.6, -.4, 61.2); ep3.stairSet.add(ep3.roadGlow);
      var beamMat = new THREE.MeshBasicMaterial({ color: 0xf2d9a8, transparent: true,
        opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      ep3.dawnBeam = M(new THREE.ConeGeometry(1.15, 5.6, 20, 1, true), beamMat, 2.6, -.7, 58.2, false);
      ep3.dawnBeam.rotation.x = Math.PI / 2.35; ep3.stairSet.add(ep3.dawnBeam);
      ep3.beamMat = beamMat;
      var road = groundPlane(ep3.stairSet, 2.6, 9, trailMat, -2.1, 63.5);
      road.position.x = 2.6;
      ep3.stairDust = dustPoints(200, 1350, 1.6, 3.4, 9, 0xbfd4ee, .04);
      ep3.stairDust.position.set(2.6, -1.8, 54.5); ep3.stairDust.material.opacity = .35;
      ep3.stairSet.add(ep3.stairDust);
      /* pale shaft that reveals the birthmark (beat 34) */
      ep3.shaftGlow = glowSprite(0xbfd8f2, 2.2, 3.2, 0);
      ep3.shaftGlow.position.set(2.0, -.6, 56.4); ep3.stairSet.add(ep3.shaftGlow);
      ep3.shaftLight = new THREE.PointLight(0xbfd8f2, 0, 5, 2);
      ep3.shaftLight.position.set(2.0, -.2, 56.4); ep3.stairSet.add(ep3.shaftLight);
    })();

    /* ---------- the moon-fox: small, silver-grey, soaked, one hurt paw.
       Built facing +z like the human rigs. The pale-blue light is the
       fox's own, never Kael's. ---------- */
    var fox = (function () {
      var root = new THREE.Group(); scene.add(root);
      var furTex = ctex(256, 256, function (x, w, h) {
        x.fillStyle = "#8595b0"; x.fillRect(0, 0, w, h);
        var r = rng(610);
        for (var i = 0; i < 2600; i++) {
          var px = r() * w, py = r() * h, len = 7 + r() * 15;
          var cols = ["rgba(210,222,240,.55)", "rgba(90,104,132,.6)", "rgba(52,64,88,.55)",
                      "rgba(170,186,214,.5)", "rgba(230,238,250,.4)"];
          x.strokeStyle = cols[(r() * cols.length) | 0]; x.lineWidth = 1.1;
          x.beginPath(); x.moveTo(px, py);
          x.quadraticCurveTo(px + (r() - .5) * 5, py + len * .6, px + (r() - .5) * 8, py + len);
          x.stroke();
        }
        for (var m = 0; m < 30; m++) { /* soaked clumps */
          var gx = r() * w, gy = r() * h, gr = 8 + r() * 26;
          var g = x.createRadialGradient(gx, gy, 1, gx, gy, gr);
          g.addColorStop(0, "rgba(44,56,80,.5)"); g.addColorStop(1, "rgba(44,56,80,0)");
          x.fillStyle = g; x.beginPath(); x.arc(gx, gy, gr, 0, 7); x.fill();
        }
      });
      var fur = rimify(new THREE.MeshStandardMaterial({ map: furTex, roughness: .68 }), 0x9fc4ee, .42, 3);
      var furPale = rimify(new THREE.MeshStandardMaterial({ color: 0xb7c5da, roughness: .74 }), 0x9fc4ee, .34, 3);
      var furDark = std(0x46536e, .7);
      var body = new THREE.Group(); root.add(body);
      var chest = ball(.155, fur, .92, 1, 1.55); chest.position.set(0, .3, .02); body.add(chest);
      var hips = ball(.14, fur, .95, .96, 1.25); hips.position.set(0, .31, -.19); body.add(hips);
      var belly = ball(.13, furPale, .82, .8, 1.6); belly.position.set(0, .24, -.02); body.add(belly);
      var ruff = ball(.135, furPale, 1.12, 1.05, .8); ruff.position.set(0, .36, .19); body.add(ruff);
      for (var i = 0; i < 9; i++) { /* wet points along the spine */
        var spike = M(new THREE.ConeGeometry(.022, .085, 6), furDark,
          Math.sin(i * 2.7) * .05, .455 - Math.abs(i - 4) * .008, .16 - i * .055);
        spike.rotation.x = -.55; body.add(spike);
      }
      var head = new THREE.Group(); head.position.set(0, .42, .27); body.add(head);
      var skull = ball(.105, fur, 1.02, .94, 1); head.add(skull);
      [-1, 1].forEach(function (s) { /* cheek ruffs */
        var c = M(new THREE.ConeGeometry(.055, .16, 8), furPale, s * .095, -.055, -.01);
        c.rotation.z = s * 1.15; c.rotation.x = .3; head.add(c);
      });
      var muzzle = M(new THREE.ConeGeometry(.058, .19, 14), furPale, 0, -.028, .13);
      muzzle.rotation.x = Math.PI / 2 - .08; muzzle.scale.set(.88, 1, .82); head.add(muzzle);
      var nose = ball(.021, std(0x1c1420, .32), 1.15, .8, .8);
      nose.position.set(0, -.012, .225); head.add(nose);
      var jaw = ball(.045, furPale, .8, .55, 1.5); jaw.position.set(0, -.075, .1); head.add(jaw);
      var eyes = [];
      [-1, 1].forEach(function (s) {
        var socket = ball(.034, furDark, 1, 1.15, .6);
        socket.position.set(s * .055, .028, .082); socket.rotation.y = s * .5; head.add(socket);
        var eye = ball(.027, new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: .15,
          emissive: 0x3f8fc9, emissiveIntensity: .65 }), .92, 1.18, .65);
        eye.position.set(s * .057, .03, .09); eye.rotation.y = s * .5; head.add(eye);
        var pupil = ball(.011, new THREE.MeshBasicMaterial({ color: 0x06101e }), .55, 1.5, .5);
        pupil.position.set(s * .066, .03, .106); pupil.rotation.y = s * .5; head.add(pupil);
        var hi = glowSprite(0xeaf7ff, .035, .035, .95);
        hi.position.set(s * .062, .048, .112); head.add(hi);
        eyes.push(eye);
        var brow = M(new THREE.TorusGeometry(.036, .007, 6, 12, 2.2), furDark, s * .056, .062, .088);
        brow.rotation.set(-.3, s * .5, s * .4 + .5); head.add(brow);
      });
      var ears = [-1, 1].map(function (s) {
        var ear = new THREE.Group(); ear.position.set(s * .072, .085, -.015); head.add(ear);
        var outer = M(new THREE.ConeGeometry(.058, .21, 12), fur, 0, .095, 0);
        outer.scale.z = .55; ear.add(outer);
        var tip = M(new THREE.ConeGeometry(.03, .1, 10), furDark, 0, .165, 0);
        tip.scale.z = .5; ear.add(tip);
        var inner = M(new THREE.ConeGeometry(.038, .15, 10),
          std(0xc9a8b4, .8), 0, .075, .02);
        inner.scale.z = .3; ear.add(inner);
        ear.userData.side = s;
        return ear;
      });
      var tuft = M(new THREE.ConeGeometry(.035, .1, 7), furPale, 0, .115, .02);
      tuft.rotation.x = -.4; head.add(tuft);
      /* the great soaked tail, pale at the tip */
      var tail = new THREE.Group(); tail.position.set(0, .36, -.33); body.add(tail);
      var tailSegs = [];
      var parent = tail;
      for (var t = 0; t < 5; t++) {
        var seg = new THREE.Group();
        seg.position.z = t ? -.11 : 0; parent.add(seg);
        var fluff = ball(.085 + Math.sin(t / 4 * Math.PI) * .045, t > 2 ? furPale : fur, .92, .95, 1.35);
        fluff.position.z = -.055; seg.add(fluff);
        tailSegs.push(seg); parent = seg;
      }
      function leg(x, z, front) {
        var hip = new THREE.Group(); hip.position.set(x, .3, z); body.add(hip);
        var upper = M(limbGeo(front ? .042 : .062, .03, .17), fur); hip.add(upper);
        if (!front) { var thigh = ball(.075, fur, .75, 1.25, 1.1); thigh.position.set(0, -.05, -.02); hip.add(thigh); }
        var knee = new THREE.Group(); knee.position.y = -.17; hip.add(knee);
        knee.add(M(limbGeo(.028, .02, .15), front ? furPale : fur));
        var paw = ball(.034, furDark, .9, .55, 1.5);
        paw.position.set(0, -.155, .028); knee.add(paw);
        [-.018, 0, .018].forEach(function (o) {
          var toe = ball(.011, furDark, .8, .6, 1.3);
          toe.position.set(o, -.16, .072); knee.add(toe);
        });
        return { hip: hip, knee: knee };
      }
      var legFL = leg(-.085, .17, true), legFR = leg(.085, .17, true);
      var legBL = leg(-.095, -.22, false), legBR = leg(.095, -.22, false);
      /* the bandage: a strip of Kael's cloak, wrapped and knotted.
         It appears in beat 18 and never leaves the paw again. */
      var bandage = new THREE.Group(); bandage.position.set(0, -.1, .004); legFR.knee.add(bandage);
      var clothMat = std(0x453014, .95, { side: THREE.DoubleSide }); /* cloak-strip cloth, not tan */
      for (var b = 0; b < 4; b++) {
        var wrap = M(new THREE.CylinderGeometry(.049 - b * .0015, .050 - b * .0015, .034, 14, 1, true),
          b % 2 ? std(0x77552f, .92, { side: THREE.DoubleSide }) : clothMat, 0, .038 - b * .026, 0);
        wrap.rotation.z = (b % 2 ? .12 : -.09); bandage.add(wrap);
      }
      var knotMat = std(0xa67c44, .92, { side: THREE.DoubleSide });
      var knotB = ball(.03, knotMat, 1.35, .9, .9); knotB.position.set(.04, .025, .016); bandage.add(knotB);
      [-1, 1].forEach(function (s) {
        var end = new THREE.Mesh(new THREE.PlaneGeometry(.03, .11), knotMat);
        end.position.set(.05 + s * .016, -.04, .018); end.rotation.z = s * .4; bandage.add(end);
      });
      bandage.visible = false;
      var glow = glowSprite(0x7fc4f0, 1.15, .85, 0); glow.position.set(0, .3, 0); root.add(glow);
      var core = glowSprite(0xcfeaff, .5, .38, 0); core.position.set(0, .3, .05); root.add(core);
      var light = new THREE.PointLight(0xbfd4f2, 0, 2.6, 2);
      light.position.set(0, .78, .38); root.add(light);
      var pool = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .8),
        new THREE.MeshBasicMaterial({ map: glowTex, color: 0x02040a, transparent: true,
          opacity: .62, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2; pool.position.y = .035; pool.renderOrder = 2; root.add(pool);
      root.visible = false;
      return { root: root, body: body, head: head, ears: ears, eyes: eyes, tailSegs: tailSegs,
        legFL: legFL, legFR: legFR, legBL: legBL, legBR: legBR, bandage: bandage,
        glow: glow, core: core, light: light };
    })();

    /* ================= EPISODE 04 sets =================
       Buried road (z54-74) -> east side passage -> lower road
       descending (z74-84) -> First Gate chamber (z84-96, lock
       pedestal 0,92.5, Gate wall z96) -> archive of names
       (z96-108). Pale blue = ancient/Gate/fox/map. Violet =
       Lucien only. Amber = Mira only. Aurel/Kael: no aura. */
    var ep4 = {};
    (function buildEp4() {
      var g = new THREE.Group(); doorSet.add(g); ep4.group = g;
      var floorMat = std(0x9fb0cc, .5, { map: slabTex, metalness: .05 });
      var wallMat = std(0x8d9cbd, .94, { map: bridgeTex });
      var darkMat = std(0x5d6c8c, .96, { map: bridgeTex });
      function floor(w, d, x, y, z) {
        var m = M(new THREE.PlaneGeometry(w, d), floorMat, x, y, z, false);
        m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return m;
      }
      floor(7.4, 22, 0, -2.1, 64);                 /* buried road */
      floor(3.2, 16, 4.6, -2.1, 68.5);             /* side passage */
      var slope = floor(7.4, 10.6, 0, -2.35, 79);  /* lower road */
      slope.rotation.x = -Math.PI / 2 + Math.atan2(.5, 10);
      floor(12.6, 12.4, 0, -2.6, 90);              /* Gate chamber */
      floor(12.6, 12.4, 0, -2.6, 102);             /* archive */
      /* road centre strip + worn wheel lines */
      box(g, 2.6, .03, 20, darkMat, 0, -2.085, 64);
      [-.8, .8].forEach(function (x) { box(g, .12, .035, 20, wallMat, x, -2.08, 64); });
      /* walls: road (east gap z61-65 = side passage mouth) */
      box(g, .6, 6.4, 30, wallMat, -3.7, 1.1, 69);
      box(g, .6, 6.4, 7, wallMat, 3.7, 1.1, 57.5);
      box(g, .6, 6.4, 8.5, wallMat, 3.7, 1.1, 69.25);
      box(g, .6, 6.4, 5.5, wallMat, 3.7, 1.1, 81.25);
      box(g, 3.4, 6.4, .6, wallMat, 4.6, 1.1, 60.7);
      box(g, .6, 6.4, 11, wallMat, 6.2, 1.1, 70.5);
      box(g, .6, 6.4, 7, wallMat, 3.9, 1.1, 68.5);
      /* tunnel mouth south (Lucien enters) + arch */
      box(g, 3.2, 6.4, .7, darkMat, -2.6, 1.1, 53.6);
      box(g, 3.2, 6.4, .7, darkMat, 2.6, 1.1, 53.6);
      box(g, 8.4, 2.2, .7, darkMat, 0, 4.2, 53.6);
      ep4.tunnelGlow = glowSprite(0x9a5cff, 2.6, 3.2, 0);
      ep4.tunnelGlow.position.set(0, -.4, 53.9); g.add(ep4.tunnelGlow);
      /* pillars + arches along the road */
      ep4.pillars = [];
      [58, 64, 70, 76, 82].forEach(function (z) {
        [-2.65, 2.65].forEach(function (x) {
          if (x > 0 && (z === 64 || z === 76)) return; /* passage mouth + exit */
          var p = cyl(g, .36, .42, 6.2, wallMat, x, 1.0, z, 12);
          box(g, .95, .5, .95, darkMat, x, -1.85, z);
          box(g, .9, .4, .9, darkMat, x, 3.9, z);
          ep4.pillars.push(p);
        });
        box(g, 6.2, .55, .6, darkMat, 0, 4.35, z);
      });
      /* dawn beam crossing the road (natural light, beat 1) */
      var beamMat = new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true,
        opacity: .16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      ep4.beam = M(new THREE.PlaneGeometry(2.2, 9), beamMat, .4, .6, 64.5, false);
      ep4.beam.rotation.set(.5, .25, .62); g.add(ep4.beam);
      ep4.beamMat = beamMat;
      ep4.dawnGlow = glowSprite(0xffd9a0, 7, 5, .5);
      ep4.dawnGlow.position.set(.2, .8, 66); g.add(ep4.dawnGlow);
      ep4.dawnLight = new THREE.PointLight(0xffd9a0, 14, 16, 1.8);
      ep4.dawnLight.position.set(.5, 2.2, 65); g.add(ep4.dawnLight);
      /* foundation chamber columns + ring */
      [[-5.2, 87], [5.2, 87], [-5.2, 93], [5.2, 93], [-5.2, 99], [5.2, 99], [-5.2, 105], [5.2, 105]]
        .forEach(function (c) {
          cyl(g, .45, .52, 7.6, wallMat, c[0], 1.2, c[1], 14);
          box(g, 1.1, .55, 1.1, darkMat, c[0], -2.32, c[1]);
        });
      box(g, .6, 8, 24, wallMat, -6.2, 1.4, 96);
      box(g, .6, 8, 24, wallMat, 6.2, 1.4, 96);
      box(g, 13, 8, .6, wallMat, 0, 1.4, 108.3);
      var ring = M(new THREE.TorusGeometry(4.6, .22, 10, 48), darkMat, 0, 2.6, 95.6);
      g.add(ring); ep4.ring = ring;
      /* carved-names texture (ordinary names, no royal glory) */
      var namesTex = ctex(512, 512, function (x, w, h) {
        x.fillStyle = "#2c3852"; x.fillRect(0, 0, w, h);
        var r = rng(4711);
        var first = ["MARA", "TOMAS", "ELIN", "JONAH", "SERA", "PIOTR", "ANA", "RUTH", "KOFI", "LENA", "OMAR", "NIA", "FEN", "IDA", "SOL", "MIRA", "KAEL", "AUREL"];
        var role = ["farmer", "healer", "child", "mason", "baker", "guardian", "mother", "smith", "teacher", "fisher"];
        x.textAlign = "left";
        for (var row = 0; row < 16; row++) for (var col = 0; col < 2; col++) {
          x.fillStyle = "rgba(190,220,250," + (.5 + r() * .4) + ")";
          x.font = "600 17px Georgia, serif";
          x.fillText(first[(r() * first.length) | 0] + " · " + role[(r() * role.length) | 0],
            24 + col * 256, 34 + row * 30);
        }
      }, 2, 2);
      ep4.namesMat = new THREE.MeshStandardMaterial({ map: namesTex, roughness: .9,
        emissive: 0x8fd0ff, emissiveMap: namesTex, emissiveIntensity: .12 });
      [[-5.85, 90, Math.PI / 2], [5.85, 90, -Math.PI / 2], [-5.85, 102, Math.PI / 2],
       [5.85, 102, -Math.PI / 2]].forEach(function (w2) {
        var p = M(new THREE.PlaneGeometry(10, 5.4), ep4.namesMat, w2[0], .6, w2[1], false);
        p.rotation.y = w2[2]; g.add(p);
      });
      var backNames = M(new THREE.PlaneGeometry(11, 5.6), ep4.namesMat, 0, .7, 107.95, false);
      backNames.rotation.y = Math.PI; g.add(backNames);
      ep4.nameLight = new THREE.PointLight(0x8fd0ff, 0, 18, 1.7);
      ep4.nameLight.position.set(0, 1.6, 100); g.add(ep4.nameLight);
      /* THE FIRST GATE: two stone doors in the z96 wall */
      box(g, 4.9, 8, .7, wallMat, -3.75, 1.4, 96);
      box(g, 4.9, 8, .7, wallMat, 3.75, 1.4, 96);
      box(g, 3.4, 2.4, .7, darkMat, 0, 4.6, 96);
      var gateMat = std(0x6d7ea3, .85, { map: bridgeTex });
      ep4.gateL = box(g, 2.3, 5.6, .55, gateMat, -1.15, .2, 96);
      ep4.gateR = box(g, 2.3, 5.6, .55, gateMat, 1.15, .2, 96);
      ep4.gateGlowMat = new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true,
        opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      ep4.gateSeam = M(new THREE.PlaneGeometry(.08, 5.4), ep4.gateGlowMat, 0, .2, 95.68, false);
      g.add(ep4.gateSeam);
      var cres = M(new THREE.TorusGeometry(.85, .09, 8, 36, 4.2),
        std(0xaebfd8, .4, { metalness: .6, emissive: 0x4a7aa8, emissiveIntensity: .35 }), 0, 3.6, 95.6);
      cres.rotation.z = 2.35; g.add(cres); ep4.gateCrescent = cres;
      ep4.gateLight = new THREE.PointLight(0x8fd0ff, 0, 15, 1.8);
      ep4.gateLight.position.set(0, .8, 94.6); g.add(ep4.gateLight);
      /* pale-blue ancient lines radiating from the lock (beat 27+) */
      ep4.lineMat = new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true,
        opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      ep4.lines = [];
      for (var li = 0; li < 7; li++) {
        var ang = (li / 7) * Math.PI * 2;
        var ln = box(g, .07, .02, 3.6, ep4.lineMat,
          Math.sin(ang) * 1.9, -2.57, 92.5 + Math.cos(ang) * 1.9);
        ln.rotation.y = ang; ln.castShadow = false; ep4.lines.push(ln);
      }
      /* central lock pedestal + crescent recess */
      ep4.lock = new THREE.Group(); ep4.lock.position.set(0, -2.6, 92.5); g.add(ep4.lock);
      cyl(ep4.lock, .3, .38, .85, std(0x39466a, 1), 0, .425, 0, 16);
      cyl(ep4.lock, .26, .31, .14, std(0x5d6c8c, .9), 0, .9, 0, 16);
      ep4.recess = M(new THREE.TorusGeometry(.15, .035, 8, 28, 4.2),
        std(0x2c3852, .5, { metalness: .5, emissive: 0x4a7aa8, emissiveIntensity: .3 }), 0, 1.0, 0);
      ep4.recess.rotation.set(Math.PI / 2.4, 0, 2.35); ep4.lock.add(ep4.recess);
      ep4.lockGlow = glowSprite(0x8fd0ff, 1.5, 1.5, 0);
      ep4.lockGlow.position.set(0, 1.08, 0); ep4.lock.add(ep4.lockGlow);
      /* archive memory alcoves: anonymous peaceful tableaux */
      ep4.alcoves = [];
      var figMat = std(0xc8d6e8, .8, { emissive: 0x5a7aa8, emissiveIntensity: .25 });
      [[-5.5, 99, 1], [-5.5, 104, 1], [5.5, 104, -1], [5.5, 98.6, -1]].forEach(function (a, ai) {
        var alc = new THREE.Group(); alc.position.set(a[0], -2.6, a[1]); g.add(alc);
        box(alc, .5, 3.4, 2.2, darkMat, 0, 1.7, 0);
        var glowP = M(new THREE.PlaneGeometry(1.7, 2.7),
          new THREE.MeshBasicMaterial({ color: 0xaee2ff, transparent: true, opacity: .14,
            depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
          -a[2] * .28, 1.55, 0, false);
        glowP.rotation.y = a[2] * Math.PI / 2; alc.add(glowP);
        /* two small figures + a table: bread shared, a child cared for */
        [-.45, .45].forEach(function (dz, fi) {
          var fig = new THREE.Group(); fig.position.set(-a[2] * .45, 0, dz); alc.add(fig);
          cyl(fig, .13, .2, fi && ai === 4 ? .62 : .95, figMat, 0, (fi && ai === 4 ? .31 : .48), 0, 10);
          var hd = ball(.13, figMat, 1, 1.1, 1);
          hd.position.y = (fi && ai === 4 ? .78 : 1.12); fig.add(hd);
        });
        box(alc, .5, .08, .9, woodMat, -a[2] * .45, .55, 0);
        ep4.alcoves.push(alc);
      });
      /* violet lattice + restraints (Lucien) / amber binding (Mira) */
      function cordSet(color, n) {
        var grp = new THREE.Group(); g.add(grp);
        var mat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0,
          depthWrite: false, blending: THREE.AdditiveBlending });
        var cords = [];
        for (var i = 0; i < n; i++) {
          var c = M(new THREE.CylinderGeometry(.011, .011, 1, 6), mat, 0, 0, 0, false);
          grp.add(c); cords.push(c);
        }
        return { grp: grp, mat: mat, cords: cords };
      }
      ep4.violet = cordSet(0xa06bff, 6);
      ep4.amber = cordSet(0xffb45e, 4);
      ep4.violetLight = new THREE.PointLight(0x9a5cff, 0, 11, 1.9); g.add(ep4.violetLight);
      ep4.amberLight = new THREE.PointLight(0xffb45e, 0, 8, 1.9); g.add(ep4.amberLight);
      /* stone shutters descending either side of the lock (b46-47) */
      ep4.shutterL = box(g, 2.0, 3.6, .45, darkMat, -2.9, 4.6, 89.5);
      ep4.shutterR = box(g, 2.0, 3.6, .45, darkMat, 2.9, 4.6, 89.5);
      box(g, 8.6, .6, .6, wallMat, 0, 6.2, 89.5);
      /* dust in the dawn / chamber */
      ep4.dust = dustPoints(260, 4401, 6, 4.5, 46, 0xcfe2f8, .04);
      ep4.dust.position.set(0, -1.9, 80); g.add(ep4.dust);
      ep4.dust.material.opacity = .3;
      /* rubble hugging the walls */
      var ceilMat = std(0x2a3550, 1, { map: bridgeTex });
      [[0,64,7.4,22],[4.6,68.5,3.2,16],[0,96,12.6,25]].forEach(function (c) { box(g, c[2], .3, c[3], ceilMat, c[0], 4.75, c[1]); });
      rocks(g, 4402, 26, -3.2, 3.2, 55, 95, .14);
      g.children.forEach(function (c) { if (c.position && Math.abs(c.position.x) < 2.2 && c.geometry && c.geometry.type === "DodecahedronGeometry") c.position.x = (c.position.x < 0 ? -1 : 1) * 3.0; c.position.y = -1.98; });
    })();
    /* ================= EPISODE 05 sets =================
       Finale geography, one continuous world southward from the
       Ep4 lock: archive (z96-108) -> Gate chamber (z84-96) ->
       buried road exit (z74-84 slope, z54-74 road, forest breaking
       through) -> forest path + fork (z44-54) -> Moon Bridge
       (deck z16-46, river z28-36) -> waking town (z<16).
       Elara exists only as a faded memory on the bridge (beat 29).
       Pale blue = ancient/Gate/fox/map. Violet = Lucien only (dark
       in Ep5). Amber = Mira only. Kael/Aurel: no aura. */
    var ep5 = { trees: [] };
    (function buildEp5() {
      var g = new THREE.Group(); doorSet.add(g); ep5.group = g;
      var wallMat = std(0x8d9cbd, .94, { map: bridgeTex });
      var darkMat = std(0x5d6c8c, .96, { map: bridgeTex });
      var earthMat = std(0x4a5a44, .98);
      var pathMat = std(0x7a6a52, .95);
      var trunkMat = std(0x4a3826, .95);
      var leafMat = std(0x3d5c3a, .92);
      var leafMat2 = std(0x557a44, .92);
      function floor(w, d, x, y, z, mat) {
        var m = M(new THREE.PlaneGeometry(w, d), mat, x, y, z, false);
        m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return m;
      }
      /* forest floor over/around the road south section + clearing */
      floor(16, 34, 0, -2.13, 62, earthMat);
      var rise = floor(16, 12, 0, -1.55, 49, earthMat);
      rise.rotation.x = -Math.PI / 2 + Math.atan2(1.1, 10);
      floor(20, 14, 6, -2.13, 64, earthMat);       /* village-road clearing east */
      box(g, 2.4, .04, 30, pathMat, 0, -2.09, 62); /* forest path */
      var pathRise = box(g, 2.4, .04, 11, pathMat, 0, -1.52, 49);
      pathRise.rotation.x = Math.atan2(1.1, 10);
      var village = box(g, 9, .04, 2.2, pathMat, 5.2, -2.09, 62.5);
      village.rotation.y = -.18;
      /* trees: trunks + layered canopies, path kept clear (|x|>2.3) */
      var treeSpots = [];
      var tr = rng(5501);
      for (var tz = 46; tz <= 74; tz += 3.4) {
        [-1, 1].forEach(function (s) {
          treeSpots.push([s * (2.9 + tr() * 2.6), tz + (tr() - .5) * 2.2, .8 + tr() * .5]);
        });
      }
      [[-2.5,52],[2.5,55],[-2.55,61],[2.5,67],[-2.5,70],[2.55,73],
       [5.5,58],[7.5,60],[6.5,66],[9,62],[11,64],[8.5,70],[-4.5,50],[4.2,48],[-5,44],[5,44]]
        .forEach(function (p) { treeSpots.push([p[0], p[1], .9 + tr() * .5]); });
      treeSpots.forEach(function (p, i) {
        var baseY = p[1] >= 54 ? -2.1 : -2.1 + (54 - p[1]) * (1.25 / 12);
        var t = new THREE.Group(); t.position.set(p[0], baseY, p[1]); g.add(t);
        cyl(t, .13 * p[2], .2 * p[2], 3.4 * p[2], trunkMat, 0, 1.7 * p[2], 0, 9);
        for (var ci = 0; ci < 3; ci++) {
          var c = ball((1.15 - ci * .24) * p[2], ci % 2 ? leafMat2 : leafMat, 1, .82, 1);
          c.position.set((tr() - .5) * .7, (3.3 + ci * .75) * p[2], (tr() - .5) * .7);
          t.add(c);
        }
        ep5.trees.push({ x: p[0], z: p[1], r: .3 * p[2], y: baseY });
      });
      /* fork signpost (beat 26) */
      var sign = new THREE.Group(); sign.position.set(1.9, -2.1, 56.5); g.add(sign);
      cyl(sign, .045, .055, 1.7, trunkMat, 0, .85, 0, 8);
      var board1 = box(sign, .95, .17, .04, pathMat, .3, 1.5, 0); board1.rotation.y = -.5;
      var board2 = box(sign, .95, .17, .04, pathMat, -.15, 1.28, .1); board2.rotation.y = .35;
      ep5.sign = sign;
      /* dawn shafts through the forest (natural light, beats 23+) */
      ep5.shaftMat = new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true,
        opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      [[-1.5,66],[1.2,60],[-.8,52]].forEach(function (p) {
        var sh = M(new THREE.PlaneGeometry(1.8, 8), ep5.shaftMat, p[0], .6, p[1], false);
        sh.rotation.set(.45, .3, .55); g.add(sh);
      });
      /* ---- Moon Bridge: stone deck south, river beneath, town beyond ---- */
      var deckMat = std(0x9fb0cc, .55, { map: slabTex, metalness: .05 });
      box(g, 3.6, .35, 32, deckMat, 0, -1.03, 30);            /* deck top y=-.85 */
      box(g, 5.2, .3, 6, deckMat, 0, -1.0, 45.5);             /* approach apron */
      [-1.62, 1.62].forEach(function (x) {
        box(g, .28, .16, 32, wallMat, x, -.18, 30);           /* handrail */
        for (var bz = 15.5; bz <= 45; bz += 2.45)
          box(g, .16, .62, .16, darkMat, x, -.55, bz);        /* balusters */
        box(g, .34, 1.15, .34, wallMat, x, -.32, 45.6);       /* newel posts */
        box(g, .34, 1.15, .34, wallMat, x, -.32, 14.6);
        var lamp = glowSprite(0xcfe2f8, .8, .8, .35);
        lamp.position.set(x, .42, 45.6); g.add(lamp);
      });
      /* arch piers + river */
      [24, 32, 40].forEach(function (z) { box(g, 3.2, 2.2, 1.1, darkMat, 0, -2.3, z); });
      var riverMat = new THREE.MeshStandardMaterial({ color: 0x2a4a6e, roughness: .18,
        metalness: .35, emissive: 0x16324e, emissiveIntensity: .5 });
      var river = M(new THREE.PlaneGeometry(46, 13), riverMat, 0, -2.55, 32, false);
      river.rotation.x = -Math.PI / 2; g.add(river); ep5.river = river;
      ep5.riverGlow = glowSprite(0xffd9a0, 16, 3.2, 0);
      ep5.riverGlow.position.set(0, -2.2, 32); g.add(ep5.riverGlow);
      floor(30, 16, 0, -2.62, 32, earthMat);                  /* river banks */
      /* waking town silhouette south of the bridge */
      var townMat = std(0x3a4662, .95);
      var winMat = new THREE.MeshBasicMaterial({ color: 0xffc478, transparent: true, opacity: 0 });
      ep5.winMat = winMat;
      var tw = rng(5517);
      for (var hi = 0; hi < 14; hi++) {
        var hx = -13 + hi * 2.05 + (tw() - .5), hz = 4 + (tw() - .5) * 5;
        if (Math.abs(hx) < 2.6) continue;                     /* road through town */
        var hh = 2.2 + tw() * 2.4;
        box(g, 1.7, hh, 1.6, townMat, hx, -.85 + hh / 2, hz);
        var roof = M(new THREE.ConeGeometry(1.35, .9, 4), darkMat, hx, -.85 + hh + .45, hz);
        roof.rotation.y = Math.PI / 4; g.add(roof);
        for (var wi = 0; wi < 3; wi++) {
          var win = M(new THREE.PlaneGeometry(.22, .3), winMat,
            hx + (tw() - .5) * .9, -.85 + .7 + tw() * (hh - 1.1), hz + .82, false);
          g.add(win);
        }
      }
      floor(34, 18, 0, -.87, 6, earthMat);                    /* town ground */
      box(g, 2.6, .04, 18, pathMat, 0, -.83, 7);              /* town road */
      /* archive bench where Aurel rests (beats 17+) + witness stones */
      var bench = new THREE.Group(); bench.position.set(2.95, -2.6, 100.55); g.add(bench);
      box(bench, 1.7, .14, .55, wallMat, 0, .68, 0);
      box(bench, .22, .68, .5, darkMat, -.65, .34, 0);
      box(bench, .22, .68, .5, darkMat, .65, .34, 0);
      box(bench, 1.7, .5, .12, darkMat, 0, .98, .3);
      bench.rotation.y = -.5; ep5.bench = bench;
      ep5.witnessStones = [];
      [[1.05,92.5],[-1.05,92.5],[0,93.55],[0,91.45]].forEach(function (p) {
        var s = cyl(g, .17, .21, .5, darkMat, p[0], -2.35, p[1], 10);
        ep5.witnessStones.push(s);
      });
      /* two royal guards: hooded silhouettes, faces hidden (beat 19+) */
      ep5.guards = [makeSilhouette(1.02, 0x8a5fe0), makeSilhouette(.98, 0x8a5fe0)];
      ep5.guards.forEach(function (gd) { gd.userData.cloth.color.setHex(0x33415e); }); /* royal guard grey-blue */
      ep5.guards.forEach(function (gd) { doorSet.add(gd); gd.visible = false; });
      /* birds over the forest/bridge (beats 23+): simple dark chevrons */
      ep5.birds = [];
      var birdMat = new THREE.MeshBasicMaterial({ color: 0x2c3852, side: THREE.DoubleSide });
      for (var bi = 0; bi < 9; bi++) {
        var b = new THREE.Group();
        [-1, 1].forEach(function (s) {
          var w = M(new THREE.PlaneGeometry(.42, .13), birdMat, s * .2, 0, 0, false);
          w.rotation.z = s * .5; b.add(w);
        });
        g.add(b); ep5.birds.push(b);
      }
    })();
    function poseFox(f, p) {
      var tremble = (p.tremble || 0) * Math.sin(f * 2.9) * .006;
      fox.root.position.set(p.x, (p.y || 0) + Math.abs(tremble), p.z);
      fox.root.scale.setScalar(1.12);
      fox.root.rotation.y = p.yaw * DEG;
      var lie = p.lie || 0, sit = p.sit || 0;
      var g = gaitAt(foxDist, f, .3);
      var carried = clamp(((p.y || 0) - .3) / .6, 0, 1);
      var walk = g.amp * (1 - sit) * (1 - lie) * (1 - carried);
      var phase = g.phase;
      fox.body.position.y = -lie * .17 - sit * .07 + Math.abs(Math.sin(phase)) * .018 * walk
        - (p.limp || 0) * Math.max(0, Math.sin(phase)) * .03;
      fox.body.rotation.x = lie * .06 - sit * .52 + Math.sin(phase * 2) * .02 * walk;
      fox.body.rotation.z = tremble * 2.4 + Math.sin(phase) * .035 * walk;
      fox.body.scale.y = 1 + Math.sin(f / FPS * Math.PI * 2 / 1.7) * .018 * (1 + (p.tremble || 0));
      fox.head.rotation.x = p.headX + sit * .42 + Math.sin(f * .23) * .03 - lie * .12;
      fox.head.rotation.y = (p.headY || 0) * DEG;
      fox.head.rotation.z = (p.headZ || 0);
      fox.head.position.y = .42 - lie * .05 + (p.headLift || 0);
      fox.ears.forEach(function (ear) {
        var s = ear.userData.side;
        ear.rotation.z = s * (.16 + (p.ear || 0) * .72);
        ear.rotation.x = -.08 + (p.ear || 0) * .55 + Math.sin(f * .4 + s * 2) * .04;
      });
      fox.eyes.forEach(function (e) {
        e.scale.y = 1.18 * blinkEvery(f, 31, 97) * (p.eyeOpen == null ? 1 : p.eyeOpen);
      });
      fox.tailSegs.forEach(function (seg, i) {
        seg.rotation.x = .13 - lie * .04 - sit * .1 + Math.sin(f * .3 - i * .7) * .07
          + (p.tailUp || 0) * -.22;
        seg.rotation.y = (p.tailCurl || 0) * .34 + Math.sin(f * .26 - i * .6) * .09
          + walk * Math.sin(phase - i * .8) * .08;
      });
      function setLeg(leg, swing, bend, fold) {
        leg.hip.rotation.x = swing + fold * -1.25;
        leg.knee.rotation.x = bend + fold * 2.0;
      }
      var hurt = p.paw == null ? 1 : p.paw; /* the injured leg is carried */
      setLeg(fox.legFL, Math.sin(phase) * .62 * walk - sit * .1,
        Math.max(0, -Math.cos(phase)) * .8 * walk + .06, lie);
      /* the hurt paw stretched out in front, bandage and all */
      fox.legFR.hip.rotation.x = Math.sin(phase + Math.PI) * .18 * walk
        - hurt * .55 * (1 - lie) - lie * 1.12 - sit * .55;
      fox.legFR.knee.rotation.x = Math.max(0, Math.cos(phase)) * .6 * walk
        + hurt * .9 * (1 - lie) * (1 - sit) + lie * .18 + .05;
      setLeg(fox.legBL, Math.sin(phase + Math.PI) * .58 * walk + sit * -1.05,
        Math.max(0, Math.cos(phase)) * .7 * walk + .12 + sit * 1.5, lie);
      setLeg(fox.legBR, Math.sin(phase) * .58 * walk + sit * -1.05,
        Math.max(0, -Math.cos(phase)) * .7 * walk + .12 + sit * 1.5, lie);
      /* G-02: wraps appear one by one as Kael winds the strip (beat 18) */
      var wrapP = 1; /* Ep2: bandage already wrapped, never leaves */
      fox.bandage.visible = wrapP > 0;
      fox.bandage.children.forEach(function (ch, ci) {
        ch.visible = true;
      });
      /* director law: glow = 0 (0.12 pulse beat 20 only). Readability
         is staging + this soft key/rim light, never fox emission. */
      var gl = Math.min(p.glow || 0, .12);
      fox.glow.material.opacity = gl * .62;
      fox.core.material.opacity = gl * .8;
      fox.light.intensity = 1.35 + gl * 7.5;
      fox.glow.scale.set(1.15 + gl * .7, .85 + gl * .5, 1);
    }

    /* ---------- the keyframed director ----------
       Each actor is a list of partial poses; a pose inherits everything
       it does not mention, so a beat only states what changes. A cut is
       a pose one frame after the last. */
    function makeTrack(defaults, keys) {
      var full = [], cur = Object.assign({}, defaults);
      var ANG = { yaw:1, headY:1, armRY:1, armLY:1, torsoY:1 };
      var UNIT = { walk:1, kneel:1, knees:1, lie:1, sit:1, contact:1, sad:1,
        tear:1, eyesShut:1, tremble:1, glow:1, ear:1, tailCurl:1, limp:1 };
      keys.forEach(function (k) {
        cur = Object.assign({}, cur, k[1]);
        full.push([k[0], Object.assign({}, cur), !!(k[1] && k[1]._lin)]);
      });
      function val(i, k) { return full[clamp(i,0,full.length-1)][1][k]; }
      return function (f) {
        if (f <= full[0][0]) return Object.assign({}, full[0][1]);
        for (var i = 1; i < full.length; i++) {
          if (f <= full[i][0]) {
            var a = full[i - 1], b = full[i];
            var t = (f - a[0]) / Math.max(1, b[0] - a[0]);
            var out = {};
            for (var k in b[1]) {
              if (typeof b[1][k] !== "number") { out[k] = t < .5 ? a[1][k] : b[1][k]; continue; }
              var v0 = val(i-2,k), v1 = a[1][k], v2 = b[1][k], v3 = val(i+1,k);
              if (ANG[k]) { /* shortest-way unwrap around v1 */
                var un = function (v) { while (v - v1 > 180) v -= 360; while (v - v1 < -180) v += 360; return v; };
                v0 = un(v0); v2 = un(v2); v3 = un(v3);
              }
              var v;
              var SPL = { x:1, z:1, y:1, yaw:1, headY:1, armRY:1, armLY:1, torsoY:1 };
              if (b[2]) v = lerp(v1, v2, t);
              else if (SPL[k]) { /* Hermite root/angle spline, clamped to
                        the segment so velocity never overshoots */
                var m1 = (v2 - v0) * .22, m2 = (v3 - v1) * .22;
                var t2 = t*t, t3 = t2*t;
                v = (2*t3-3*t2+1)*v1 + (t3-2*t2+t)*m1 + (-2*t3+3*t2)*v2 + (t3-t2)*m2;
                v = clamp(v, Math.min(v1,v2), Math.max(v1,v2));
              } else v = lerp(v1, v2, t*t*(3-2*t));
              if (UNIT[k]) v = clamp(v, 0, 1);
              out[k] = v;
            }
            return out;
          }
        }
        return Object.assign({}, full[full.length - 1][1]);
      };
    }

    /* one human body from a pose: two-bone arms solved to their targets,
       planted or walking or kneeling legs, breath, cloth follow-through */
    function poseBody(f, rig, p, o) {
      var kneel = p.kneel || 0, knees = p.knees || 0, walk = p.walk || 0;
      /* Wave 3 gait: emotional variants scale stride/bob/swing/cadence.
         p.gait: confident|grieving|exhausted|cautious|nervous|relaxed */
      var GAIT = { confident:[1.12,1.05,1.15,1.08], grieving:[.72,.55,.45,.78],
        exhausted:[.68,.5,.4,.74], cautious:[.88,.45,.55,.8],
        nervous:[.85,.8,1.3,1.22], relaxed:[.95,.9,.9,.94] }[p.gait] ||
        (p.sad > .6 ? [.72,.55,.45,.78] : [1,1,1,1]);
      var phase = (p.phase != null ? p.phase : f * .42 * GAIT[3]) + (o.phase || 0);
      var bob = Math.abs(Math.sin(phase)) * .028 * walk * GAIT[1];
      rig.root.position.set(p.x, (p.y || 0) - kneel * .47 - knees * .53 + bob, p.z);
      rig.root.rotation.y = p.yaw * DEG;
      rig.pool.position.set(p.x, (p.y || 0), p.z + .05);
      rig.torso.rotation.x = p.lean + Math.sin(phase * 2) * .012 * walk;
      rig.torso.rotation.y = (p.torsoY || 0) * DEG + Math.sin(phase) * .07 * walk;
      rig.torso.rotation.z = (p.torsoZ || 0) + Math.sin(phase) * .025 * walk;
      var breath = Math.sin(f / FPS * Math.PI * 2 / (o.breath || 3.8));
      rig.chest.scale.set(o.chestX + breath * .007, 1, o.chestZ + breath * .014);
      var hg = rig.head.group;
      hg.rotation.x = p.headX - Math.sin(phase * 2) * .014 * walk; /* head stabilization */
      hg.rotation.y = (p.headY || 0) * DEG;
      hg.rotation.z = p.headZ || 0;
      function arm(a, fwd, down, yaw, side, curl, spread, wrist) {
        a.sh.position.y = .495 - (p.shoulder || 0);
        a.sh.rotation.y = yaw * DEG;
        a.sh.rotation.z = side * (p.armOut == null ? .13 : p.armOut);
        poseLimb(a.sh, a.el, fwd, down, .285, .265, false);
        a.wr.rotation.x = wrist == null ? .12 : wrist;
        a.wr.rotation.z = side * .06;
        poseHand(a.hand, curl, spread);
      }
      var swing = Math.sin(phase) * .11 * walk * GAIT[2] * (p.armSwing == null ? 1 : p.armSwing);
      /* contact: grip firms, spread closes when holding (hands/branch/bandage) */
      var contact = p.contact || 0;
      arm(rig.armR, p.rF + swing * (1 - contact), p.rD, p.armRY == null ? 18 : p.armRY, -1,
        clamp(p.curlR + contact * .35, 0, 1.15), (p.spreadR == null ? .35 : p.spreadR) * (1 - contact * .6), p.wristR);
      arm(rig.armL, p.lF - swing, p.lD, p.armLY == null ? -10 : p.armLY, 1,
        p.curlL, p.spreadL == null ? .3 : p.spreadL, p.wristL);
      /* legs: a real stride with lift, one knee down, or both */
      /* Ep3 shaped gait: stance foot travels backward linearly at
         root speed (no skate), swing foot returns with a smooth lift */
      function gaitFoot(ph) {
        var t = ((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / Math.PI;
        if (t < 1) return { z: 1 - 2 * t, lift: 0 };
        var u = t - 1, sm = u * u * (3 - 2 * u);
        return { z: -1 + 2 * sm, lift: Math.pow(Math.sin(u * Math.PI), 1.2) };
      }
      var fR = gaitFoot(phase), fL = gaitFoot(phase + Math.PI);
      var liftR = fR.lift, liftL = fL.lift;
      var standR = [.15 + fR.z * .36 * walk * GAIT[0], .878 - liftR * .13 * walk];
      var standL = [-.16 + fL.z * .36 * walk * GAIT[0], .878 - liftL * .13 * walk];
      function blend(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
      var legR = blend(blend(standR, [-.36, .42], kneel), [-.34, .37], knees);
      var legL = blend(blend(standL, [.3, .43], kneel), [-.27, .37], knees);
      rig.legR.hip.rotation.y = -6 * DEG; rig.legR.hip.rotation.z = -.05 - knees * .06;
      poseLimb(rig.legR.hip, rig.legR.knee, legR[0], legR[1], .45, .435, true);
      flatFoot(rig.legR, liftR * .55 * walk + kneel * .9 + knees * .9);
      rig.legL.hip.rotation.y = 9 * DEG; rig.legL.hip.rotation.z = .06 + knees * .06;
      poseLimb(rig.legL.hip, rig.legL.knee, legL[0], legL[1], .45, .435, true);
      flatFoot(rig.legL, liftL * .55 * walk + knees * .9);
      return phase;
    }
    function faceOf(f, p, who, off) {
      var mouth = Math.max(mouthFor(f, who),
          (p.laugh || 0) * (.42 + Math.abs(Math.sin(f * .85 + off)) * .5), p.mouth0 || 0);
      var sac = saccade(f, off * 37 + 11);
      return {
        open: (p.wide == null ? .95 : p.wide) * blinkEvery(f, off, 89) * (p.eyesShut ? 1 - p.eyesShut * .94 : 1),
        pupilX: (p.pupil || 0) + sac.x, gazeY: (p.gaze || 0) + sac.y,
        mouth: mouth, viseme: visemeOf(mouth, p.round || 0),
        jaw: clamp(mouth * .8 + (p.jaw || 0), 0, 1),
        asym: p.asym || 0,
        round: p.round || 0, browLift: p.browL || 0, browKnit: p.browK || 0,
        sad: p.sad || 0, tear: p.tear || 0, pain: p.pain || 0,
        cheekDrop: p.cheek || 0
      };
    }
    /* contact beats (Wave 3): hand targets the tracks must honour */
    var CONTACTS = [
      { beat: 4, frames: [400, 480], what: "Kael cloak shields fox" },
      { beat: 7, frames: [790, 830], what: "hand braces corridor slab" },
      { beat: 13, frames: [1505, 1560], what: "fox nose meets Mira glove" },
      { beat: 14, frames: [1680, 1800], what: "bandage check by firelight" },
      { beat: 21, frames: [2520, 2640], what: "Mira hand tests bridge rope" },
      { beat: 23, frames: [2792, 2880], what: "Kael catches main rope" },
      { beat: 33, frames: [3841, 3960], what: "hand on stair wall" }
    ];
    function poseKaelG(f, p) {
      var g = gaitAt(kaelDist, f, .40);
      p.phase = g.phase;
      p.walk = g.amp * (1 - (p.kneel || 0)) * (1 - (p.knees || 0) * .7);
      window.__bwmEffWalk = p.walk;
      /* tears belong to beats 1, 22, 27 — not the whole film */
      p.tear = (p.tear || 0) * K(f, [[1,1],[960,.5],[1800,.7],[2760,.3],[4320,.6]]);
      poseBody(f, kael, p, { chestX: 1.04, chestZ: .73, breath: 3.6 });
      kael.hairG.rotation.z = Math.sin(f * .31 - .5) * .018;
      waveCloth(kael.cloak, f, .05 + (p.walk || 0) * .05,
        Math.sin(f * .13 + 1.7) * .03 - (p.walk || 0) * .06, 0, .012 + (p.walk || 0) * .05);
      kael.palmGlow.material.opacity = 0; /* no magic ever touches his hands */
      kael.head.face.draw(faceOf(f, p, "kael", 13));
    }
    function poseElaraG(f, p) {
      poseBody(f, elara, p, { chestX: 1.02, chestZ: .75, breath: 4.2, phase: 1.7 });
      waveCloth(elara.hairFall, f, .038 + (p.walk || 0) * .04, -(p.walk || 0) * .07, 2.1, .02);
      swayLocks(elara.locks, f, (p.walk || 0) * .05, 2.1);
      waveSkirt(elara.skirt, elara.skirtBase, f, 1.045, 1.015, .014 + (p.walk || 0) * .012,
        Math.sin(f * .17 + .6) * .012, -(p.walk || 0) * .09, 1.3);
      waveCloth(elara.overskirt, f, .045, -(p.walk || 0) * .05, 3.4, .02);
      elara.panels.forEach(function (panel, pi) {
        waveCloth(panel, f, .032, -(p.walk || 0) * .04, 3.9 + pi * 1.6, .012);
      });
      elara.gemGlow.material.opacity = .24 + (p.gem || 0) * .7;
      elara.gemMat.emissiveIntensity = 1.1 + (p.gem || 0) * 1.6;
      elara.head.face.draw(faceOf(f, p, "elara", 47));
    }
    function poseLucienG(f, p) {
      var g2 = gaitAt(lucienDist, f, .47); p.phase = g2.phase; p.walk = g2.amp;
      window.__bwmEffWalkL = p.walk;
      poseBody(f, lucien, p, { chestX: 1.05, chestZ: .74, breath: 5.2, phase: .8 });
      waveCloth(lucien.hairFall, f, .03, Math.sin(f * .15) * .02 - (p.walk || 0) * .05, 4.2, .01);
      swayLocks(lucien.locks, f, 0, 4.2);
      waveSkirt(lucien.coatSkirt, lucien.coatBase, f, 1.02, .96, .01,
        Math.sin(f * .19 + 2) * .02, -.02 - (p.walk || 0) * .07, 4.6);
      lucien.tails.forEach(function (tail, ti) {
        waveCloth(tail, f, .038 + (p.aura || 0) * .02, Math.sin(f * .15 + ti) * .02, 5.1 + ti * 1.4, .016);
      });
      var st = { aura: p.aura == null ? 1 : p.aura };
      var pulse = 1 + Math.sin(f * .22) * .06;
      lucien.aura.material.opacity = .34 * st.aura;
      lucien.aura.scale.set(2.1 * pulse, 3.0 * pulse, 1);
      lucien.auraCore.material.opacity = .27 * st.aura;
      lucien.rim.intensity = 8.5 * st.aura;
      lucien.gemGlow.material.opacity = .14 + st.aura * .24;
      lucien.gemMat.emissiveIntensity = 1.1 + st.aura * 1.1;
      lucien.pool.userData.sheen.material.opacity = .14 + st.aura * .36;
      var palm = p.palm || 0;
      lucien.palmGlow.material.opacity = .8 * palm;
      lucien.palmGlow.scale.setScalar(.4 + palm * .24 + Math.sin(f * .6) * .03);
      lucien.palmLight.intensity = 3.6 * palm;
      var t = (f - 1) / FPS;
      var pos = lucien.particles.geometry.attributes.position;
      lucien.pBase.forEach(function (q, i) {
        var h = (q.h + t * q.sp) % 1;
        var a = q.a + t * .85 + h * 1.6;
        var rad = q.rad * (1 - h * .3) * (.75 + st.aura * .3);
        pos.setXYZ(i, Math.cos(a) * rad + Math.sin(f * .4 + q.sw) * .03,
          .06 + h * 2.15, Math.sin(a) * rad * .8 - .05);
      });
      pos.needsUpdate = true;
      lucien.particles.material.opacity = clamp(st.aura, 0, 1) * .95;
      lucien.head.face.draw(faceOf(f, p, "lucien", 71));
    }


    function poseMiraG(f, p) {
      var g3 = gaitAt(miraDist, f, .39); p.phase = g3.phase;
      p.walk = g3.amp * (1 - (p.kneel || 0)) * (1 - (p.knees || 0) * .7);
      window.__bwmEffWalkM = p.walk;
      poseBody(f, mira, p, { chestX: 1.02, chestZ: .74, breath: 4.0, phase: 2.4 });
      mira.hairG.rotation.z = Math.sin(f * .3 + .8) * .02;
      waveCloth(mira.cloak, f, .045 + (p.walk || 0) * .045,
        Math.sin(f * .14 + 3.1) * .028 - (p.walk || 0) * .055, 2.2, .012 + (p.walk || 0) * .045);
      mira.head.face.draw(faceOf(f, p, "mira", 97));
    }

    function poseAurelG(f, p) {
      var g4 = gaitAt(aurelDist, f, .34); p.phase = g4.phase;
      p.walk = g4.amp * (1 - (p.kneel || 0));
      window.__bwmEffWalkA = p.walk;
      poseBody(f, aurel, p, { chestX: 1.02, chestZ: .74, breath: 4.6, phase: 3.1 });
      aurel.hairG.rotation.z = Math.sin(f * .28 + 1.9) * .015;
      waveCloth(aurel.cloak, f, .04 + (p.walk || 0) * .04,
        Math.sin(f * .13 + 2.6) * .024 - (p.walk || 0) * .05, 2.8, .01 + (p.walk || 0) * .04);
      aurel.head.face.draw(faceOf(f, p, "aurel", 113));
    }

    var MX = STG.M, UX = STG.U, PX2 = STG.P, DX = STG.D;
    var humanBase = { x: 0, y: 0, z: 0, yaw: 0, lean: .05, headX: .05, headY: 0, headZ: 0,
      torsoY: 0, torsoZ: 0, shoulder: 0, rF: .05, rD: .5, lF: .03, lD: .5, curlR: .45, curlL: .45,
      spreadR: .3, spreadL: .28, armRY: 16, armLY: -10, armOut: .13, armSwing: 1,
      wristR: .12, wristL: .12, kneel: 0, knees: 0, walk: 0, sad: 0, browL: 0, browK: 0,
      wide: .95, pupil: 0, gaze: 0, tear: 0, pain: 0, cheek: 0, laugh: 0, mouth0: 0,
      eyesShut: 0, round: 0, gem: 0, aura: 1, palm: 0 };

    /* EPISODE 04 staging (docs/episode-04/shots.json): continuous
       buried road -> side passage -> lower road -> Gate chamber ->
       archive -> central lock. No actor teleports; cuts are
       camera-only at beat boundaries. Keys at every beat end. */
    /* EPISODE 05 staging (docs/episode-05/shots.json): exact Ep4
       final positions -> witness circle at the lock -> archive ->
       buried road exit -> forest fork -> Moon Bridge -> town.
       No actor teleports; cuts are camera-only at beat boundaries.
       Keys at frame 1 and every beat end; gait is distance-driven. */
    var kaelTrack = makeTrack(Object.assign({}, humanBase), [
      [1, { x: DX+ 0.42, y: -2.6, z: 91.5, yaw: 0, lean: 0.2, headX: 0.3, headY: 0, torsoY: 0, shoulder: 0, rF: 0.52, rD: 0.18, lF: 0.06, lD: 0.5, curlR: 0.62, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.8, browK: 0.3, wide: 1.14, pupil: 0, gaze: 4, tear: 0, eyesShut: 0, contact: 0.9, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [127, { x: DX+ 0.42, y: -2.6, z: 91.5, yaw: 0, lean: 0.18, headX: 0.22, headY: 0, torsoY: 0, shoulder: 0, rF: 0.52, rD: 0.2, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.75, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [254, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: 118, lean: 0.1, headX: 0.02, headY: -25, torsoY: -35, shoulder: 0, rF: 0.34, rD: 0.34, lF: 0.06, lD: 0.5, curlR: 0.5, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [381, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: 55, lean: 0.1, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.4, rD: 0.3, lF: 0.06, lD: 0.5, curlR: 0.5, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.5, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [508, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: 25, lean: 0.14, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.46, rD: 0.26, lF: 0.06, lD: 0.5, curlR: 0.55, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.7, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [635, { x: DX+ 0.3, y: -2.6, z: 91.35, yaw: 18, lean: 0.22, headX: 0.3, headY: 0, torsoY: 0, shoulder: 0, rF: 0.3, rD: 0.34, lF: 0.34, lD: 0.34, curlR: 0.35, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0.38, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.5, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [762, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: -28, lean: 0.1, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.4, rD: 0.3, lF: 0.06, lD: 0.5, curlR: 0.5, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [889, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: -42, lean: 0.1, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.4, rD: 0.3, lF: 0.06, lD: 0.5, curlR: 0.5, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1016, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: -38, lean: 0.12, headX: 0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.42, rD: 0.28, lF: 0.06, lD: 0.5, curlR: 0.55, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.7, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.65, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1144, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: -34, lean: 0.14, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.48, rD: 0.24, lF: 0.06, lD: 0.5, curlR: 0.6, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.5, browK: 0.8, wide: 1.14, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.75, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1271, { x: DX+ 0.42, y: -2.6, z: 91.45, yaw: -20, lean: 0.12, headX: 0.08, headY: 0, torsoY: 0, shoulder: 0, rF: 0.44, rD: 0.28, lF: 0.06, lD: 0.5, curlR: 0.55, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.7, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1398, { x: DX+ 0, y: -2.6, z: 90.85, yaw: 0, lean: 0.12, headX: 0.1, headY: 0, torsoY: 0, shoulder: 0, rF: 0.46, rD: 0.26, lF: 0.06, lD: 0.5, curlR: 0.55, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.7, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1525, { x: DX+ 0, y: -2.6, z: 90.85, yaw: 0, lean: 0.2, headX: 0.22, headY: 0, torsoY: 0, shoulder: 0, rF: 0.54, rD: 0.2, lF: 0.44, lD: 0.3, curlR: 0.65, curlL: 0.5, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.12, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.85, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1652, { x: DX+ 0, y: -2.6, z: 90.85, yaw: 8, lean: 0.14, headX: -0.06, headY: 18, torsoY: 0, shoulder: 0, rF: 0.5, rD: 0.24, lF: 0.06, lD: 0.5, curlR: 0.6, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.9, browK: 0.3, wide: 1.16, pupil: 0, gaze: 0, tear: 0.25, eyesShut: 0, contact: 0.8, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1779, { x: DX+ 0, y: -2.6, z: 90.85, yaw: 0, lean: 0.3, headX: 0.3, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.56, rD: 0.16, lF: 0.06, lD: 0.5, curlR: 0.72, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.8, wide: 1.14, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.95, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1906, { x: DX+ 0.85, y: -2.6, z: 90.8, yaw: 0, lean: 0.04, headX: -0.3, headY: 0, torsoY: 0, shoulder: 0, rF: 0.2, rD: 0.42, lF: 0.06, lD: 0.5, curlR: 0.4, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.9, browK: 0.3, wide: 1.2, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.3, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2033, { x: DX+ 0.9, y: -2.6, z: 97.8, yaw: 12, lean: 0.06, headX: -0.12, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2160, { x: DX+ 0.8, y: -2.6, z: 99.3, yaw: 62, lean: 0.16, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.46, rD: 0.32, lF: 0.06, lD: 0.5, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.8, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.55, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2287, { x: DX+ 0.75, y: -2.6, z: 99.25, yaw: 66, lean: 0.18, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.42, rD: 0.36, lF: 0.06, lD: 0.5, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.9, browK: 0.3, wide: 1.12, pupil: 0, gaze: 0, tear: 0.45, eyesShut: 0, contact: 0.5, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2414, { x: DX+ 0.2, y: -2.6, z: 96.8, yaw: 178, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.16, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.6, wide: 1.12, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2541, { x: DX+ 0.6, y: -2.6, z: 95.4, yaw: -72, lean: 0.1, headX: 0.08, headY: 0, torsoY: 0, shoulder: 0, rF: 0.18, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.6, browK: 0.5, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2668, { x: DX+ 1.35, y: -2.6, z: 95.2, yaw: 72, lean: 0.08, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.2, rD: 0.44, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1.06, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2795, { x: DX- 0.2, y: -2.6, z: 85, yaw: 182, lean: 0.1, headX: 0.02, headY: 55, torsoY: 0, shoulder: 0, rF: 0.16, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2922, { x: DX- 0.5, y: -2.25, z: 77, yaw: 180, lean: 0.06, headX: -0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.25, browL: 0.7, browK: 0.3, wide: 1.12, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3049, { x: DX- 0.55, y: -2.1, z: 69.5, yaw: 178, lean: 0.06, headX: 0.02, headY: -38, torsoY: 0, shoulder: 0, rF: 0.16, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3176, { x: DX- 0.55, y: -2.1, z: 63.5, yaw: 180, lean: 0.16, headX: 0.34, headY: 0, torsoY: 0, shoulder: 0, rF: 0.24, rD: 0.42, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3304, { x: DX+ 0.1, y: -2.1, z: 57.5, yaw: 118, lean: 0.08, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.44, rD: 0.34, lF: 0.4, lD: 0.36, curlR: 0.35, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3431, { x: DX- 0.3, y: -1.7875, z: 51, yaw: 182, lean: 0.06, headX: 0.02, headY: 42, torsoY: 0, shoulder: 0, rF: 0.15, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.6, browK: 0.3, wide: 1.06, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3558, { x: DX- 0.25, y: -0.902083, z: 42.5, yaw: 180, lean: 0.05, headX: -0.1, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3685, { x: DX- 0.2, y: -0.85, z: 36.8, yaw: 186, lean: 0.08, headX: 0.1, headY: 0, torsoY: 0, shoulder: 0, rF: 0.38, rD: 0.34, lF: 0.36, lD: 0.36, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.8, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.3, eyesShut: 0.85, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3812, { x: DX- 0.15, y: -0.85, z: 35.8, yaw: 196, lean: 0.05, headX: -0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.18, rD: 0.44, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.22, browL: 0.6, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0.35, gait: "relaxed", aura: 0, palm: 0 }],
      [3939, { x: DX- 0.1, y: -0.85, z: 34.8, yaw: 188, lean: 0.26, headX: 0.36, headY: 0, torsoY: 0, shoulder: 0, rF: 0.42, rD: 0.38, lF: 0.4, lD: 0.4, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0.55, knees: 0, walk: 0, sad: 0.2, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0.3, gait: "relaxed", aura: 0, palm: 0 }],
      [4066, { x: DX- 0.1, y: -0.85, z: 27, yaw: 180, lean: 0.05, headX: 0, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.15, browL: 0.5, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0.35, gait: "relaxed", aura: 0, palm: 0 }],
      [4193, { x: DX- 0.1, y: -0.85, z: 15, yaw: 180, lean: 0.05, headX: 0, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.15, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0.3, gait: "relaxed", aura: 0, palm: 0 }],
      [4320, { x: DX- 0.1, y: -0.85, z: 11, yaw: 180, lean: 0.05, headX: 0, headY: 0, torsoY: 0, shoulder: 0, rF: 0.14, rD: 0.46, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.15, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }]
    ]);
    var elaraTrack = makeTrack(Object.assign({}, humanBase), [
      [1, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [127, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [254, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [381, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [508, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [635, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [762, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [889, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1016, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1144, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1271, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1398, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1525, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1652, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1779, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [1906, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2033, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2160, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2287, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2414, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2541, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2668, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2795, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [2922, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3049, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3176, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3304, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3431, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3558, { x: DX- 1.02, y: -0.85, z: 39, yaw: 182, lean: 0.05, headX: 0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0.8, sad: 0.45, browL: 0.6, browK: 0.3, wide: 1.02, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3685, { x: DX- 1.02, y: -0.85, z: 35.2, yaw: 180, lean: 0.05, headX: 0.08, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0.8, sad: 0.5, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3812, { x: DX- 1.02, y: -0.85, z: 32, yaw: 180, lean: 0.05, headX: 0.08, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [3939, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [4066, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [4193, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }],
      [4320, { x: DX+ 0, y: -0.85, z: -30, yaw: 0, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "grieving", aura: 0, palm: 0 }]
    ]);
    var lucienTrack = makeTrack(Object.assign({}, humanBase), [
      [1, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 30, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.22, palm: 0 }],
      [127, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 34, lean: 0.07, headX: 0.16, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.18, palm: 0 }],
      [254, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 42, lean: 0.07, headX: 0.2, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.14, palm: 0 }],
      [381, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 38, lean: 0.07, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.1, palm: 0 }],
      [508, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 35, lean: 0.07, headX: 0.16, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.08, palm: 0 }],
      [635, { x: DX- 1.55, y: -2.6, z: 90.4, yaw: 30, lean: 0.07, headX: 0.24, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.05, palm: 0 }],
      [762, { x: DX- 1.5, y: -2.6, z: 90.55, yaw: 36, lean: 0.12, headX: 0.3, headY: 0, torsoY: 0, shoulder: 0, rF: 0.3, rD: 0.42, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.6, browK: 0.7, wide: 1, pupil: 0, gaze: 0, tear: 0.15, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.03, palm: 0 }],
      [889, { x: DX- 1.5, y: -2.6, z: 90.55, yaw: 62, lean: 0.07, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0.02, palm: 0 }],
      [1016, { x: DX- 1.35, y: -2.6, z: 90.7, yaw: 48, lean: 0.14, headX: 0.22, headY: 0, torsoY: 0, shoulder: 0, rF: 0.34, rD: 0.4, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.65, browL: 0.7, browK: 0.8, wide: 1.08, pupil: 0, gaze: 0, tear: 0.3, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1144, { x: DX- 1.35, y: -2.6, z: 90.7, yaw: 44, lean: 0.07, headX: 0.1, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1271, { x: DX- 1.05, y: -2.6, z: 91.35, yaw: 58, lean: 0.18, headX: 0.24, headY: 0, torsoY: 0, shoulder: 0, rF: 0.54, rD: 0.24, lF: 0.06, lD: 0.5, curlR: 0.25, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.6, browK: 0.7, wide: 1, pupil: 0, gaze: 0, tear: 0.25, eyesShut: 0, contact: 0.7, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1398, { x: DX- 1.68, y: -2.6, z: 92.2, yaw: 82, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1525, { x: DX- 1.68, y: -2.6, z: 92.2, yaw: 82, lean: 0.2, headX: 0.26, headY: 0, torsoY: 0, shoulder: 0, rF: 0.54, rD: 0.22, lF: 0.3, lD: 0.4, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.6, browK: 0.7, wide: 1, pupil: 0, gaze: 0, tear: 0.25, eyesShut: 0, contact: 0.8, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1652, { x: DX- 1.68, y: -2.6, z: 92.2, yaw: 76, lean: 0.12, headX: 0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.8, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1779, { x: DX- 1.68, y: -2.6, z: 92.2, yaw: 82, lean: 0.16, headX: 0.2, headY: 0, torsoY: 0, shoulder: 0, rF: 0.5, rD: 0.26, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.75, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1906, { x: DX- 1.72, y: -2.6, z: 92, yaw: 70, lean: 0.16, headX: 0.38, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.65, browL: 0.3, browK: 0.7, wide: 1, pupil: 0, gaze: 0, tear: 0.35, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2033, { x: DX- 1.9, y: -2.6, z: 97.2, yaw: 25, lean: 0.12, headX: 0.26, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2160, { x: DX- 1.9, y: -2.6, z: 97.6, yaw: 55, lean: 0.12, headX: 0.22, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2287, { x: DX- 1.85, y: -2.6, z: 97.6, yaw: 70, lean: 0.07, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2414, { x: DX- 0.8, y: -2.6, z: 95.8, yaw: 180, lean: 0.08, headX: 0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.24, rD: 0.44, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.55, browL: 0.3, browK: 0.7, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2541, { x: DX- 0.9, y: -2.6, z: 95.2, yaw: 72, lean: 0.12, headX: 0.16, headY: 0, torsoY: 0, shoulder: 0, rF: 0.3, rD: 0.42, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.65, browL: 0.8, browK: 0.7, wide: 1.1, pupil: 0, gaze: 0, tear: 0.35, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2668, { x: DX- 1.6, y: -2.6, z: 94.6, yaw: 150, lean: 0.1, headX: 0.12, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2795, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2922, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3049, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3176, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3304, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3431, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3558, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3685, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3812, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3939, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4066, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4193, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4320, { x: DX- 1.4, y: -2.6, z: 93.8, yaw: 180, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.6, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }]
    ]);
    var miraTrack = makeTrack(Object.assign({}, humanBase), [
      [1, { x: DX+ 2, y: -2.6, z: 90.3, yaw: -25, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.5, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [127, { x: DX+ 2, y: -2.6, z: 90.3, yaw: -32, lean: 0.07, headX: 0.08, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [254, { x: DX+ 1.85, y: -2.6, z: 90.55, yaw: -38, lean: 0.07, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [381, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -35, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.3, rD: 0.4, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.8, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [508, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -18, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [635, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -30, lean: 0.07, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [762, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -45, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [889, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -48, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1016, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -45, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1144, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -40, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1271, { x: DX+ 1.55, y: -2.6, z: 90.9, yaw: -35, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1398, { x: DX+ 1.5, y: -2.6, z: 91.9, yaw: -82, lean: 0.1, headX: 0.12, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1525, { x: DX+ 1.5, y: -2.6, z: 91.9, yaw: -82, lean: 0.2, headX: 0.24, headY: 0, torsoY: 0, shoulder: 0, rF: 0.54, rD: 0.22, lF: 0.3, lD: 0.4, curlR: 0.55, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.8, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1652, { x: DX+ 1.5, y: -2.6, z: 91.9, yaw: -70, lean: 0.12, headX: 0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.8, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1779, { x: DX+ 1.5, y: -2.6, z: 91.9, yaw: -82, lean: 0.16, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.5, rD: 0.26, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.75, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [1906, { x: DX+ 1.65, y: -2.6, z: 91.7, yaw: -60, lean: 0.02, headX: -0.32, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.9, browK: 0.3, wide: 1.18, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2033, { x: DX+ 1.8, y: -2.6, z: 97.8, yaw: -15, lean: 0.06, headX: -0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2160, { x: DX+ 2.2, y: -2.6, z: 98.6, yaw: -55, lean: 0.12, headX: 0.16, headY: 0, torsoY: 0, shoulder: 0, rF: 0.36, rD: 0.38, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2287, { x: DX+ 2.15, y: -2.6, z: 98.55, yaw: -58, lean: 0.14, headX: 0.18, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.5, browL: 0.8, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.3, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2414, { x: DX+ 1.4, y: -2.6, z: 97.4, yaw: 192, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.6, wide: 1.12, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2541, { x: DX+ 1.7, y: -2.6, z: 97.6, yaw: 205, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.5, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2668, { x: DX+ 2, y: -2.6, z: 96.2, yaw: -62, lean: 0.08, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.26, rD: 0.42, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.8, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2795, { x: DX+ 0.35, y: -2.6, z: 86.2, yaw: 180, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [2922, { x: DX+ 0.65, y: -2.31, z: 78.2, yaw: 180, lean: 0.06, headX: -0.12, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.25, browL: 0.7, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3049, { x: DX+ 0.6, y: -2.1, z: 70.8, yaw: 182, lean: 0.06, headX: 0.02, headY: 36, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3176, { x: DX+ 0.55, y: -2.1, z: 64.8, yaw: 180, lean: 0.1, headX: 0.24, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3304, { x: DX+ 1.15, y: -2.1, z: 58.6, yaw: 238, lean: 0.08, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.44, rD: 0.34, lF: 0.4, lD: 0.36, curlR: 0.35, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.8, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0.15, eyesShut: 0, contact: 0.6, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3431, { x: DX+ 7.6, y: -2.1, z: 63.8, yaw: 82, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3558, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3685, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3812, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [3939, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [4066, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [4193, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }],
      [4320, { x: DX+ 10.5, y: -2.1, z: 66, yaw: 80, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.3, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "relaxed", aura: 0, palm: 0 }]
    ]);
    var aurelTrack = makeTrack(Object.assign({}, humanBase), [
      [1, { x: DX+ 1.35, y: -2.6, z: 90.7, yaw: -45, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [127, { x: DX+ 1.35, y: -2.6, z: 90.7, yaw: -42, lean: 0.07, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [254, { x: DX+ 1.3, y: -2.6, z: 90.85, yaw: -30, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [381, { x: DX+ 1.25, y: -2.6, z: 91, yaw: -28, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [508, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -30, lean: 0.18, headX: 0.26, headY: 0, torsoY: 0, shoulder: 0, rF: 0.52, rD: 0.28, lF: 0.06, lD: 0.5, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.8, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.6, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [635, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -25, lean: 0.07, headX: 0.1, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.6, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [762, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -55, lean: 0.07, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [889, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -88, lean: 0.08, headX: 0.02, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.5, browK: 0.7, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1016, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -85, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.45, browL: 0.3, browK: 0.6, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1144, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -70, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1271, { x: DX+ 0.95, y: -2.6, z: 91.35, yaw: -55, lean: 0.07, headX: 0.05, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1398, { x: DX+ 0.9, y: -2.6, z: 93.6, yaw: -168, lean: 0.1, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1525, { x: DX+ 0.9, y: -2.6, z: 93.6, yaw: -168, lean: 0.2, headX: 0.26, headY: 0, torsoY: 0, shoulder: 0, rF: 0.54, rD: 0.22, lF: 0.34, lD: 0.38, curlR: 0.5, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.8, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.8, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1652, { x: DX+ 0.9, y: -2.6, z: 93.6, yaw: -175, lean: 0.12, headX: 0.04, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.4, browL: 0.9, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0.2, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1779, { x: DX+ 0.9, y: -2.6, z: 93.6, yaw: -168, lean: 0.16, headX: 0.2, headY: 0, torsoY: 0, shoulder: 0, rF: 0.5, rD: 0.26, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.8, browK: 0.3, wide: 1, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.75, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [1906, { x: DX+ 0.95, y: -2.6, z: 93.85, yaw: -160, lean: 0.02, headX: -0.3, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.3, browL: 0.9, browK: 0.3, wide: 1.16, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2033, { x: DX+ 0.7, y: -2.6, z: 98.6, yaw: 175, lean: 0.1, headX: -0.06, headY: 0, torsoY: 0, shoulder: 0, rF: 0.08, rD: 0.5, lF: 0.06, lD: 0.5, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0, walk: 0, sad: 0.35, browL: 0.7, browK: 0.3, wide: 1.08, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2160, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -118, lean: 0.14, headX: 0.2, headY: 0, torsoY: 0, shoulder: 0.06, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.06, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2287, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -122, lean: 0.12, headX: 0.1, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.4, rD: 0.38, lF: 0.06, lD: 0.5, curlR: 0.3, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.45, browL: 0.9, browK: 0.3, wide: 1.1, pupil: 0, gaze: 0, tear: 0.25, eyesShut: 0, contact: 0.5, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2414, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2541, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2668, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2795, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [2922, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3049, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3176, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3304, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3431, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3558, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3685, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3812, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [3939, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4066, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4193, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }],
      [4320, { x: DX+ 2.6, y: -2.25, z: 100.2, yaw: -120, lean: 0.12, headX: 0.14, headY: 0, torsoY: 0, shoulder: 0.05, rF: 0.34, rD: 0.42, lF: 0.32, lD: 0.44, curlR: 0.45, curlL: 0.45, spreadR: 0.3, spreadL: 0.28, armRY: 16, armLY: -10, armOut: 0.13, armSwing: 1, wristR: 0.12, wristL: 0.12, kneel: 0, knees: 0.75, walk: 0, sad: 0.4, browL: 0.7, browK: 0.3, wide: 1.05, pupil: 0, gaze: 0, tear: 0, eyesShut: 0, contact: 0.2, cheek: 0, gait: "cautious", aura: 0, palm: 0 }]
    ]);
    var foxTrack = makeTrack({ x: DX, y: -2.6, z: 91.05, yaw: 0, lie: 0, sit: .6, walk: 0,
      limp: .85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: .9, tailCurl: .8,
      tailUp: 0, tremble: .5, glow: 0, paw: 1.15, eyeOpen: 1 }, [
      [1, { x: DX+ 0, y: -2.6, z: 91.05, yaw: 0, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.9, tailCurl: 0.8, tailUp: 0, tremble: 0.5, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [127, { x: DX+ 0, y: -2.6, z: 91.05, yaw: 4, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.85, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [254, { x: DX- 0.1, y: -2.6, z: 91.1, yaw: 10, lie: 0, sit: 0.58, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [381, { x: DX- 0.2, y: -2.6, z: 91.12, yaw: 14, lie: 0, sit: 0.58, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [508, { x: DX- 0.35, y: -2.6, z: 91.14, yaw: 16, lie: 0, sit: 0.55, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [635, { x: DX- 0.55, y: -2.6, z: 91.15, yaw: 18, lie: 0, sit: 0.68, walk: 0, limp: 0.85, headX: -0.1, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.3, eyeOpen: 1 }],
      [762, { x: DX- 0.55, y: -2.6, z: 91.15, yaw: 8, lie: 0, sit: 0.62, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [889, { x: DX- 0.55, y: -2.6, z: 91.15, yaw: -6, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [1016, { x: DX- 0.55, y: -2.6, z: 91.15, yaw: -14, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [1144, { x: DX- 0.55, y: -2.6, z: 91.15, yaw: -8, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [1271, { x: DX- 0.6, y: -2.6, z: 91.1, yaw: -4, lie: 0, sit: 0.58, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [1398, { x: DX- 0.8, y: -2.6, z: 90.95, yaw: 22, lie: 0, sit: 0.55, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [1525, { x: DX- 0.8, y: -2.6, z: 90.95, yaw: 26, lie: 0, sit: 0.62, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.35, eyeOpen: 1 }],
      [1652, { x: DX- 0.8, y: -2.6, z: 90.95, yaw: 20, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.3, eyeOpen: 1 }],
      [1779, { x: DX- 0.8, y: -2.6, z: 90.95, yaw: 24, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.55, glow: 0, paw: 1.3, eyeOpen: 1 }],
      [1906, { x: DX- 0.85, y: -2.6, z: 90.8, yaw: 16, lie: 0, sit: 0.55, walk: 0, limp: 0.85, headX: -0.22, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2033, { x: DX- 1.2, y: -2.6, z: 97, yaw: 10, lie: 0, sit: 0.35, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2160, { x: DX- 0.2, y: -2.6, z: 98.8, yaw: 40, lie: 0, sit: 0.6, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.85, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2287, { x: DX- 0.15, y: -2.6, z: 98.8, yaw: 44, lie: 0, sit: 0.62, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2414, { x: DX+ 0, y: -2.6, z: 97.8, yaw: 178, lie: 0, sit: 0.5, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.55, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2541, { x: DX- 0.1, y: -2.6, z: 96.9, yaw: 150, lie: 0, sit: 0.55, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2668, { x: DX- 1.1, y: -2.6, z: 96.4, yaw: 120, lie: 0, sit: 0.55, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2795, { x: DX- 1, y: -2.6, z: 86, yaw: 180, lie: 0, sit: 0.12, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [2922, { x: DX- 1.05, y: -2.3, z: 78, yaw: 180, lie: 0, sit: 0.1, walk: 0, limp: 0.85, headX: -0.14, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3049, { x: DX- 1.1, y: -2.1, z: 70.5, yaw: 178, lie: 0, sit: 0.1, walk: 0, limp: 0.85, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3176, { x: DX- 1.2, y: -2.1, z: 64.6, yaw: 180, lie: 0, sit: 0.42, walk: 0, limp: 0.68, headX: 0.2, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.28, eyeOpen: 1 }],
      [3304, { x: DX- 0.75, y: -2.1, z: 58.6, yaw: 196, lie: 0, sit: 0.4, walk: 0, limp: 0.62, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3431, { x: DX- 1, y: -1.89167, z: 52, yaw: 180, lie: 0, sit: 0.12, walk: 0, limp: 0.6, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3558, { x: DX- 0.95, y: -1.00625, z: 43.5, yaw: 180, lie: 0, sit: 0.12, walk: 0, limp: 0.58, headX: -0.08, headY: 0, headZ: 0, headLift: 0, ear: 0.95, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3685, { x: DX- 0.85, y: -0.85, z: 37.9, yaw: 184, lie: 0, sit: 0.5, walk: 0, limp: 0.56, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3812, { x: DX- 0.8, y: -0.85, z: 36.8, yaw: 190, lie: 0, sit: 0.55, walk: 0, limp: 0.55, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [3939, { x: DX- 0.72, y: -0.85, z: 35.6, yaw: 196, lie: 0, sit: 0.62, walk: 0, limp: 0.55, headX: -0.12, headY: 0, headZ: 0, headLift: 0, ear: 0.9, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.32, eyeOpen: 1 }],
      [4066, { x: DX- 0.85, y: -0.85, z: 28, yaw: 180, lie: 0, sit: 0.1, walk: 0, limp: 0.55, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [4193, { x: DX- 0.85, y: -0.85, z: 16, yaw: 180, lie: 0, sit: 0.1, walk: 0, limp: 0.55, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }],
      [4320, { x: DX- 0.85, y: -0.85, z: 12, yaw: 180, lie: 0, sit: 0.1, walk: 0, limp: 0.55, headX: 0, headY: 0, headZ: 0, headLift: 0, ear: 0.8, tailCurl: 0.8, tailUp: 0, tremble: 0.35, glow: 0, paw: 1.15, eyeOpen: 1 }]
    ]);
    /* THE CAMERA — [frame, px, py, pz, tx, ty, tz], two keys per
       beat; authored cuts at beat boundaries, glide inside. */
    var camTrack = makeTrack({ px: DX + 1.78, py: -.92, pz: 95.55, tx: DX, ty: -1.45, tz: 92.5 },
      [
      [1, DX+ 1.55, -1, 94.9, DX+ 0, -1.48, 92.5],
      [127, DX+ 1.45, -0.97, 94.7, DX+ 0, -1.48, 92.5],
      [128, DX+ 2.6, -0.7, 94.6, DX+ 0.2, -1.35, 91.2],
      [254, DX+ 2.45, -0.68, 94.3, DX+ 0.2, -1.35, 91.2],
      [255, DX+ 2.95, -0.75, 90.1, DX+ 1.55, -1.3, 90.9],
      [381, DX+ 2.85, -0.72, 90.35, DX+ 1.55, -1.3, 90.9],
      [382, DX+ 2.7, -0.8, 93.2, DX+ 0.95, -1.35, 91.3],
      [508, DX+ 2.55, -0.78, 92.9, DX+ 0.95, -1.35, 91.3],
      [509, DX+ 1.7, -1.85, 88.9, DX- 0.35, -2.25, 91.15],
      [635, DX+ 1.55, -1.8, 89.2, DX- 0.35, -2.25, 91.15],
      [636, DX- 3.15, -0.75, 90.3, DX- 1.5, -1.3, 90.55],
      [762, DX- 3.05, -0.72, 90.55, DX- 1.5, -1.3, 90.55],
      [763, DX+ 0, -0.65, 88.1, DX- 0.3, -1.32, 91],
      [889, DX+ 0.12, -0.62, 88.4, DX- 0.3, -1.32, 91],
      [890, DX- 3.05, -0.78, 90.2, DX- 1.35, -1.32, 90.7],
      [1016, DX- 2.95, -0.75, 90.45, DX- 1.35, -1.32, 90.7],
      [1017, DX+ 2.15, -0.75, 90.6, DX+ 0.42, -1.3, 91.45],
      [1144, DX+ 2.05, -0.72, 90.85, DX+ 0.42, -1.3, 91.45],
      [1145, DX+ 0, -0.35, 85.6, DX+ 0, -1.45, 92.2],
      [1271, DX+ 0.15, -0.32, 86, DX+ 0, -1.45, 92.2],
      [1272, DX+ 0, 3.4, 88.2, DX+ 0, -2.2, 92.4],
      [1398, DX+ 0, 3.1, 89, DX+ 0, -2.2, 92.4],
      [1399, DX+ 2.9, -1.15, 89.6, DX+ 0, -1.75, 92.3],
      [1525, DX+ 2.7, -1.1, 90, DX+ 0, -1.75, 92.3],
      [1526, DX+ 1.7, -0.72, 93.9, DX+ 0, -1.35, 91.3],
      [1652, DX+ 1.6, -0.7, 93.7, DX+ 0, -1.35, 91.3],
      [1653, DX+ 1.28, -1.18, 90.95, DX+ 0, -1.52, 92.5],
      [1779, DX+ 1.18, -1.14, 91.1, DX+ 0, -1.52, 92.5],
      [1780, DX+ 0, 0.15, 86.4, DX+ 0, -0.9, 96.8],
      [1906, DX+ 0, 1.25, 87.7, DX+ 0, -0.6, 98.2],
      [1907, DX- 3.4, -0.3, 98.6, DX+ 0.8, -1.5, 98.4],
      [2033, DX- 3.25, -0.35, 98.9, DX+ 0.8, -1.5, 98.5],
      [2034, DX+ 3.1, -0.85, 94.9, DX+ 1.85, -1.55, 99.8],
      [2160, DX+ 3, -0.82, 95.15, DX+ 1.85, -1.55, 99.8],
      [2161, DX+ 3.3, -0.9, 96.9, DX+ 1.95, -1.6, 99.9],
      [2287, DX+ 3.2, -0.88, 97.1, DX+ 1.95, -1.6, 99.9],
      [2288, DX+ 0, -0.2, 86.5, DX+ 0, -1.35, 95.5],
      [2414, DX+ 0.15, -0.25, 87.1, DX- 0.1, -1.35, 95.6],
      [2415, DX+ 3.6, -0.8, 93.2, DX- 0.2, -1.35, 95.3],
      [2541, DX+ 3.45, -0.78, 93.5, DX- 0.2, -1.35, 95.3],
      [2542, DX+ 3.8, -0.8, 92.6, DX+ 0.7, -1.35, 95.4],
      [2668, DX+ 3.65, -0.78, 92.9, DX+ 0.7, -1.35, 95.4],
      [2669, DX+ 1.4, 0.5, 94.6, DX- 0.3, -1.7, 87.8],
      [2795, DX+ 1.3, 0.55, 92.9, DX- 0.3, -1.75, 86.8],
      [2796, DX+ 2.1, -0.6, 71.5, DX- 0.2, -1.5, 78.5],
      [2922, DX+ 2, -0.5, 73, DX- 0.2, -1.45, 79.5],
      [2923, DX- 2.1, -0.7, 66, DX+ 0, -1.45, 70.2],
      [3049, DX- 2, -0.65, 67.2, DX+ 0, -1.45, 70.8],
      [3050, DX+ 2.05, -1.7, 60.2, DX- 0.7, -1.95, 64.4],
      [3176, DX+ 1.95, -1.65, 60.8, DX- 0.7, -1.95, 64.4],
      [3177, DX- 2, -0.75, 53.8, DX+ 0.7, -1.5, 58.2],
      [3304, DX- 1.9, -0.72, 54.1, DX+ 0.7, -1.5, 58.2],
      [3305, DX- 2.2, -0.3, 49.6, DX+ 1, -1.45, 57.2],
      [3431, DX- 2.35, -0.2, 48.4, DX+ 0.4, -1.4, 54.5],
      [3432, DX+ 3.2, 0.5, 38.4, DX- 0.2, -0.1, 43.2],
      [3558, DX+ 3.05, 0.6, 39.4, DX- 0.2, -0.05, 43.4],
      [3559, DX+ 2.1, 0.5, 34.4, DX- 0.55, 0.2, 37.6],
      [3685, DX+ 2.05, 0.5, 34.5, DX- 0.55, 0.2, 37.6],
      [3686, DX+ 1.85, 0.5, 33, DX- 0.15, 0.3, 35.8],
      [3812, DX+ 1.72, 0.48, 33.3, DX- 0.15, 0.3, 35.8],
      [3813, DX+ 2, 0.35, 32.2, DX- 0.45, -0.55, 35.4],
      [3939, DX+ 1.9, 0.4, 32.5, DX- 0.45, -0.55, 35.4],
      [3940, DX+ 0.4, 1.6, 39, DX- 0.1, -0.1, 30],
      [4066, DX+ 0.3, 2.3, 37.2, DX- 0.1, -0.2, 25.5],
      [4067, DX+ 0.5, 0.6, 15.2, DX+ 0, 0, 30],
      [4193, DX+ 0.45, 1.6, 15.5, DX+ 0, 1.1, 33],
      [4194, DX+ 0, 0.9, 15.5, DX+ 0, 0.7, 30],
      [4320, DX+ 0, 0.9, 15.5, DX+ 0, 0.7, 30]
      ].map(function (c) { return [c[0], { px: c[1], py: c[2], pz: c[3], tx: c[4], ty: c[5], tz: c[6] }]; }));
    /* ================= COLLISION LAYER (Ep2) =================
       Deterministic pure function of frame: static collider table +
       dynamic door/archive/case/platform state, clamp+slide resolve
       applied to character roots, fox (root + head/tail points) and
       camera (capsule + boom pull-in). Authored staging is re-authored
       to clear these colliders; the resolver is the safety net and its
       correction magnitude is logged (window.__bwmCollisionLog) and
       exposed to QA as M19-M22. Ep1 does NOT share this yet: its
       tracks are unaudited, enabling it there is a separate audit. */
    function doorAngleAt(f) {
      /* Ep3: door ajar at the Ep2 ending, Lucien pushes in beat 2,
         then it drifts toward closed behind him */
      return K(f, [[1, .55], [150, .62], [230, .95], [480, .8], [720, .55], [1200, .3], [4320, .3]]);
    }
    function archPoseAt(f) {
      /* Ep3: the archive shelf rotates open in beat 5, revealing
         the west escape passage behind it */
      var a = ss((f - 505) / 80);
      return { x: lerp(-5.6, -6.15, a), rot: lerp(Math.PI / 2.6, Math.PI / 1.72, a) };
    }
    function ledgeYAt(f) { return -.7; } /* Ep3: trial ledge retired */
    function drawerYAt(f) { return -.06; } /* Ep3: drawer retired */
    function crystalYAt(f) {
      /* Ep3: crystal pulses and rises as the archive shakes (beat 4),
         then settles back over the dais */
      return 3.05 + .55 * ss((f - 400) / 70) * (1 - ss((f - 560) / 110));
    }
    var _collCache = { f: -1, v: null };
    function collidersAt(f) {
      if (_collCache.f === f) return _collCache.v;
      var solid = [], soft = [], support = [];
      function obb(id, cx, cz, hx, hz, rot, y0, y1, list) {
        (list || solid).push({ id: id, type: "obb", cx: cx, cz: cz, hx: hx, hz: hz,
                               rot: rot || 0, y0: y0, y1: y1 });
      }
      function cyl(id, cx, cz, r, y0, y1, list) {
        (list || solid).push({ id: id, type: "cyl", cx: cx, cz: cz, r: r, y0: y0, y1: y1 });
      }
      /* buried road walls (east gap z61-65: side passage mouth) */
      obb("wall-west", -3.7, 69, .3, 15, 0, -2.1, 4.3);
      obb("wall-east", 3.7, 57.5, .3, 3.5, 0, -2.1, 4.3);
      obb("wall-east", 3.7, 69.25, .3, 4.25, 0, -2.6, 4.3);
      obb("wall-east", 3.7, 81.25, .3, 2.75, 0, -2.6, 4.3);
      obb("passage-south", 4.6, 60.7, 1.7, .3, 0, -2.1, 4.3);
      obb("passage-east", 6.2, 70.5, .3, 5.5, 0, -2.1, 4.3);
      obb("passage-inner", 3.9, 68.5, .3, 3.5, 0, -2.1, 4.3);
      /* tunnel mouth south */
      obb("tunnel-west", -2.6, 53.6, 1.6, .35, 0, -2.1, 4.3);
      obb("tunnel-east", 2.6, 53.6, 1.6, .35, 0, -2.1, 4.3);
      /* road pillars */
      [58, 64, 70, 76, 82].forEach(function (z) {
        [-2.65, 2.65].forEach(function (x) {
          if (x > 0 && (z === 64 || z === 76)) return;
          cyl("pillar", x, z, .4, -2.6, 4.1);
        });
      });
      /* Gate chamber + archive walls/columns */
      obb("wall-west", -6.2, 96, .3, 12, 0, -2.6, 5.4);
      obb("wall-east", 6.2, 96, .3, 12, 0, -2.6, 5.4);
      obb("wall-back", 0, 108.3, 6.5, .3, 0, -2.6, 5.4);
      [[-5.2, 87], [5.2, 87], [-5.2, 93], [5.2, 93], [-5.2, 99], [5.2, 99], [-5.2, 105], [5.2, 105]]
        .forEach(function (c) { cyl("pillar", c[0], c[1], .5, -2.6, 5.0); });
      /* Gate wall + dynamic doors (seam opens beat 28) */
      obb("gate-wall", -4.25, 96, 1.95, .35, 0, -2.6, 5.4);
      obb("gate-wall", 4.25, 96, 1.95, .35, 0, -2.6, 5.4);
      var go = gateOpenAt(f);
      obb("gate-door", -1.15 - go * 2.2, 96, 1.15, .28, 0, -2.6, 3.0);
      obb("gate-door", 1.15 + go * 2.2, 96, 1.15, .28, 0, -2.6, 3.0);
      /* central lock pedestal */
      cyl("lock-pedestal", 0, 92.5, .38, -2.6, -1.65);
      /* archive alcoves (soft: tableau furniture) */
      [[-5.5, 99], [-5.5, 104], [5.5, 104], [5.5, 98.6]].forEach(function (a) {
        obb("alcove", a[0], a[1], .45, 1.1, 0, -2.6, .8, soft);
      });
      /* descending shutters either side of the lock */
      var shy = lerp(4.6, .4, shutterAt(f));
      obb("shutter", -2.9, 89.5, 1.0, .23, 0, shy - 1.8, shy + 1.8);
      obb("shutter", 2.9, 89.5, 1.0, .23, 0, shy - 1.8, shy + 1.8);
      /* Episode 05: forest trees + signpost + bench + witness
         stones + bridge rails/newels + guards (dynamic) */
      ep5.trees.forEach(function (t) {
        cyl("tree", t.x, t.z, t.r, t.y, t.y + 3.4);
      });
      cyl("signpost", 1.9, 56.5, .09, -2.1, -.4);
      obb("bench", 2.95, 100.55, .9, .42, -.5, -2.6, -2.3);
      /* witness stones are low carved points (top -2.1): hands rest
         on them, they are not body colliders */
      [-1.62, 1.62].forEach(function (x) {
        obb("bridge-rail", x, 30, .17, 16, 0, -.85, -.1);
        cyl("bridge-newel", x, 45.6, .26, -.85, .3);
        cyl("bridge-newel", x, 14.6, .26, -.85, .3);
      });
      if (f >= 2288) {
        var gIn2 = ss((f - 2288) / 110);
        cyl("guard", -1.7, lerp(85.6, 89.3, gIn2), .34, -2.6, -.6);
        cyl("guard", 1.7, lerp(85.6, 89.3, gIn2) + .35, .34, -2.6, -.6);
      }
      /* supports: road -2.1, descending lower road, chamber -2.6 */
      support.push({ id: "floor", type: "plane", top: -2.6 });
      support.push({ id: "road", type: "rect", cx: 1.2, cz: 64, hx: 5.2, hz: 10, rot: 0, top: -2.1 });
      [[75, -2.15], [77, -2.25], [79, -2.35], [81, -2.45], [83, -2.55]].forEach(function (s2) {
        support.push({ id: "lower-road", type: "rect", cx: 0, cz: s2[0], hx: 3.7, hz: 1.05, rot: 0, top: s2[1] });
      });
      /* Episode 05 supports: forest rise, bridge deck, town */
      for (var rz = 53; rz >= 42.5; rz -= 1.5) {
        support.push({ id: "forest-rise", type: "rect", cx: 0, cz: rz, hx: 8, hz: .8,
                       rot: 0, top: -2.1 + (54 - rz) * (1.25 / 12) });
      }
      support.push({ id: "bridge-deck", type: "rect", cx: 0, cz: 28, hx: 2.6, hz: 14.5, rot: 0, top: -.85 });
      support.push({ id: "town", type: "rect", cx: 0, cz: 6, hx: 17, hz: 9, rot: 0, top: -.85 });
      support.push({ id: "village-road", type: "rect", cx: 6, cz: 63, hx: 6, hz: 4, rot: 0, top: -2.1 });
      var v = { solid: solid, soft: soft, support: support };
      _collCache = { f: f, v: v };
      return v;
    }
    function _collPoint(c, px, pz, r) {
      /* clearance (dist to surface - r) and outward normal */
      if (c.type === "cyl") {
        var dx = px - c.cx, dz = pz - c.cz, d = Math.hypot(dx, dz);
        if (d < 1e-6) return { clear: -c.r - r, nx: 1, nz: 0 };
        return { clear: d - c.r - r, nx: dx / d, nz: dz / d };
      }
      var ca = Math.cos(c.rot), sa = Math.sin(c.rot);
      var ex = px - c.cx, ez = pz - c.cz;
      var lx = ca * ex - sa * ez, lz = sa * ex + ca * ez;
      var qx = clamp(lx, -c.hx, c.hx), qz = clamp(lz, -c.hz, c.hz);
      var nlx, nlz, clear;
      if (qx === lx && qz === lz) {
        var mx = c.hx - Math.abs(lx), mz = c.hz - Math.abs(lz);
        if (mx < mz) { nlx = lx < 0 ? -1 : 1; nlz = 0; clear = -mx - r; }
        else { nlx = 0; nlz = lz < 0 ? -1 : 1; clear = -mz - r; }
      } else {
        var ddx = lx - qx, ddz = lz - qz, dd = Math.hypot(ddx, ddz);
        nlx = ddx / dd; nlz = ddz / dd; clear = dd - r;
      }
      return { clear: clear, nx: ca * nlx + sa * nlz, nz: -sa * nlx + ca * nlz };
    }
    function _collSupport(coll, lx, lz) {
      var top = -Infinity, id = "floor"; /* Ep3 stair supports sit below y=0 */
      coll.support.forEach(function (sp) {
        var inside = false;
        if (sp.type === "plane") inside = true;
        else if (sp.type === "disc")
          inside = Math.hypot(lx - sp.cx, lz - sp.cz) <= sp.r;
        else {
          var ca = Math.cos(sp.rot), sa = Math.sin(sp.rot);
          var ex = lx - sp.cx, ez = lz - sp.cz;
          inside = Math.abs(ca * ex - sa * ez) <= sp.hx &&
                   Math.abs(sa * ex + ca * ez) <= sp.hz;
        }
        if (inside && sp.top > top) { top = sp.top; id = sp.id; }
      });
      return { top: top, id: id };
    }
    function _collResolveXZ(coll, lx, lz, y0, y1, points) {
      function scan(x, z, list) {
        var worst = null;
        list.forEach(function (c) {
          points.forEach(function (pt) {
            var py0 = pt.y0 == null ? y0 : pt.y0, py1 = pt.y1 == null ? y1 : pt.y1;
            if (py0 >= c.y1 || py1 <= c.y0) return;
            var q = _collPoint(c, x + pt.dx, z + pt.dz, pt.r);
            if (!worst || q.clear < worst.clear)
              worst = { clear: q.clear, nx: q.nx, nz: q.nz, id: c.id };
          });
        });
        return worst;
      }
      var authored = scan(lx, lz, coll.solid);
      var softW = scan(lx, lz, coll.soft);
      var x = lx, z = lz, corr = 0;
      for (var it = 0; it < 3; it++) {
        var w = scan(x, z, coll.solid);
        if (!w || w.clear >= 0) break;
        var push = Math.min(-w.clear, .6 - corr);
        if (push <= 0) break;
        x += w.nx * push; z += w.nz * push; corr += push;
      }
      var post = scan(x, z, coll.solid);
      return { lx: x, lz: z, corrXZ: Math.hypot(x - lx, z - lz),
               authoredClear: authored ? authored.clear : 9,
               authoredId: authored ? authored.id : null,
               clear: post ? post.clear : 9, worstId: post ? post.id : null,
               softClear: softW ? softW.clear : 9, softId: softW ? softW.id : null };
    }
    window.__bwmCollisionLog = new Map();
    function _collLog(f, who, corr, id) {
      if (corr > .02) window.__bwmCollisionLog.set(f + "|" + who,
        { frame: f, who: who, correction: +corr.toFixed(4), collider: id });
    }
    function collidePose(f, who, pose, opts) {
      var coll = collidersAt(f);
      var out = Object.assign({}, pose);
      var lx = pose.x - DX, lz = pose.z, y = pose.y || 0;
      var ox = lx, oz = lz, oy = y;
      var sup0 = _collSupport(coll, lx, lz);
      var authoredSupport = y - sup0.top, supportId = sup0.id;
      var res = null, first = null;
      for (var pass = 0; pass < 2; pass++) {
        if (!opts.carried) {
          var sup = _collSupport(coll, lx, lz);
          if (y < sup.top - .02) { y = sup.top; supportId = sup.id; }
        }
        res = _collResolveXZ(coll, lx, lz, y, y + opts.height, opts.points);
        if (pass === 0) { first = res; lx = res.lx; lz = res.lz; }
      }
      lx = res.lx; lz = res.lz;
      var supPost = _collSupport(coll, lx, lz);
      out.x = DX + lx; out.z = lz; out.y = y;
      var corr = Math.hypot(lx - ox, lz - oz, y - oy);
      out._coll = { authoredClear: first.authoredClear, authoredId: first.authoredId,
        clear: res.clear, worstId: res.worstId, softClear: first.softClear,
        softId: first.softId, authoredSupport: authoredSupport,
        correctionId: Math.abs(y - oy) > Math.hypot(lx - ox, lz - oz)
          ? supportId : first.authoredId,
        support: y - supPost.top, supportId: supportId, correction: corr,
        carried: !!opts.carried };
      _collLog(f, who, corr, res.authoredId || supportId);
      return out;
    }
    function resolvedKael(f) {
      return collidePose(f, "kael", kaelTrack(f),
        { height: 1.88, points: [{ dx: 0, dz: 0, r: .35 }] });
    }
    function resolvedLucien(f) {
      return collidePose(f, "lucien", lucienTrack(f),
        { height: 2.01, points: [{ dx: 0, dz: 0, r: .35 }] });
    }
    function resolvedAurel(f) {
      return collidePose(f, "aurel", aurelTrack(f),
        { height: 1.68, points: [{ dx: 0, dz: 0, r: .35 }] });
    }
    function resolvedMira(f) {
      return collidePose(f, "mira", miraTrack(f),
        { height: 1.78, points: [{ dx: 0, dz: 0, r: .33 }] });
    }
    function resolvedFox(f) {
      var fp = foxTrack(f), kp = resolvedKael(f);
      var attach = 0; /* Ep4: fox walks/limps beside Kael, never carried */
      if (attach > 0) {
        var yr = kp.yaw * DEG;
        /* fox drapes on the west/left shoulder BESIDE the head (root
           .24 m west of the neck, chin height), facing back over the
           shoulder so its head sits by Kael's cheek, bandaged paw
           hanging clear of his chest — never worn as a hat */
        /* cradled against his chest, facing the way he faces,
           bandaged paw hanging clear of the ropes */
        var sx = kp.x + Math.sin(yr) * .4;
        var sz = kp.z + Math.cos(yr) * .4;
        fp.x = lerp(fp.x, sx, attach); fp.z = lerp(fp.z, sz, attach);
        fp.y = lerp(fp.y || 0, (kp.y || 0) + .92 - (kp.kneel || 0) * .3, attach);
        var tyaw = kp.yaw;
        while (tyaw - fp.yaw > 180) tyaw -= 360;
        while (tyaw - fp.yaw < -180) tyaw += 360;
        fp.yaw = lerp(fp.yaw, tyaw, attach);
        fp.lie = Math.max(fp.lie || 0, attach * .6);
      }
      var fy = fp.yaw * DEG, fx = Math.sin(fy), fz = Math.cos(fy);
      return collidePose(f, "fox", fp, { height: .8, carried: attach > .5,
        points: [{ dx: 0, dz: 0, r: .25 },
                 { dx: fx * .426, dz: fz * .426, r: .12, y0: (fp.y || 0) + .3, y1: (fp.y || 0) + .8 },
                 { dx: -fx * .56, dz: -fz * .56, r: .12, y0: (fp.y || 0) + .2, y1: (fp.y || 0) + .7 }] });
    }
    function _rayHit(c, ox, oz, dx, dz) {
      /* distance along unit ray to collider surface, or null */
      if (c.type === "cyl") {
        var ex = ox - c.cx, ez = oz - c.cz;
        var b = ex * dx + ez * dz, cc = ex * ex + ez * ez - c.r * c.r;
        var disc = b * b - cc;
        if (disc < 0) return null;
        var t = -b - Math.sqrt(disc);
        return t > 0 ? t : null;
      }
      var ca = Math.cos(c.rot), sa = Math.sin(c.rot);
      var px = ox - c.cx, pz = oz - c.cz;
      var lox = ca * px - sa * pz, loz = sa * px + ca * pz;
      var ldx = ca * dx - sa * dz, ldz = sa * dx + ca * dz;
      var tmin = 0, tmax = 1e9;
      [[lox, ldx, c.hx], [loz, ldz, c.hz]].forEach(function (ax) {
        if (Math.abs(ax[1]) < 1e-9) { if (Math.abs(ax[0]) > ax[2]) tmax = -1; }
        else {
          var t1 = (-ax[2] - ax[0]) / ax[1], t2 = (ax[2] - ax[0]) / ax[1];
          tmin = Math.max(tmin, Math.min(t1, t2));
          tmax = Math.min(tmax, Math.max(t1, t2));
        }
      });
      return (tmax >= tmin && tmin > 0) ? tmin : null;
    }
    function occludedBy(f, cam, tx, ty, tz) {
      var coll = collidersAt(f);
      var ox = cam.px - DX, oz = cam.pz, gx = tx - DX, gz = tz;
      var dx = gx - ox, dz = gz - oz, dist = Math.hypot(dx, dz);
      if (dist < .1) return null;
      dx /= dist; dz /= dist;
      var best = null;
      coll.solid.forEach(function (c) {
        var t = _rayHit(c, ox, oz, dx, dz);
        if (t == null || t > dist - .45 || t < .15) return;
        var hy = lerp(cam.py, ty, t / dist);
        if (hy < c.y0 || hy > c.y1) return;
        if (!best || t < best.t) best = { t: t, id: c.id };
      });
      return best ? best.id : null;
    }
    function collideCamera(f, cam) {
      var coll = collidersAt(f);
      var out = Object.assign({}, cam);
      var lx = cam.px - DX, lz = cam.pz, py = cam.py;
      var ox = lx, oz = lz, oy = py;
      if (Math.hypot(lx, lz + 10.2) <= 2.0 && py < 1.1) py = 1.1;
      var pts = [{ dx: 0, dz: 0, r: .35 }];
      var res = _collResolveXZ(coll, lx, lz, py - .05, py + .05, pts);
      lx = res.lx; lz = res.lz;
      /* boom pull-in: occluder between camera and target pulls the
         camera toward the target (hit - .35), capped, ramped in-beat.
         Door/facade/walls excluded: threshold shots look through them. */
      var tx = cam.tx - DX, tz = cam.tz;
      var dx = tx - lx, dz = tz - lz, subj = Math.hypot(dx, dz);
      var boom = 0;
      if (subj > .5) {
        var ux = dx / subj, uz = dz / subj, hit = null;
        coll.solid.forEach(function (c) {
          if (/^(door|facade|wall|gate-wall|tunnel|passage|pillar|shutter)/.test(c.id)) return;
          var t = _rayHit(c, lx, lz, ux, uz);
          if (t == null || t >= subj - .35 || t < .15) return;
          var hy = lerp(py, cam.ty, t / subj);
          if (hy < c.y0 || hy > c.y1) return;
          if (hit == null || t < hit) hit = t;
        });
        if (hit != null) {
          var prog = beatProg(f);
          boom = Math.min(subj - Math.max(1.2, hit - .35), .6) *
                 ss(clamp(prog * 2.5, 0, 1));
          if (boom > 0) { lx += ux * boom; lz += uz * boom; }
        }
      }
      var res2 = _collResolveXZ(coll, lx, lz, py - .05, py + .05, pts);
      lx = res2.lx; lz = res2.lz;
      out.px = DX + lx; out.pz = lz; out.py = py;
      var corr = Math.hypot(lx - ox, lz - oz, py - oy);
      out._coll = { authoredClear: res.authoredClear, authoredId: res.authoredId,
        clear: res2.clear, worstId: res2.worstId, softClear: res.softClear,
        softId: res.softId, surface: res2.clear + .35, boom: boom,
        correction: corr };
      _collLog(f, "camera", corr, res.authoredId);
      return out;
    }
    function resolvedCam(f) { return collideCamera(f, camTrack(f)); }

    /* SHORT vertical reframing (SHORT-9x16.md): per segment, re-aim
       the authored camera target toward the live subject, dolly the
       offset, bias headroom, widen the lens (applyLens) — then run
       the reframed camera back through collideCamera so penetration
       stays 0. Not a center crop: subject-tracked per segment. */
    var SHORT_CAM = [
      { subj: "pair",     blend: .55, dolly: 1.15, ty: .15, fov: 62 },
      { subj: "kael",     blend: .60, dolly: 1.05, ty: .10, fov: 58, rot: 160 },
      { subj: "foxpanel", blend: .65, dolly: .95,  ty: 0,   fov: 54 },
      { subj: "pair",     blend: .55, dolly: .92,  ty: .10, fov: 60, rot: -35 },
      { subj: "kael",     blend: .60, dolly: 1.10, ty: .20, fov: 58 },
      { subj: "kael",     blend: .60, dolly: .95,  ty: .10, fov: 56 },
      { subj: "pair",     blend: .55, dolly: 1.10, ty: .10, fov: 58 },
      { subj: "pair",     blend: .50, dolly: 1.15, ty: .10, fov: 60,
        cam: [-2.55, 1.60, -13.40, -1.60, 1.15, -7.80] },
      { subj: "key",      blend: .75, dolly: .82,  ty: 0,   fov: 50 },
      { subj: "guardian", blend: .55, dolly: 1.30, ty: .20, fov: 62 },
      { subj: "guardian", blend: .55, dolly: 1.15, ty: .25, fov: 60 },
      { subj: "map",      blend: .70, dolly: .92,  ty: .10, fov: 56 }
    ];
    function shortSubject(f, kind) {
      var kp = resolvedKael(f), fp = resolvedFox(f);
      if (kind === "kael") return { x: kp.x, y: (kp.y || 0) + 1.15, z: kp.z };
      if (kind === "foxpanel")
        return { x: (fp.x + DX + 2.9) / 2, y: .62, z: (fp.z - 6.6) / 2 };
      if (kind === "key") {
        var pv = new THREE.Vector3(); ep2.key.getWorldPosition(pv);
        return { x: pv.x, y: pv.y, z: pv.z };
      }
      if (kind === "guardian")
        return { x: (kp.x + DX) / 2, y: 1.55, z: (kp.z - 10.2) / 2 };
      if (kind === "map") {
        var mv = new THREE.Vector3(); ep2.map.getWorldPosition(mv);
        return { x: (kp.x + mv.x) / 2, y: 1.05, z: (kp.z + mv.z) / 2 };
      }
      return { x: (kp.x + fp.x) / 2, y: 1.05, z: (kp.z + fp.z) / 2 };
    }
    function shortReframe(f, cam) {
      var seg = shortBeatSeg(beatOf(clamp(Math.round(f), 1, 4320)) + 1);
      if (seg < 0) seg = shortSegOf(_shortFrame);
      var cfg = SHORT_CAM[seg];
      if (cfg.cam) {
        /* authored portrait override (doorSet-local x): S8 sits
           behind Kael's shoulder looking toward the door so the
           violet seam is in frame; slow push-in across the segment */
        var prog = ((f - 1) % 120) / 120, push = 1 - prog * .07;
        var oc = cfg.cam;
        return collideCamera(f, {
          px: DX + oc[3] + (oc[0] - oc[3]) * push, py: oc[1],
          pz: oc[5] + (oc[2] - oc[5]) * push,
          tx: DX + oc[3], ty: oc[4], tz: oc[5] });
      }
      var sub = shortSubject(f, cfg.subj);
      var tx = lerp(cam.tx, sub.x, cfg.blend);
      var tz = lerp(cam.tz, sub.z, cfg.blend);
      var ty = lerp(cam.ty, sub.y, cfg.blend) + cfg.ty;
      var ox = (cam.px - cam.tx) * cfg.dolly;
      var oz = (cam.pz - cam.tz) * cfg.dolly;
      if (cfg.rot) {
        var ra = cfg.rot * Math.PI / 180, rc = Math.cos(ra), rs = Math.sin(ra);
        var rx = ox * rc - oz * rs; oz = ox * rs + oz * rc; ox = rx;
      }
      var out = { px: tx + ox,
                  py: clamp(ty + (cam.py - cam.ty) * cfg.dolly, .55, 2.9),
                  pz: tz + oz, tx: tx, ty: ty, tz: tz };
      return collideCamera(f, out);
    }

    /* POLISH: distance-driven gait. Phase comes from root arc-length,
       amplitude from root speed — feet plant instead of skating, and
       authored walk with a still root (or a moving root with walk=0)
       both resolve to what the body is actually doing. */
    function distTable(track) {
      var cum = [0], prev = track(1);
      for (var f = 2; f <= 4321; f++) {
        var q = track(clamp(f,1,4320));
        cum.push(cum[cum.length-1] + Math.hypot(q.x-prev.x, q.z-prev.z));
        prev = q;
      }
      return cum;
    }
    var kaelDist = distTable(kaelTrack), foxDist = distTable(foxTrack), lucienDist = distTable(lucienTrack), miraDist = distTable(miraTrack), aurelDist = distTable(aurelTrack);
    function gaitAt(cum, f, strideAmp) {
      var fi = clamp(Math.round(f), 1, 4320);
      var d = cum[fi-1] + (cum[fi] - cum[fi-1]) * (f - fi);
      var speed = (cum[clamp(fi+6,1,4320)-1] - cum[clamp(fi-6,1,4320)-1]) / 12 * 24;
      return { phase: d * Math.PI / (2 * strideAmp),
               amp: clamp(speed / .5, 0, 1), speed: speed };
    }
    /* POLISH: continuous camera — gaussian blend across beat cuts so
       the camera glides between framings instead of teleporting, and
       the target tracks the subjects instead of freezing for 120f. */
    var _camRaw = camTrack;
    camTrack = function (f) {
      var o = _camRaw(f);
      var beat = beatOf(clamp(Math.round(f),1,4320)) + 1;
      var prog = beatProg(f);
      var kp = resolvedKael(f), fp = foxTrack(f);
      var mx = (kp.x + fp.x) / 2, mz = (kp.z + fp.z) / 2;
      /* authored close/macro shots get little formula drift */
      var W8 = { 1: [0, .18], 2: [.04, .3], 3: [0, .25], 4: [0, .25],
                 5: [.03, .3], 6: [0, .25], 7: [.03, .3], 8: [0, .25],
                 9: [0, .25], 10: [.05, .35], 11: [0, .2], 12: [.02, .25],
                 13: [0, .22], 14: [0, .15], 15: [.04, .4], 16: [.05, .4],
                 17: [.03, .3], 18: [0, .22], 19: [.04, .35], 20: [.02, .3],
                 21: [.02, .3], 22: [.08, .5], 23: [.08, .5], 24: [.08, .5],
                 25: [.04, .35], 26: [.03, .3], 27: [.06, .45], 28: [.05, .4],
                 29: [0, .12], 30: [0, .22], 31: [.02, .25], 32: [.07, .45],
                 33: [0, .15], 34: [0, 0] }[beat]; /* 1-indexed beat */
      var blend = W8 ? W8[0] : .14, orbitK = W8 ? W8[1] : .8;
      o.tx = lerp(o.tx, mx, blend); o.tz = lerp(o.tz, mz, blend);
      o.ty = lerp(o.ty, (kp.y || 0) + 1.22, blend ? .25 : 0);
      /* motivated move: slow orbit (direction alternates by beat) +
         gentle push-in, instead of the same locked drift every beat */
      var dir = (beat % 2 ? -1 : 1), ang = dir * (prog - .5) * .09 * orbitK;
      var dx = o.px - o.tx, dz = o.pz - o.tz;
      var ca = Math.cos(ang), sa = Math.sin(ang);
      var push = 1 - prog * .07 * orbitK;
      o.px = o.tx + (dx * ca - dz * sa) * push;
      o.pz = o.tz + (dx * sa + dz * ca) * push;
      o.py += Math.sin(prog * Math.PI) * .12 * (W8 ? .35 : 1);
      return o;
    };
    scene.add(fill.target); scene.add(faceKey.target);
    /* ---------- environment per set: light, fog, rain ---------- */
    rainLayers.forEach(function (l) { l.baseOp = l.mesh.material.opacity; });
    chamberShadow.userData.cloth.transparent = true;
    var envX = 0, envRain = 1;
    function stageAt(f) { return "D"; } /* Ep2: one chamber, whole film */
    function applyEnv(f) {
      var s = stageAt(f);
      envX = s === "B" ? 0 : STG[s];
      memorySet.visible = s === "M";
      underSet.visible = s === "U";
      passageSet.visible = s === "P";
      doorSet.visible = s === "D";
      sky.position.x = envX;
      sky.visible = false;
      moon.position.x = envX + 5.2;
      moonGlow.position.copy(moon.position); moonGlow2.position.copy(moon.position);
      var showSky = false; /* Ep3 exterior legs set this below */
      moon.visible = moonGlow.visible = moonGlow2.visible = showSky && f < 3305;
      clouds.forEach(function (c) { c.visible = showSky; });
      var cfg = {
        B: { bg: 0x0a1226, fog: 0x141f3a, den: .0115, hemi: 1.0, moon: 0xc4d6f8, mi: 2.6,
             fill: 1.25, face: 1.3, cf: 0x8fb0e4, cfi: 5.0, rain: 1, rz: 1, exp: 1.42 },
        M: { bg: 0xe9c294, fog: 0xe6bf92, den: .0075, hemi: 1.35, moon: 0xffdcae, mi: 3.4,
             fill: .9, face: 1.1, cf: 0xffd2a0, cfi: 4.5, rain: 0, rz: 1, exp: 1.18 },
        U: { bg: 0x070d1a, fog: 0x0e1830, den: .015, hemi: .82, moon: 0xb9cdf2, mi: 2.1,
             fill: 1.15, face: 1.35, cf: 0x8fb0e4, cfi: 6.5, rain: .38, rz: .45, exp: 1.5 },
        P: { bg: 0x090f20, fog: 0x121c36, den: .013, hemi: .9, moon: 0xc4d6f8, mi: 2.3,
             fill: 1.2, face: 1.3, cf: 0x8fb0e4, cfi: 6.0, rain: .75, rz: .5, exp: 1.46 },
        D: { bg: 0x080d1a, fog: 0x101a32, den: .014, hemi: .85, moon: 0xc4d6f8, mi: 2.2,
             fill: 1.15, face: 1.3, cf: 0x8fb0e4, cfi: 6.0, rain: .7, rz: .32, exp: 1.48 }
      }[s];
      if (s === "D") { /* inside: mostly shadow, faces still read */
        cfg = Object.assign({}, cfg, { bg: 0x04060e, fog: 0x070c18, den: .012, hemi: .82,
          mi: .8, fill: .7, face: 1.15, cfi: 5.5, rain: 0, exp: 1.55 });
      }
      /* Ep5: chamber dark -> forest dawn -> bridge morning.
         Rain has stopped; storm clouds are gone. */
      var dawnK = K(f, [[1, 0], [2669, 0], [2922, .55], [3432, .82], [4320, 1]]);
      cfg = Object.assign({}, cfg, { rain: 0,
        den: lerp(.011, .0055, dawnK), hemi: lerp(.92, 1.3, dawnK),
        mi: lerp(.7, 2.6, dawnK), fill: lerp(.75, 1.05, dawnK),
        face: lerp(1.25, 1.05, dawnK), cfi: lerp(5.8, 4.6, dawnK),
        exp: lerp(1.52, 1.24, dawnK) });
      cfg.bg = new THREE.Color(0x05080f).lerp(new THREE.Color(0x9db8d8), dawnK).getHex();
      cfg.fog = new THREE.Color(0x0a1220).lerp(new THREE.Color(0xc4d2e2), dawnK).getHex();
      cfg.moon = new THREE.Color(0xc4d6f8).lerp(new THREE.Color(0xffe0b0), dawnK).getHex();
      showSky = dawnK > .25;
      sky.material.color.setHex(0x2a3a5c).lerp(new THREE.Color(0xffd9ae), dawnK);
      clouds.forEach(function (c) { c.visible = false; });
      if (ENV_MAPS.night) scene.environment =
        s === "M" ? ENV_MAPS.warm : ENV_MAPS.chamber;
      scene.background.setHex(cfg.bg);
      scene.fog.color.setHex(cfg.fog); scene.fog.density = cfg.den;
      hemi.intensity = cfg.hemi;
      moonLight.color.setHex(cfg.moon); moonLight.intensity = cfg.mi;
      moonLight.position.set(envX + (s === "M" ? 7 : 3.5), 9, s === "M" ? 3.5 : -5.5);
      moonLight.target.position.set(envX, 0, 0);
      fill.intensity = cfg.fill; fill.position.set(envX - 4, 3.5, 7); fill.target.position.set(envX, 1, 0);
      faceKey.intensity = cfg.face;
      charFill.color.setHex(cfg.cf); charFill.intensity = cfg.cfi;
      renderer.toneMappingExposure = cfg.exp;
      envRain = cfg.rain;
      rainLayers.forEach(function (l) {
        l.mesh.visible = cfg.rain > 0;
        l.mesh.position.x = envX; l.mesh.scale.z = cfg.rz;
        l.mesh.material.opacity = l.baseOp * cfg.rain;
      });
      splashMesh.visible = cfg.rain > 0;
      splashMesh.position.x = envX;
      return s;
    }

    function updateEpisode(f) {
      var s = applyEnv(f);
      var watcherBeat = false;
      var showKael = f < 4067; /* beats 33-34: empty bridge, then title */
      var showElara = f >= 3559 && f <= 3685; /* beat 29 memory only */
      var showLucien = true; /* present from the Ep4 final frame */
      var showMira = true;
      var showAurel = true; /* silhouette beats 1-3, revealed beat 4 */
      var showFox = f < 4067;
      kael.root.visible = kael.pool.visible = showKael;
      elara.root.visible = elara.pool.visible = showElara;
      lucien.root.visible = lucien.pool.visible = showLucien;
      mira.root.visible = mira.pool.visible = showMira;
      aurel.root.visible = aurel.pool.visible = showAurel;
      fox.root.visible = showFox;
      if (showKael) poseKaelG(f, resolvedKael(f));
      if (showElara) {
        poseElaraG(f, elaraTrack(f));
        setElaraOpacity(.62 * ss((f - 3559) / 42) * (1 - ss((f - 3643) / 42)));
      } else if (_elaraMats) setElaraOpacity(1); /* deterministic seek */
      if (showLucien) poseLucienG(f, resolvedLucien(f));
      if (showMira) poseMiraG(f, resolvedMira(f));
      if (showAurel) poseAurelG(f, resolvedAurel(f));
      if (showFox) poseFox(f, resolvedFox(f));

      /* the watcher, still behind his pillar */
      watcher.visible = watcherBeat;
      if (watcherBeat) {
        /* distant silhouette between the trees, face hidden; it
           withdraws behind the trunk as the beat ends */
        var withdraw = ss((f - 2190) / 80);
        watcher.position.set(DX + lerp(5.1, 6.5, withdraw), 0, lerp(23.6, 25.1, withdraw));
        watcher.rotation.y = -2.25 + Math.sin(f * .05) * .015 + withdraw * .5;
        watcher.userData.eyes.forEach(function (e) {
          e.material.opacity = (1 - withdraw) * (.35 + Math.max(0, Math.sin(f * .11)) * .4);
        });
      }
      /* the ribbon: offered, taken, worn */
      ribbon.visible = false;
      if (ribbon.visible) {
        ribbon.position.set(
          K(f, [[1041, MX - .02], [1072, MX + .1], [1095, MX + .47], [1130, MX + .47]]),
          K(f, [[1041, 1.24], [1072, 1.3], [1095, 1.74], [1130, 1.72]]),
          K(f, [[1041, .3], [1072, .26], [1095, .1], [1130, .1]]));
        ribbon.rotation.set(Math.sin(f * .3) * .12, Math.sin(f * .22) * .3, Math.sin(f * .26) * .1);
      }
      /* the trapping branch, lifted and set aside for good */
      if (s === "U") {
        trapBranch.rotation.z = K(f, [[1371, 0], [1725, 0], [1775, .58], [1810, .16], [2760, .16]]);
        trapBranch.rotation.y = K(f, [[1371, 0], [1775, 0], [1820, .85], [2760, .85]]);
        inscriptionGlow.material.opacity =
          K(f, [[1371, 0], [2560, 0], [2610, .4], [2700, .22], [2760, .12]]);
        var dr = underSet.getObjectByName("drips"); if (dr) driftDust(dr, f, true);
      }
      if (s === "P") { var dp = passageSet.getObjectByName("drips"); if (dp) driftDust(dp, f, true); }
      if (s === "D") {
        /* Ep2: door open at threshold, seals beat 11, violet seam beat 25,
           spell strike beat 34. Light is the chamber's, never Kael's. */
        var carve = K(f, [[1, .35], [600, .5], [1200, .4], [1320, .65], [2880, .3], [3960, .45], [4040, 1], [4320, .6]]);
        doorCarving.userData.mat.opacity = carve * (.85 + Math.sin(f * .5) * .15);
        doorCarving.userData.glow.material.opacity = carve * .5;
        stoneDoor.rotation.y = doorAngleAt(f);
        var open = clamp(stoneDoor.rotation.y, 0, 1);
        doorLight.intensity = carve * 8 + open * 4;
        spill.material.opacity = K(f, [[1, .3], [1200, .3], [1320, .06], [3960, .08], [4040, .6], [4320, .3]]);
        doorDust.material.opacity = K(f, [[1, .25], [1260, .3], [1320, .8], [1440, .25], [3960, .3], [4020, .9], [4200, .3], [4320, .2]]);
        driftDust(doorDust, f, true);
        /* crystal: weak pulse b5, flicker b26, witness light b29-32, dim after */
        var pulse = K(f, [[1, .22], [360, .25], [430, 1], [520, .3], [720, .12], [4320, .05]]);
        crystal.rotation.y = f * .004;
        crystal.position.y = crystalYAt(f) + Math.sin(f * .07) * .07;
        crystalLight.position.y = crystalYAt(f) + .05;
        crystal.userData.mat.emissiveIntensity = .05 + pulse * 1.6;
        crystalCore.material.opacity = pulse * .85;
        crystalGlow.material.opacity = pulse * .34;
        crystalLight.intensity = 2.5 + pulse * 26;
        doorSet.userData.inlay.material.opacity = .14 + pulse * .7;
        chamberDust.material.opacity = .13 + pulse * .5;
        driftDust(chamberDust, f, false);
        chamberShadow.visible = false;
        updateEp5(f, pulse);
      } else chamberShadow.visible = false;

      var cam = resolvedCam(f);
      if (SHORT) cam = shortReframe(f, cam);
      window.__bwmLastCam = cam;
      applyLens(f);
      camera.position.set(cam.px, cam.py, cam.pz);
      camera.lookAt(cam.tx, cam.ty, cam.tz);
      faceKey.position.set(cam.px + 1.2, 2.8, cam.pz + 2);
      faceKey.target.position.set(cam.tx, cam.ty, cam.tz);
      moonLight.position.set(cam.tx + 4.5, 9.5, cam.tz - 5);
      moonLight.target.position.set(cam.tx, 0, cam.tz);
      fill.position.set(cam.tx - 4, 3.5, cam.tz + 7);
      fill.target.position.set(cam.tx, 1, cam.tz);
      sky.position.set(cam.tx, 0, cam.tz);
      moon.position.set(cam.tx + 11, 15.5, cam.tz + 78);
      moonGlow.position.copy(moon.position); moonGlow2.position.copy(moon.position);
      charFill.position.set(lerp(cam.tx, cam.px, .55), 1.9, lerp(cam.tz, cam.pz, .55));
    }

    /* one continuous 3D camera: wide, dolly, pan right with her turn,
       down to the hand he is left holding out, rack back up, follow her.
       It sits modestly closer through the dialogue beats so the faces
       carry the acting; the F120 hand and the F240 hands-not-touching
       compositions stay locked. */
    function cameraAt3D(f) {
      return {
        px: KC(f, [[1, .08], [24, .02], [48, -.38], [64, -.2], [80, .18], [96, .32],
                   [108, .02], [120, -.3], [132, -.3], [156, -.02], [190, .14], [220, .44], [240, .58]]),
        py: KC(f, [[1, 2.08], [24, 2.04], [48, 1.96], [80, 1.92], [96, 1.9], [108, 1.84],
                   [120, 1.66], [132, 1.66], [156, 1.9], [190, 1.92], [240, 1.97]]),
        pz: KC(f, [[1, 4.98], [8, 4.97], [24, 4.72], [48, 4.08], [64, 3.92], [80, 3.88],
                   [96, 3.92], [108, 3.86], [120, 3.66], [132, 3.66], [156, 3.92],
                   [190, 3.98], [220, 4.08], [240, 4.24]]),
        tx: KC(f, [[1, .08], [24, .02], [48, -.3], [64, -.08], [80, .28], [96, .38],
                   [108, -.08], [120, -.48], [132, -.48], [156, .18], [190, .3], [220, .58], [240, .7]]),
        ty: KC(f, [[1, 1.26], [48, 1.24], [80, 1.22], [96, 1.2], [108, 1.12], [120, .98],
                   [132, .98], [156, 1.22], [190, 1.22], [240, 1.18]]),
        tz: KC(f, [[1, 0], [200, 0], [240, -.1]])
      };
    }
    /* Wave 5 cinematography: lens (focal length) track + focus model.
       FOV in degrees: wide establishing ~46, dialogue ~38-40,
       close-up ~31 (long lens compression), chamber ~50 (scale).
       Changes are slow dollies of focal length, never snap zooms. */
    function lensAt(f) {
      var base = KC(f, [[1,40],[1526,42],[2161,43],[2796,45],[3559,41],[4320,42]]);
      var beat = beatOf(clamp(Math.round(f),1,4320)) + 1;
      var over = { 1: 38.8, 3: 39.8, 4: 39.8, 8: 39.8, 9: 39.8, 11: 44.5,
                   14: 40.2, 15: 45.2, 18: 40.8, 29: 40, 30: 39.8 }[beat];
      if (over == null) return base;
      var pr = beatProg(f);
      var env = pr < .5 ? ss(pr * 2) : ss((1 - pr) * 2);
      return lerp(base, over, env);
    }
    var _lastFov = 40;
    function applyLens(f) {
      var fov = lensAt(f);
      if (SHORT) {
        var seg = shortBeatSeg(beatOf(clamp(Math.round(f), 1, 4320)) + 1);
        if (seg >= 0) fov = SHORT_CAM[seg].fov;
      }
      camera.fov = fov; camera.updateProjectionMatrix(); _lastFov = fov;
      return fov;
    }
    /* shot vocabulary actually used (docs/SHOT-LIST.md): 65 shots */
    var SHOT_COUNT = 47;
    var dummy3 = new THREE.Object3D(), tmpCol = new THREE.Color();
    function updateScene(f) {
      var t = (f - 1) / FPS;
      updateEpisode(f);
      magicFar.pts.visible = false;
      /* lantern flames bending in the wind */
      lanterns.forEach(function (L) {
        var flick = 1 + Math.sin(f * 1.7 + L.phase) * .07 + Math.sin(f * 4.3 + L.phase * 2) * .05
                  + Math.sin(f * .43 + L.phase) * .05;
        L.flame.scale.set(2 - flick, flick, 2 - flick);
        L.flame.rotation.z = -.1 - Math.sin(f * .31 + L.phase) * .09;
        L.flame.rotation.y = f * .05 + L.phase;
        if (L.light) L.light.intensity = 18 * flick;
        L.core.material.opacity = .88 * flick;
        L.halo.material.opacity = .4 * flick;
      });
      clouds.forEach(function (c) { c.position.x = envX + c.userData.x0 + (t % 60) * c.userData.v * 2.4; });
      /* distant magic lights drifting */
      var mp = magicFar.pts.geometry.attributes.position;
      magicFar.base.forEach(function (p, i) {
        mp.setXYZ(i, p.x + Math.sin(t * p.s + p.p) * .7, p.y + Math.sin(t * p.s * 1.4 + p.p * 2) * .35, p.z);
      });
      mp.needsUpdate = true;
      magicFar.pts.material.opacity = .55 + Math.sin(f * .18) * .2;
      /* rain, three depths, wind-slanted */
      var slant = .165 + Math.sin(f * .1) * .028;
      if (envRain > 0) rainLayers.forEach(function (layer) {
        layer.drops.forEach(function (d, i) {
          var y = 7 - ((d.y + t * d.sp) % 7);
          dummy3.position.set(d.x + (7 - y) * slant * .9, y - .2, d.z);
          dummy3.rotation.set(0, 0, slant);
          dummy3.scale.set(d.th, d.len, 1);
          dummy3.updateMatrix();
          layer.mesh.setMatrixAt(i, dummy3.matrix);
        });
        layer.mesh.instanceMatrix.needsUpdate = true;
      });
      /* splash rings and puddle ripples */
      if (envRain > 0) splashData.forEach(function (d, i) {
        var cyc = (t * d.rate + d.p) % 1;
        var s = (.012 + cyc * .058) * d.s;
        dummy3.position.set(d.x, .02, d.z);
        dummy3.rotation.set(0, 0, 0);
        dummy3.scale.set(s, 1, s);
        dummy3.updateMatrix();
        splashMesh.setMatrixAt(i, dummy3.matrix);
        splashMesh.setColorAt(i, tmpCol.setScalar((1 - cyc) * .75));
      });
      splashMesh.instanceMatrix.needsUpdate = true;
      if (splashMesh.instanceColor) splashMesh.instanceColor.needsUpdate = true;
      /* footstep bursts */
      var bp = burstPts.pts.geometry.attributes.position;
      BURSTS.forEach(function (b, bi) {
        var age = (f - b.at) / FPS;
        for (var i = 0; i < burstPts.per; i++) {
          var sd = burstPts.seeds[bi * burstPts.per + i], idx = bi * burstPts.per + i;
          if (age < 0 || age > .6) { bp.setXYZ(idx, 0, -10, 0); continue; }
          var vx = Math.cos(sd.a) * sd.v * .55 * b.big, vz = Math.sin(sd.a) * sd.v * .4 * b.big;
          var y = sd.up * .55 * b.big * age - 3.4 * age * age;
          bp.setXYZ(idx, b.x + vx * age, Math.max(y, .012), b.z + vz * age);
        }
        var ring = burstRings[bi];
        if (age >= 0 && age <= .7) {
          var rs = (.05 + age * .62) * b.big;
          ring.scale.set(rs, 1, rs * .8);
          ring.material.opacity = (1 - age / .7) * .85;
        } else ring.material.opacity = 0;
      });
      bp.needsUpdate = true;
    }

    /* ---------- grade: cold wash, focus vignette, grain ---------- */
    var grainC = document.createElement("canvas");
    grainC.width = 480; grainC.height = 270;
    (function () {
      var x = grainC.getContext("2d"), img = x.createImageData(480, 270), r = rng(99);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = 108 + r() * 92;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      x.putImageData(img, 0, 0);
    })();
    function drawGrade(f) {
      var x = octx;
      x.clearRect(0, 0, W, H);
      var s = stageAt(f);
      if (s === "M") {
        x.fillStyle = "rgba(255,186,104,.09)"; x.fillRect(0, 0, W, H);
        if (f > 1080) { /* colour draining out of the memory */
          x.fillStyle = "rgba(84,102,140," + (ss((f - 1080) / 50) * .42) + ")";
          x.fillRect(0, 0, W, H);
        }
      } else {
        var dawnG = K(f, [[1, 0], [2669, 0], [2922, .55], [3432, .82], [4320, 1]]);
        x.fillStyle = "rgba(18,32,72," + (.05 * (1 - dawnG)) + ")"; x.fillRect(0, 0, W, H);
        if (dawnG > .01) {
          x.fillStyle = "rgba(255,196,120," + (.07 * dawnG) + ")"; x.fillRect(0, 0, W, H);
        }
        if (f >= 3559 && f <= 3685) { /* memory: warm, faded, desaturated */
          var memK = ss((f - 3559) / 42) * (1 - ss((f - 3643) / 42));
          x.fillStyle = "rgba(150,140,128," + (.30 * memK) + ")"; x.fillRect(0, 0, W, H);
          x.fillStyle = "rgba(255,214,160," + (.10 * memK) + ")"; x.fillRect(0, 0, W, H);
        }
      }
      /* distant thunder over the empty bridge, seen and not heard */
      /* Ep2 opens fading up from Ep1's black, closes cutting to black */
      var fadeIn = 0; /* Ep4 opens on Ep3 final dawn frame, no fade */
      if (fadeIn > .01) { x.fillStyle = "rgba(0,0,0," + fadeIn + ")"; x.fillRect(0, 0, W, H); }
      var focus = K(f, [[1, .55], [127, .55], [255, 0], [4067, 0], [4194, .4], [4320, .4]]);
      var deep = .68;
      var cx = SHORT ? lerp(W / 2, W * .45, focus) : lerp(960, 860, focus);
      var cy = SHORT ? lerp(H / 2, H * .56, focus) : lerp(540, 610, focus);
      var vg = SHORT
        ? x.createRadialGradient(cx, cy, Math.min(W, H) * .43 - focus * 70,
                                 W / 2, H * .52, Math.max(W, H) * .63 - deep * 90)
        : x.createRadialGradient(cx, cy, 460 - focus * 70, 960, 560, 1210 - deep * 90);
      vg.addColorStop(0, "rgba(3,5,12,0)");
      vg.addColorStop(.72, "rgba(3,5,12," + (.1 + deep * .14 + focus * .08) + ")");
      vg.addColorStop(1, "rgba(2,4,10," + (.34 + deep * .3) + ")");
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      var topH = SHORT ? 240 : 190;
      var top = x.createLinearGradient(0, 0, 0, topH);
      top.addColorStop(0, s === "M" ? "rgba(80,50,20,.18)" : "rgba(3,5,12,.48)");
      top.addColorStop(1, "rgba(3,5,12,0)");
      x.fillStyle = top; x.fillRect(0, 0, W, topH);
      x.save();
      x.globalAlpha = .05;
      x.globalCompositeOperation = "overlay";
      var gx = -((f * 137) % 480), gy = -((f * 89) % 270);
      for (var tx = gx; tx < W; tx += 480)
        for (var ty = gy; ty < H; ty += 270) x.drawImage(grainC, tx, ty);
      x.restore();
      if (SHORT) {
        /* cliffhanger: fade to black 58.0-58.6 s, end card held to
           60.0 s; the final subtitle is drawn after the grade, so
           "Find her before he does." stays readable over the card */
        var st = (_shortFrame - 1) / SHORT_FPS;
        var black = ss((st - 58) / .6);
        if (black > 0) { x.fillStyle = "rgba(0,0,0," + black + ")"; x.fillRect(0, 0, W, H); }
        var card = ss((st - 58.4) / .5);
        if (card > 0) {
          x.save(); x.globalAlpha = card; x.textAlign = "center";
          x.fillStyle = "#8fb0d8";
          x.font = "500 34px Georgia, serif";
          x.fillText("T H E   B O Y   W I T H O U T   M A G I C", W / 2, H * .40);
          x.fillStyle = "rgba(143,176,216,.55)";
          x.fillRect(W / 2 - 90, H * .40 + 34, 180, 2);
          x.fillStyle = "#eef3fc";
          x.font = "400 66px Georgia, serif";
          x.fillText("Episode 2 \u2014 full film", W / 2, H * .40 + 118);
          x.restore();
        }
        window.__bwmQaGrade = { fadeIn: fadeIn, fadeOut: black, endCard: card };
      } else {
        /* finale title card (beat 34), then fade fully to black */
        var cardK = ss((f - 4194) / 36) * (1 - ss((f - 4284) / 36));
        if (f >= 4194) {
          x.fillStyle = "rgba(2,4,10," + (.88 * ss((f - 4194) / 36)) + ")";
          x.fillRect(0, 0, W, H);
        }
        if (cardK > .01) {
          x.save(); x.globalAlpha = cardK; x.textAlign = "center";
          x.fillStyle = "#dbe4f2";
          x.font = "400 64px Georgia, serif";
          x.fillText("THE BOY WITHOUT MAGIC", W / 2, H * .46);
          x.fillStyle = "rgba(201,216,238,.55)";
          x.fillRect(W / 2 - 110, H * .46 + 36, 220, 2);
          x.fillStyle = "#eef3fc";
          x.font = "italic 400 36px Georgia, serif";
          x.fillText("A story about the power to choose.", W / 2, H * .46 + 104);
          x.restore();
        }
        if (f >= 4284) { x.fillStyle = "rgba(0,0,0," + ss((f - 4284) / 36) + ")"; x.fillRect(0, 0, W, H); }
        if (f >= 4320) { x.fillStyle = "#000"; x.fillRect(0, 0, W, H); }
        window.__bwmQaGrade = { fadeIn: fadeIn, endCard: cardK,
          fadeOut: f >= 4320 ? 1 : ss((f - 4284) / 36) };
      }
    }
    function sizeRenderer() {
      var w = stageEl.clientWidth || 1280;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var pw = SOFT ? (SHORT ? 720 : 960)
                    : Math.round(clamp(w * dpr, 640, 1600));
      renderer.setSize(pw, Math.round(pw * (SHORT ? 16 / 9 : 9 / 16)), false);
      camera.aspect = SHORT ? 9 / 16 : 16 / 9; camera.updateProjectionMatrix();
    }
    sizeRenderer();
    window.addEventListener("resize", function () { if (rendering) return; sizeRenderer(); if (window.__bwmShow) window.__bwmShow(); });
    renderFrame = function (f) {
      if (SHORT) { _shortFrame = clamp(f, 1, SHORT_FRAMES);
                   f = shortSourceFrame(_shortFrame); }
      updateScene(f);
      renderer.render(scene, camera);
      drawGrade(f);
    };
    exportPNG = function (f, subs, done) {
      renderer.setSize(W, H, false);
      renderFrame(f);
      var out = document.createElement("canvas");
      /* software WebGL: composite+encode at the internal render size
         (1280x720 film / 720x1280 short) and let the editor/CI
         upscale — encoding full res in software drops frames */
      out.width = SOFT ? (SHORT ? 720 : 1280) : W;
      out.height = SOFT ? (SHORT ? 1280 : 720) : H;
      var x = out.getContext("2d");
      x.save(); x.scale(out.width / W, out.height / H);
      x.drawImage(canvas, 0, 0, W, H);
      x.drawImage(overlay, 0, 0, W, H);
      if (subs !== false) drawSubtitle(x, f);
      x.restore();
      sizeRenderer();
      renderFrame(f);
      out.toBlob(done, "image/png");
    };
    /* the same 1920 x 1080 composite, frame after frame, for the video
       render: film, grade and the burned-in subtitle on one canvas */
    filmComposite = {
      begin: function () {
        if (SOFT) renderer.setSize(SHORT ? 720 : 1280, SHORT ? 1280 : 720, false);
        else renderer.setSize(W, H, false);
      },
      frame: function (f, out) {
        renderFrame(f);
        var x = out.getContext("2d");
        x.save();
        x.scale(out.width / W, out.height / H);
        x.drawImage(canvas, 0, 0, W, H);
        x.drawImage(overlay, 0, 0, W, H);
        drawSubtitle(x, f);
        x.restore();
      },
      end: function () { sizeRenderer(); }
    };
    var _qaV = new THREE.Vector3(), _qaQ = new THREE.Quaternion();
    function _qaPos(obj) {
      obj.getWorldPosition(_qaV);
      return [+_qaV.x.toFixed(4), +_qaV.y.toFixed(4), +_qaV.z.toFixed(4)];
    }
    function _qaSole(leg) {
      /* ankle world pos + rotated sole offset (foot ball centre
         (0,-.046,.04), radius .052*.56=.029 -> sole ~(0,-.075,.04)) */
      var p = _qaPos(leg.ankle);
      leg.ankle.getWorldQuaternion(_qaQ);
      var o = new THREE.Vector3(0, -.075, .04).applyQuaternion(_qaQ);
      return [+(p[0] + o.x).toFixed(4), +(p[1] + o.y).toFixed(4),
              +(p[2] + o.z).toFixed(4)];
    }
    function _qaHuman(rig) {
      var d = 180 / Math.PI;
      return {
        visible: rig.root.visible,
        root: _qaPos(rig.root), torso: _qaPos(rig.torso),
        head: _qaPos(rig.head.group),
        shoulderL: _qaPos(rig.armL.sh), shoulderR: _qaPos(rig.armR.sh),
        elbowL: _qaPos(rig.armL.el), elbowR: _qaPos(rig.armR.el),
        wristL: _qaPos(rig.armL.wr), wristR: _qaPos(rig.armR.wr),
        hipL: _qaPos(rig.legL.hip), hipR: _qaPos(rig.legR.hip),
        kneeL: _qaPos(rig.legL.knee), kneeR: _qaPos(rig.legR.knee),
        ankleL: _qaPos(rig.legL.ankle), ankleR: _qaPos(rig.legR.ankle),
        soleL: _qaSole(rig.legL), soleR: _qaSole(rig.legR),
        angles: {
          rootYaw: rig.root.rotation.y * d,
          torsoX: rig.torso.rotation.x * d, torsoY: rig.torso.rotation.y * d,
          headX: rig.head.group.rotation.x * d,
          headY: rig.head.group.rotation.y * d,
          shoulderLX: rig.armL.sh.rotation.x * d,
          shoulderRX: rig.armR.sh.rotation.x * d,
          elbowLX: rig.armL.el.rotation.x * d,
          elbowRX: rig.armR.el.rotation.x * d,
          hipLX: rig.legL.hip.rotation.x * d,
          hipRX: rig.legR.hip.rotation.x * d,
          kneeLX: rig.legL.knee.rotation.x * d,
          kneeRX: rig.legR.knee.rotation.x * d
        }
      };
    }
    /* Seek to authored frame f (integer 1..4320), render it exactly as
       the player does, and return plain-data rig/camera/prop state. */
    window.__bwmQaSample = function (f) {
      frame = f; updateScene(f); /* pose only: no GL render per sample */
      scene.updateMatrixWorld(true);
      var cam = resolvedCam(frame), kp = kaelTrack(frame), fp = foxTrack(frame);
      var rk = resolvedKael(frame), rf = resolvedFox(frame);
      var rl = lucien.root.visible ? resolvedLucien(frame) : null;
      var rm = mira.root.visible ? resolvedMira(frame) : null;
      var ra = aurel.root.visible ? resolvedAurel(frame) : null;
      return {
        frame: frame, beat: beatOf(frame),
        camera: { pos: _qaPos(camera), target: [cam.tx, cam.ty, cam.tz],
                  fov: camera.fov },
        actors: {
          kael: _qaHuman(kael), lucien: _qaHuman(lucien), mira: _qaHuman(mira), aurel: _qaHuman(aurel),
          elara: { visible: elara.root.visible, root: _qaPos(elara.root) },
          fox: { visible: fox.root.visible, root: _qaPos(fox.root),
                 body: _qaPos(fox.body), head: _qaPos(fox.head),
                 pawFL: _qaPos(fox.legFL.knee), pawFR: _qaPos(fox.legFR.knee),
                 pawBL: _qaPos(fox.legBL.knee), pawBR: _qaPos(fox.legBR.knee) }
        },
        pose: {
          lucien: { walk: window.__bwmEffWalkL || 0, kneel: 0, knees: 0 },
          kael: { walk: window.__bwmEffWalk || 0, kneel: kp.kneel || 0,
                  knees: kp.knees || 0, yaw: kp.yaw },
          mira: { walk: window.__bwmEffWalkM || 0,
                  kneel: (miraTrack(frame).kneel || 0), knees: 0 },
          aurel: { walk: window.__bwmEffWalkA || 0,
                  kneel: (aurelTrack(frame).kneel || 0), knees: 0 },
          fox: { walk: fp.walk || 0, lie: fp.lie || 0, sit: fp.sit || 0, glow: fp.glow || 0 }
        },
        props: {
          door: { visible: true, pos: _qaPos(stoneDoor),
                  rotY: stoneDoor.rotation.y },
          panel: { visible: true, pos: _qaPos(ep2.panel),
                   glow: ep2.panelGlow.material.opacity },
          platforms: ep2.platforms.map(function (p, i) {
            return { i: i, pos: _qaPos(p), topY: p.position.y + .17,
                     rotX: p.rotation.x, rotZ: p.rotation.z };
          }),
          ledge: { visible: true, pos: _qaPos(ep2.ledge),
                   topY: ep2.ledge.position.y + .15,
                   rotZ: ep2.ledge.rotation.z },
          caseLid: { visible: true, pos: _qaPos(ep2.caseLid),
                     rotZ: ep2.caseLid.rotation.z },
          pendant: { visible: ep2.pendant.visible, pos: _qaPos(ep2.pendant),
                     scale: ep2.pendant.scale.x },
          case: { visible: ep2.caseGroup.visible, pos: _qaPos(ep2.caseGroup),
                  glow: ep2.caseGlow.material.opacity, light: ep2.caseLight.intensity },
          key: { visible: ep2.key.visible, pos: _qaPos(ep2.key), scale: ep2.key.scale.x,
                 parent: ep2.key.parent === ep2.caseGroup ? "case"
                       : ep2.key.parent === doorSet ? "doorSet" : "other" },
          scroll: { visible: true, pos: _qaPos(ep2.scroll),
                    scaleX: ep2.scroll.scale.x },
          archive: { visible: ep2.archive.visible, pos: _qaPos(ep2.archive),
                     rotY: ep2.archive.rotation.y,
                     tubes: (ep2.tubeCentres || []).map(function (t) { return _qaPos(t); }) },
          map: { visible: ep2.map.visible, pos: _qaPos(ep2.map),
                 scaleX: ep2.map.scale.x, aurel: ep2.aurel.material.opacity },
          drawer: { visible: true, pos: _qaPos(ep2.drawer) },
          lantern: { visible: true, pos: _qaPos(ep2.lantern),
                     glow: ep2.lampGlow.material.opacity },
          guardian: { visible: ep2.guardian.visible,
                      pos: _qaPos(ep2.guardian),
                      opacity: ep2.guardianMat.opacity },
          crystal: { visible: true, pos: _qaPos(crystal),
                     emissive: crystal.userData.mat.emissiveIntensity,
                     light: crystalLight.intensity },
          violet: { seam: ep2.violetSeam.material.opacity,
                    light: ep2.violetLight.intensity,
                    spell: ep2.spell.material.opacity },
          miraLantern: { visible: mira.root.visible,
                         glow: mira.lampGlow.material.opacity,
                         light: mira.lampLight.intensity },
          charm: { visible: mira.root.visible, glow: mira.charmGlow.material.opacity },
          birthmark: { visible: true, opacity: birthmark.material.opacity },
          fire: { visible: ep3.forest.visible, light: ep3.fireLight.intensity },
          watcher: { visible: watcher.visible, pos: _qaPos(watcher) },
          memoryWindow: { visible: ep3.memoryWin.material.opacity > .02,
                          opacity: ep3.memoryWin.material.opacity },
          bell: { visible: false, rotX: 0 },
          gate: { visible: true, pos: _qaPos(ep4.gateL), open: gateOpenAt(frame),
                  seam: ep4.gateGlowMat.opacity },
          lock: { visible: true, pos: _qaPos(ep4.lock), glow: ep4.lockGlow.material.opacity },
          shutters: { visible: true, pos: _qaPos(ep4.shutterL), descend: shutterAt(frame) },
          token: { visible: aurel.root.visible, pos: _qaPos(aurel.token) },
          names: { visible: true, emissive: ep4.namesMat.emissiveIntensity },
          memoryElara: { visible: elara.root.visible },
          guards: { visible: ep5.guards[0].visible,
                    pos: _qaPos(ep5.guards[0]) },
          keyTurn: keyTurnAt(frame)
        },
        grade: window.__bwmQaGrade || null,
        collision: {
          kael: Object.assign({ visible: true }, rk._coll),
          fox: Object.assign({ visible: true }, rf._coll),
          lucien: rl ? Object.assign({ visible: true }, rl._coll) : { visible: false },
          mira: rm ? Object.assign({ visible: true }, rm._coll) : { visible: false },
          aurel: ra ? Object.assign({ visible: true }, ra._coll) : { visible: false },
          cam: Object.assign({ visible: true }, cam._coll),
          occlusion: {
            kael: occludedBy(frame, cam, rk.x, (rk.y || 0) + 1.2, rk.z),
            fox: occludedBy(frame, cam, rf.x, (rf.y || 0) + .4, rf.z),
            mira: rm ? occludedBy(frame, cam, rm.x, (rm.y || 0) + 1.2, rm.z) : null,
            aurel: ra ? occludedBy(frame, cam, ra.x, (ra.y || 0) + 1.2, ra.z) : null
          }
        }
      };
    };
    /* Fractional-frame sample for the 30 fps render path: renders at
       exact f (like filmComposite.frame) without show()'s rounding.
       Used to prove beat-boundary cuts are not smeared at f = x.5. */
    window.__bwmQaSubtitle = function (f) { var s2 = null; return (typeof subtitleAt==='function' && (s2=subtitleAt(f))) ? s2.text : null; };
    window.__bwmQaSampleExact = function (f) {
      frame = Math.round(f); updateScene(f);
      scene.updateMatrixWorld(true);
      var cam = camTrack(f);
      return { frame: f, camera: { pos: _qaPos(camera),
               target: [cam.tx, cam.ty, cam.tz], fov: camera.fov },
               kaelRoot: _qaPos(kael.root), foxRoot: _qaPos(fox.root) };
    };
    /* Short QA sample: collision (incl. the reframed camera) and
       subtitle at a short frame, via the source frame it evaluates. */
    window.__bwmShortSample = function (sf) {
      var src = shortSourceFrame(sf);
      var smp = window.__bwmQaSample(Math.round(src));
      _shortFrame = sf; updateScene(src);
      scene.updateMatrixWorld(true);
      var cam = window.__bwmLastCam;
      var sub = shortSubtitleAt(sf);
      return { shortFrame: sf, sourceFrame: src, segment: shortSegOf(sf),
        beat: SHORT_BEATS[shortSegOf(sf)],
        camera: { pos: _qaPos(camera), target: [cam.tx, cam.ty, cam.tz],
                  fov: camera.fov, aspect: camera.aspect },
        collision: { kael: smp.collision.kael, fox: smp.collision.fox,
          lucien: smp.collision.lucien, cam: cam._coll,
          occlusion: smp.collision.occlusion },
        actors: smp.actors, props: smp.props,
        subtitle: sub ? sub.text : null };
    };
    /* Cover capture: full 1080x1920 composite of one short frame
       (single frame, so software WebGL can afford full res) with the
       series title in the top safe zone. No subtitle on the cover. */
    window.__bwmShortCover = function (sf, done) {
      renderer.setSize(W, H, false);
      renderFrame(sf);
      var out = document.createElement("canvas");
      out.width = W; out.height = H;
      var x = out.getContext("2d");
      x.drawImage(canvas, 0, 0, W, H);
      x.drawImage(overlay, 0, 0, W, H);
      var grad = x.createLinearGradient(0, 0, 0, 420);
      grad.addColorStop(0, "rgba(3,6,13,.72)");
      grad.addColorStop(1, "rgba(3,6,13,0)");
      x.fillStyle = grad; x.fillRect(0, 0, W, 420);
      x.textAlign = "center";
      x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 12; x.shadowOffsetY = 2;
      x.fillStyle = "#eef3fc";
      x.font = "500 54px Georgia, serif";
      x.fillText("THE BOY WITHOUT MAGIC", W / 2, 150);
      x.fillStyle = "#aee2ff";
      x.font = "400 44px Georgia, serif";
      x.fillText("Episode 3", W / 2, 222);
      x.shadowBlur = 0;
      x.fillStyle = "rgba(143,176,216,.7)";
      x.fillRect(W / 2 - 90, 252, 180, 2);
      sizeRenderer();
      renderFrame(sf);
      out.toBlob(done, "image/png");
    };
    } /* end of the 3D scene */

    /* ---------- subtitles: a responsive bar over the film, on the exact
       frame timings of the mouth envelopes; drawn into exported PNGs too ---------- */
    var subtitleEl = document.getElementById("subtitle");
    var subtitleText = document.getElementById("subtitleText");
    var shownSubtitle = null;
    function subtitleAt(f) {
      if (SHORT) return shortSubtitleAt(f);
      var sub = null;
      SUBS.forEach(function (s) { if (f >= s.from && f <= s.to) sub = s; });
      return sub;
    }
    function subtitleAlpha(f, sub) {
      return clamp(Math.min((f - sub.from) / 3, (sub.to - f) / 4 + .25), 0, 1);
    }
    function updateSubtitle(f, enabled) {
      var sub = enabled ? subtitleAt(f) : null;
      if (!sub) {
        subtitleEl.hidden = true;
        shownSubtitle = null;
        return;
      }
      if (shownSubtitle !== sub) {
        subtitleText.textContent = sub.text;
        shownSubtitle = sub;
      }
      subtitleEl.hidden = false;
      subtitleEl.style.opacity = subtitleAlpha(f, sub);
    }
    /* the same bar, at 1920 x 1080, for exported frames */
    function drawSubtitle(x, f) {
      var sub = subtitleAt(f);
      if (!sub) return;
      if (SHORT) {
        /* big portrait subtitles: 54 px at 1080 wide, wrapped to
           920 px (>=80 px side margins), bar bottom at 84% height
           so the bottom ~16% stays clear for platform UI */
        x.save();
        x.globalAlpha = subtitleAlpha(f, sub);
        x.textBaseline = "middle"; x.textAlign = "center";
        var sfs = 54;
        x.font = "600 " + sfs + "px system-ui, sans-serif";
        var words = sub.text.split(" "), lines = [], line = "";
        words.forEach(function (w) {
          var trial = line ? line + " " + w : w;
          if (x.measureText(trial).width > 920 && line) {
            lines.push(line); line = w;
          } else line = trial;
        });
        if (line) lines.push(line);
        var lineH = 68, barH = lines.length * lineH + 36;
        var barW = 0;
        lines.forEach(function (l) {
          barW = Math.max(barW, x.measureText(l).width);
        });
        barW += 72;
        var barX = (W - barW) / 2, barY = H * .84 - barH;
        x.fillStyle = "rgba(3,6,13,.78)";
        x.beginPath();
        if (x.roundRect) x.roundRect(barX, barY, barW, barH, 16);
        else x.rect(barX, barY, barW, barH);
        x.fill();
        x.strokeStyle = "rgba(201,216,238,.18)"; x.lineWidth = 1; x.stroke();
        x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 10; x.shadowOffsetY = 2;
        x.fillStyle = "#eef3fc";
        lines.forEach(function (l, i) {
          x.fillText(l, W / 2, barY + 18 + lineH * (i + .5));
        });
        x.restore();
        return;
      }
      x.save();
      x.globalAlpha = subtitleAlpha(f, sub);
      x.textBaseline = "middle";
      var fs = 44;
      x.font = "500 " + fs + "px system-ui, sans-serif";
      while (x.measureText(sub.text).width > 1680 && fs > 26) {
        fs -= 2; x.font = "500 " + fs + "px system-ui, sans-serif";
      }
      var w = x.measureText(sub.text).width;
      x.fillStyle = "rgba(3,6,13,.76)";
      x.beginPath();
      if (x.roundRect) x.roundRect(960 - w / 2 - 34, 966, w + 68, 72, 14);
      else x.rect(960 - w / 2 - 34, 966, w + 68, 72);
      x.fill();
      x.strokeStyle = "rgba(201,216,238,.16)"; x.lineWidth = 1; x.stroke();
      x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 10; x.shadowOffsetY = 2;
      x.textAlign = "center";
      x.fillStyle = "#eef3fc";
      x.fillText(sub.text, 960, 1003);
      x.restore();
    }


    /* =====================================================================
       PLAYER — frame-accurate 24 fps, scrub, step, save any frame
       ===================================================================== */
    var scrub = document.getElementById("scrub");
    var frameNo = document.getElementById("frameNo");
    var timeNo = document.getElementById("timeNo");
    var veil = document.getElementById("veil");
    var veilLabel = document.getElementById("veilLabel");
    var playBtn = document.getElementById("playBtn");
    var playIcon = document.getElementById("playIcon");
    function tc(f) {
      var fps = SHORT ? SHORT_FPS : FPS;
      var n = f - 1, sec = Math.floor(n / fps);
      function two(v) { return (v < 10 ? "0" : "") + v; }
      return two(Math.floor(sec / 60)) + ":" + two(sec % 60) + ":" + two(n % fps);
    }
    function pad(n) { return ("000" + n).slice(-4); }
    /* the chapter list: all 36 beats, click to jump */
    (function buildBeats() {
      var host = document.getElementById("beats");
      var list = SHORT ? SHORT_BEATS.map(function (beat) { return BEATS[beat - 1]; })
                       : BEATS;
      list.forEach(function (b, i) {
        var btn = document.createElement("button");
        btn.className = "beat"; btn.type = "button";
        btn.setAttribute("data-frame", SHORT ? i * 150 + 1 : BEAT_RANGES[i][0]);
        btn.setAttribute("data-beat", i);
        var fr = document.createElement("span"); fr.className = "fr";
        fr.textContent = SHORT
          ? "SEGMENT " + (i + 1) + " · BEAT " + SHORT_BEATS[i] + " · F" +
            pad(i * 150 + 1) + "–" + pad(i * 150 + 150) + " · " +
            tc(i * 150 + 1).slice(0, 5)
          : "BEAT " + (i + 1) + " · F" + pad(BEAT_RANGES[i][0]) + "–" + pad(BEAT_RANGES[i][1]) +
            " · " + tc(BEAT_RANGES[i][0]).slice(0, 5);
        var bt = document.createElement("span"); bt.className = "bt"; bt.textContent = b[0];
        var bd = document.createElement("span"); bd.className = "bd"; bd.textContent = b[1];
        btn.appendChild(fr); btn.appendChild(bt); btn.appendChild(bd);
        host.appendChild(btn);
      });
    })();
    var beats = Array.prototype.slice.call(document.querySelectorAll(".beat"));
    var frame = 1, playing = false, subsOn = true, rendering = false;
    var startStamp = 0, startFrame = 1, rafId = 0, everPlayed = false, veilTimer = 0;
    var mode = "full", endFrame = FRAMES, selBeat = 0;
    var customRange = null;
    window.__bwmSetRange = function (a, b) {
      customRange = [clamp(a, 1, FRAMES), clamp(b, 1, FRAMES)];
      mode = "beat"; return customRange;
    };
    function rangeOf() {
      if (customRange) return customRange;
      if (SHORT) return mode === "beat" ? [selBeat * 150 + 1, selBeat * 150 + 150]
                                        : [1, SHORT_FRAMES];
      return mode === "beat" ? BEAT_RANGES[selBeat].slice() : [1, FRAMES];
    }
    var shotBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mode]"));
    function setMode(m) {
      mode = m;
      shotBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-mode") === m);
      });
    }

    function show(f) {
      frame = clamp(Math.round(f), 1, SHORT ? SHORT_FRAMES : FRAMES);
      renderFrame(frame);
      updateSubtitle(frame, subsOn);
      scrub.value = frame;
      scrub.style.setProperty("--fill",
        ((frame - 1) / ((SHORT ? SHORT_FRAMES : FRAMES) - 1) * 100) + "%");
      frameNo.textContent = "F" + pad(frame);
      timeNo.textContent = tc(frame);
      selBeat = SHORT ? shortSegOf(frame) : beatOf(frame);
      document.getElementById("beatNo").textContent = SHORT
        ? "SEGMENT " + (selBeat + 1) + " / 12 · BEAT " + SHORT_BEATS[selBeat]
        : "BEAT " + (selBeat + 1) + " / 34";
      document.getElementById("beatTitle").textContent =
        BEATS[SHORT ? SHORT_BEATS[selBeat] - 1 : selBeat][0];
      document.getElementById("beatRange").textContent = SHORT
        ? "F" + pad(selBeat * 150 + 1) + "–" + pad(selBeat * 150 + 150) + " · " +
          tc(selBeat * 150 + 1).slice(0, 5) + "–" +
          tc(Math.min(selBeat * 150 + 151, SHORT_FRAMES)).slice(0, 5)
        : "F" + pad(BEAT_RANGES[selBeat][0]) + "–" + pad(BEAT_RANGES[selBeat][1]) + " · " +
          tc(BEAT_RANGES[selBeat][0]).slice(0, 5) + "–" + tc(Math.min(BEAT_RANGES[selBeat][1] + 1, FRAMES)).slice(0, 5);
      document.getElementById("beatModeNote").textContent = SHORT
        ? "segment " + (selBeat + 1) + " · beat " + SHORT_BEATS[selBeat] + " · 5 s"
        : "beat " + (selBeat + 1) + " · " + ((BEAT_RANGES[selBeat][1] - BEAT_RANGES[selBeat][0] + 1) / 24).toFixed(2) + " s";
      beats.forEach(function (b, i) { b.classList.toggle("active", i === selBeat); });
    }
    function setPlayIcon() {
      playIcon.innerHTML = playing
        ? '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>'
        : '<path d="M7 4.5v15l13-7.5z"/>';
      playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }
    function pause() {
      playing = false;
      cancelAnimationFrame(rafId);
      clearTimeout(veilTimer);
      setPlayIcon();
    }
    function play(from) {
      var range = rangeOf();
      endFrame = range[1];
      var f0 = from == null
        ? (frame < range[0] || frame >= range[1] ? range[0] : frame) : from;
      everPlayed = true;
      clearTimeout(veilTimer);
      veil.hidden = true;
      playing = true;
      startFrame = f0;
      startStamp = performance.now();
      setPlayIcon();
      show(f0);
      cancelAnimationFrame(rafId);
      var tick = function (now) {
        if (!playing) return;
        var elapsed = (now - startStamp) / 1000;
        var f = startFrame + Math.floor(elapsed * (SHORT ? SHORT_FPS : FPS));
        if (f >= endFrame) {
          show(endFrame);
          pause(); /* hold the final frame before the replay cue */
          veilLabel.textContent = "Play it again";
          var held = endFrame;
          veilTimer = setTimeout(function () { if (!playing && frame >= held) veil.hidden = false; }, 1400);
          return;
        }
        if (f !== frame) show(f);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }
    veil.addEventListener("click", function () { play(rangeOf()[0]); });
    shotBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(b.getAttribute("data-mode"));
        play(rangeOf()[0]);
      });
    });
    playBtn.addEventListener("click", function () { playing ? pause() : play(); });
    canvas.addEventListener("click", function () { if (!rendering && everPlayed) playing ? pause() : play(); });
    scrub.addEventListener("input", function () {
      pause();
      veil.hidden = true;
      show(+scrub.value);
    });
    document.getElementById("prevBtn").addEventListener("click", function () {
      pause(); veil.hidden = true; show(frame - 1);
    });
    document.getElementById("nextBtn").addEventListener("click", function () {
      pause(); veil.hidden = true; show(frame + 1);
    });
    beats.forEach(function (b) {
      b.addEventListener("click", function () {
        selBeat = +b.getAttribute("data-beat");
        customRange = null;
        setMode("beat");
        play(+b.getAttribute("data-frame"));
      });
    });
    var subBtn = document.getElementById("subBtn");
    subBtn.addEventListener("click", function () {
      subsOn = !subsOn;
      subBtn.setAttribute("aria-pressed", subsOn);
      show(frame);
    });
    document.getElementById("pngBtn").addEventListener("click", function () {
      if (!exportPNG) return;
      exportPNG(frame, subsOn, function (blob) {
        if (!blob) return;
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = SHORT ? "episode-04_F" + pad(frame) + ".png"
                           : "the-boy-without-magic_ep04_F" + pad(frame) + ".png";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      });
    });
    /* ---------- export: the subtitle file, and a silent video render
       the voice can be laid over in an editor ---------- */
    function downloadBlob(blob, name) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }
    function srtTime(seconds) {
      var ms = Math.round(seconds * 1000);
      function two(n) { return (n < 10 ? "0" : "") + n; }
      var h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60,
          s = Math.floor(ms / 1000) % 60, r = ms % 1000;
      return two(h) + ":" + two(m) + ":" + two(s) + "," + (r < 100 ? (r < 10 ? "00" : "0") : "") + r;
    }
    document.getElementById("srtBtn").addEventListener("click", function () {
      /* all eleven lines on the full three-minute timeline, frame
         timings straight from the film */
      var out = SHORT
        ? SHORT_SUBS.map(function (sub, i) {
            return (i + 1) + "\r\n" +
              srtTime(sub.start) + " --> " + srtTime(sub.end) + "\r\n" + sub.text;
          }).join("\r\n\r\n") + "\r\n"
        : SUBS.map(function (sub, i) {
            return (i + 1) + "\r\n" +
              srtTime((sub.from - 1) / FPS) + " --> " + srtTime(sub.to / FPS) + "\r\n" +
              sub.text;
          }).join("\r\n\r\n") + "\r\n";
      downloadBlob(new Blob([out], { type: "text/plain;charset=utf-8" }),
        SHORT ? "subtitles-episode-04.srt" : "the-boy-without-magic_ep04.srt");
    });

    var renderState = document.getElementById("renderState");
    var renderFill = document.getElementById("renderFill");
    var renderNote = document.getElementById("renderNote");
    var exportHint = document.getElementById("exportHint");
    function renderMessage(text, pct) {
      exportHint.hidden = true;
      renderState.hidden = false;
      renderFill.style.width = pct + "%";
      renderNote.textContent = text;
    }
    document.getElementById("webmBtn").addEventListener("click", function () {
      if (rendering) return;
      /* vp8 first: at 1080p it encodes in real time on ordinary hardware,
         where software vp9 can fall behind the 24 fps clock and drop frames */
      var mime = ["video/webm;codecs=vp8", "video/webm;codecs=vp9", "video/webm"]
        .filter(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0];
      if (!filmComposite || !mime || !HTMLCanvasElement.prototype.captureStream) {
        renderMessage("WebM rendering needs Chrome, Edge or Firefox.", 0);
        return;
      }
      renderWebM(mime);
    });
    async function renderWebM(mime) {
      var range = rangeOf(), first = range[0], last = range[1];
      var total = SHORT ? (last - first + 1)
                        : Math.round((last - first + 1) / FPS * RENDER_FPS);
      var step = SHORT ? 1 : FPS / RENDER_FPS; /* frames per output frame */
      var controls = Array.prototype.slice.call(document.querySelectorAll(
        ".transport button, .transport input, .shots button, .beats button, .exports button"));
      rendering = true;
      pause();
      veil.hidden = true;
      controls.forEach(function (c) { c.disabled = true; });
      var out = document.createElement("canvas");
      out.width = W; out.height = H;
      function sleepUntil(stamp) {
        /* always a real timer, even when a slow frame is already late,
           so the progress bar can paint and the encoder can breathe */
        var wait = Math.max(0, stamp - performance.now());
        return new Promise(function (r) { setTimeout(r, wait); });
      }
      function progress(f, done) {
        frame = clamp(Math.round(f), 1, SHORT ? SHORT_FRAMES : FRAMES);
        if (done % 5 !== 0 && done !== total) return; /* DOM is not free */
        updateSubtitle(frame, subsOn);
        scrub.value = frame;
        scrub.style.setProperty("--fill",
          ((frame - 1) / ((SHORT ? SHORT_FRAMES : FRAMES) - 1) * 100) + "%");
        frameNo.textContent = "F" + pad(frame);
        renderMessage("Rendering " + (SHORT ? SHORT_FPS : RENDER_FPS) + " fps · frame " + done + "/" + total +
          " · " + Math.round(done / total * 100) + "%", done / total * 100);
      }
      try {
        filmComposite.begin();
        var stream = out.captureStream(0);
        var track = stream.getVideoTracks()[0];
        if (!track.requestFrame) { /* older engines: let the canvas clock run */
          stream = out.captureStream(SHORT ? SHORT_FPS : RENDER_FPS);
          track = stream.getVideoTracks()[0];
        }
        var chunks = [];
        var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 16000000 });
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        var stopped = new Promise(function (r) { rec.onstop = r; });
        /* every output frame evaluated at its own timestamp, paced at
           RENDER_FPS so the silent video and the .srt share one timeline */
        filmComposite.frame(first, out);
        progress(first, 1);
        rec.start(500);
        var t0 = performance.now();
        if (track.requestFrame) track.requestFrame();
        for (var i = 1; i < total; i++) {
          var f = clamp(first + i * step, 1, SHORT ? SHORT_FRAMES : FRAMES);
          filmComposite.frame(f, out);
          progress(f, i + 1);
          await sleepUntil(t0 + i * 1000 / (SHORT ? SHORT_FPS : RENDER_FPS));
          if (track.requestFrame) track.requestFrame();
        }
        await sleepUntil(t0 + total * 1000 / (SHORT ? SHORT_FPS : RENDER_FPS)); /* last frame holds */
        rec.stop();
        await stopped;
        downloadBlob(new Blob(chunks, { type: "video/webm" }),
          SHORT ? "episode-04_" +
                  (mode === "beat" ? "segment-" + ("0" + (selBeat + 1)).slice(-2)
                                   : "60s") + ".webm"
                : "the-boy-without-magic_ep04_" +
                  (mode === "beat" ? "beat-" + ("0" + (selBeat + 1)).slice(-2) : "full-3min") +
                  (RENDER_FPS !== FPS ? "-" + RENDER_FPS + "fps" : "") + ".webm");
        renderMessage("Done — silent WebM downloaded.", 100);
      } catch (e) {
        renderMessage("The render failed in this browser.", 0);
      }
      filmComposite.end();
      controls.forEach(function (c) { c.disabled = false; });
      rendering = false;
      show(frame);
      setTimeout(function () {
        if (!rendering) { renderState.hidden = true; exportHint.hidden = false; }
      }, 6000);
    }
    if (SHORT) {
      scrub.max = SHORT_FRAMES;
      document.title = "The Boy Without Magic — Episode 03 Short (9:16, 60 s)";
      var specEl = document.querySelector(".spec");
      if (specEl) specEl.innerHTML =
        "<b>1800 frames</b> · 30 fps · 1:00.000 · 12 segments<br />" +
        "1080 × 1920 · real-time 3D · silent, with subtitles";
      var epEl = document.querySelector(".ep");
      if (epEl) epEl.textContent = "The Boy Without Magic · Episode 03 · Short";
      var h1El = document.querySelector(".shot-head h1");
      if (h1El) h1El.innerHTML = "The Road Beneath the Forest <em>— 60-second short</em>";
      var totalEl = document.getElementById("frameTotal");
      if (totalEl) totalEl.textContent = SHORT_FRAMES;
      var veilSmall = document.querySelector(".veil .cue small");
      if (veilSmall) veilSmall.textContent =
        "sixty seconds · 12 segments · silent, with subtitles";
      veilLabel.textContent = "Play the short";
      var fullSmall = document.querySelector('[data-mode="full"] small');
      if (fullSmall) fullSmall.textContent = "1:00 · F0001–1800";
      var fullBtn = document.querySelector('[data-mode="full"]');
      if (fullBtn) fullBtn.childNodes[0].textContent = "Play full short ";
      var beatBtn = document.querySelector('[data-mode="beat"]');
      if (beatBtn) beatBtn.childNodes[0].textContent = "Selected segment ";
      var beatsEl = document.getElementById("beats");
      if (beatsEl) beatsEl.setAttribute("aria-label", "All 12 segments");
    }
    document.addEventListener("keydown", function (e) {
      if (rendering) return;
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== " ") return;
      if (e.key === " ") { e.preventDefault(); playing ? pause() : play(); }
      else if (e.key === "ArrowRight") { pause(); veil.hidden = true; show(frame + 1); }
      else if (e.key === "ArrowLeft") { pause(); veil.hidden = true; show(frame - 1); }
      else if (e.key === "r" || e.key === "R") play(rangeOf()[0]);
    });
    /* the film font may land after first paint; repaint the held frame */
    var filmStarted = false;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!playing && filmStarted) show(frame); });
    window.__bwmShow = function () { if (!playing && !rendering && filmStarted) show(frame); };
    /* first frame just after load, so the page itself opens at once
       even where WebGL is rendered in software */
    function startFilm() {
      setTimeout(function () {
        if (filmStarted) return;
        filmStarted = true;
        var m = /F(\d{1,4})/.exec(location.hash || "");
        if (m) { veil.hidden = true; everPlayed = true; }
        show(m ? clamp(+m[1], 1, SHORT ? SHORT_FRAMES : FRAMES) : 1);
      }, 40);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startFilm);
    else startFilm();
