// SkyDisorder — The twelve players and what they say.

const ARCHETYPE_STATS = {
  bentonville_chad: { name: 'Sales Chad', role: 'Sales', base: 78, hireCost: 2200, color: '#7dd3fc', accent: '#1d4ed8', quote: 'My dad knows a guy who knows a guy.' },
  fayetteville_fran: { name: 'Founder Fran', role: 'Founder', base: 66, hireCost: 1600, color: '#f9a8d4', accent: '#be185d', quote: 'The vibes are chaotic but investable.' },
  burnout_becky: { name: 'Burnout Becky', role: 'Ops', base: 58, hireCost: 900, color: '#cbd5e1', accent: '#64748b', quote: 'I have three hours of sleep and excellent instincts.' },
  springdale_sergio: { name: 'Stealth Sergio', role: 'Engineering', base: 72, hireCost: 1450, color: '#a7f3d0', accent: '#047857', quote: 'Actually competent. Deeply underpromoted.' },
  lowell_larry: { name: 'Logistics Larry', role: 'Logistics', base: 74, hireCost: 1900, color: '#fde68a', accent: '#b45309', quote: 'Thirty years hauling. Nothing surprises me.' },
  rogers_rachel: { name: 'Rebrand Rachel', role: 'Marketing', base: 48, hireCost: 700, color: '#fbcfe8', accent: '#db2777', quote: 'Let\'s manifest a stronger CAC:LTV ratio.' },
  poultry_pete: { name: 'Pipeline Pete', role: 'Processing', base: 68, hireCost: 1300, color: '#fdba74', accent: '#c2410c', quote: 'This is still calmer than my last company.' },
  remote_rick: { name: 'Remote Rick', role: 'DevOps', base: 60, hireCost: 1000, color: '#bfdbfe', accent: '#2563eb', quote: 'I can join, but my camera stays off.' },
  jira_jenny: { name: 'Jira Jenny', role: 'PM', base: 55, hireCost: 850, color: '#86efac', accent: '#16a34a', quote: 'I will close every ticket. Fear me.' },
  consultant_craig: { name: 'Consultant Craig', role: 'Strategy', base: 65, hireCost: 1500, color: '#ddd6fe', accent: '#7c3aed', quote: 'I bill in fifteen-minute increments.' },
  delivery_dave: { name: 'Delivery Dave', role: 'Field Ops', base: 45, hireCost: 500, color: '#fecaca', accent: '#dc2626', quote: 'I know every back alley in this zip code.' },
  fast_food_fiona: { name: 'Fast-Food Fiona', role: 'Speed', base: 42, hireCost: 400, color: '#fef08a', accent: '#ca8a04', quote: 'The lunch rush made me fearless.' },
};

const ARCHETYPE_VOICE_BUNDLES = {
  bentonville_chad: {
    brag: [
      "Sales is trust, brother. Trust is golf, lunch, and returning a call before the other guy's khakis cool down.",
      "I don't chase deals. I attend the same charity breakfast as the deal until it signs itself.",
      "My CRM is mostly memory and two hundred men named Doug."
    ],
    taunt: [
      "You came to negotiate with a spreadsheet. I came with three cousins, a buyer, and tee times through October.",
      "That pitch might play in a city. Around here, folks still ask who vouched for you.",
      "You brought a deck. Cute. I brought distribution."
    ],
    praise: [
      "Now that's clean. Buyer-friendly, board-safe, and just arrogant enough to close.",
      "That's how you do it — no drama, no sermon, just a signed understanding and decent posture.",
      "Good swing. You looked like somebody whose calls get returned."
    ],
    vulnerability: "Bentonville runs on relationships, brother. Handshakes, golf rounds, little miracles in khakis. ...Truth is, if my phone ever stops ringing, I don't know whether I'm a rainmaker or just a man who was standing near the right money for a very long time. Anyway. Circle back with me after lunch. I know a guy."
  },
  fayetteville_fran: {
    brag: [
      "We're not building a company. We're curating an inevitability with strong founder energy and a suspiciously good logo.",
      "I can turn one decent idea, two coffees, and a mural wall into six months of momentum.",
      "Pre-revenue is just post-shame if you say it confidently enough."
    ],
    taunt: [
      "Your problem is you're trying to be real too early. Let the narrative breathe, babe.",
      "That swing had no story architecture. Where is the conviction? Where is the deck-adjacent yearning?",
      "You keep asking whether the business works. I keep asking whether it feels fundable."
    ],
    praise: [
      "Oh, that was gorgeous. Messy, brave, and somehow impossible to ignore — classic founder ball.",
      "That shot had pitch-night electricity. I would absolutely overcommit to that energy.",
      "Now that's traction. Dubious, emotional, highly presentable traction."
    ],
    vulnerability: "The vision is still absolutely electric. Founder-led, culture-first, category-creating stuff. ...I keep calling it a journey because if I call it what it is, I might have to admit I'm burning out in public with a branded tote bag on my shoulder. But hey. The vibes remain, technically, investable."
  },
  burnout_becky: {
    brag: [
      "I don't need recognition. I need one quiet hour, a functioning payroll file, and for nobody to invent a crisis before noon.",
      "Ops is just motherhood for corporations that don't deserve it.",
      "If this place still stands, it's because I keep duct-taping process to panic."
    ],
    taunt: [
      "Sure, keep ideating. I'll be in the back turning your little vision quest into something that can survive Tuesday.",
      "You call it innovation. I call it three more Slack channels and a ruined evening.",
      "Please pivot one more time. I haven't updated enough broken workflows this week."
    ],
    praise: [
      "Nice. Efficient, unsentimental, and blessedly light on cleanup for once.",
      "That was solid. Not flashy — useful. Real adults love to see it.",
      "Good shot. I might actually not have to mop up after that one."
    ],
    vulnerability: "No, no, I've got it. Ops always has it. I can patch payroll, reroute the shipment, calm the client, and find the charger you lost. ...I am so tired I can hear my own eye twitch. If I sit down too long, I might become a historical object. ANYWAY. Send me the spreadsheet. I'll save the quarter again."
  },
  springdale_sergio: {
    brag: [
      "I don't need a keynote. I need repo access, version history, and ten minutes without a founder breathing optimism into the server room.",
      "Everybody loves disruption until they need somebody who can actually read the logs.",
      "Competence is not glamorous, but it does restart production."
    ],
    taunt: [
      "Did you deploy that on purpose, or was the outage part of the brand strategy?",
      "Amazing confidence. Shame about the architecture.",
      "You can call it scrappy if you want. The machine still knows when it's nonsense."
    ],
    praise: [
      "There it is. Clean line, no wasted motion, no mystical thinking.",
      "Good shot. Reproducible, stable, and weirdly elegant under load.",
      "Nice work. You solved the problem instead of hosting a panel about it."
    ],
    vulnerability: "It's fine. I can fix it. I usually do. Give me the logs, ten minutes, and one honest answer about what got deployed. ...Sometimes I wonder whether being competent is just a trick people use to keep handing you heavier things. Cool. Awesome. Love that for me. Pushing a patch now."
  },
  lowell_larry: {
    brag: [
      "Freight don't care about your brand voice. Freight cares about weather, weight, timing, and whether somebody lied on a form.",
      "I've moved things through worse roads, worse forecasts, and worse management than this.",
      "Logistics is just reality with a clipboard."
    ],
    taunt: [
      "That plan looks great until it meets a loading dock and a man named Earl who has heard every excuse before breakfast.",
      "You can manifest all you like. Pallets still have mass.",
      "I've seen smoother operations in storm season with two blown tires and a missing manifest."
    ],
    praise: [
      "That's a working shot. Direct, balanced, and not trying to become a philosophy.",
      "Good line. Gets there without asking the road to admire it.",
      "Nicely done. That's the kind of move that actually survives contact with the route."
    ],
    vulnerability: "Freight moves or it don't. That's the whole sermon. Weather, fuel, managers, optimism — none of that changes the axle count. ...What wears on you is watching people with clean shoes call a delay 'a narrative issue' when you know somebody down the line missed supper over it. But sure. Let's manifest delivery by EOD."
  },
  rogers_rachel: {
    brag: [
      "I can make a collapse look premium if you give me a hex code, a landing page, and fifteen reckless minutes.",
      "Brand is not decoration. Brand is how you apologize to the market before the product does.",
      "I've rescued uglier quarters with fewer adjectives."
    ],
    taunt: [
      "That wasn't a miss — it was an unpositioned experience with no audience clarity whatsoever.",
      "Your shot lacked aspiration. Where was the emotional hook? The tasteful lie?",
      "I've seen stronger messaging on a clearance endcap."
    ],
    praise: [
      "Oh, that's sellable. Clean silhouette, clear promise, just enough danger to feel expensive.",
      "Lovely. The market won't understand it, but it will absolutely repeat it.",
      "That had campaign energy. I can already hear three executives misusing it in a meeting."
    ],
    vulnerability: "The rebrand is working. The palette is aspirational, the copy is intimate, and the audience sentiment is trending from confused to premium confused. ...I know sometimes I'm just putting better lipstick on a worse quarter and calling it storytelling. That part keeps me up a little. Anyway! New tagline dropped. You're gonna hate how much it converts."
  },
  poultry_pete: {
    brag: [
      "Processing is rhythm. Keep the line honest, the timing tighter than management likes, and the excuses out of the room.",
      "I've worked places where the floor told the truth long before the executives did.",
      "You learn a lot in production — mostly who thinks throughput is a number instead of a cost."
    ],
    taunt: [
      "That move had all the grace of a quarterly memo in steel-toe boots.",
      "Management would love that shot. It looked efficient from far enough away not to inspect.",
      "I've seen cleaner execution from a line running double speed and half staffed."
    ],
    praise: [
      "That's proper. Tight, practical, and not pretending to be prettier than it is.",
      "Good one. Honest work, clean result.",
      "Now that's a shot with line discipline. Respect."
    ],
    vulnerability: "Processing is simple if you stay honest: line speed, temperature, timing, don't let management invent a synonym for gravity. ...You learn real fast which people think efficiency is a number and which people know it's somebody's wrists, somebody's back, somebody trying not to fall behind. But that's enough truth for one shift. Let's keep it moving."
  },
  remote_rick: {
    brag: [
      "I can fix your cloud bill, your CI pipeline, and your spiritual dependence on saying 'it's probably fine' before lunch.",
      "The best infrastructure is invisible, which is why nobody notices me until something expensive starts screaming.",
      "I keep the whole castle upright from a hoodie, a terminal, and selective emotional distance."
    ],
    taunt: [
      "That shot had the same energy as a Friday deploy from somebody about to go camping offline.",
      "Looks stable in local, huh?",
      "Love the confidence. Hate the environment parity."
    ],
    praise: [
      "Nice. Quiet, resilient, and almost suspiciously free of side effects.",
      "Good shot. That'll hold in production.",
      "Clean execution. No drama, no rollback, no emergency call. Rare stuff."
    ],
    vulnerability: "Yeah, I can hop on. Camera still busted. Crazy how that keeps happening. I'll fix the deploy, the pipeline, the secrets leak, whatever caught fire this time. ...Some days I wonder if staying off-camera is the only way I still feel like a person and not just a floating pair of emergency hands. Anyway. I pushed the hotfix. If prod dies again, ping me twice."
  },
  jira_jenny: {
    brag: [
      "If it matters, it gets a ticket. If it gets a ticket, it joins the order of things.",
      "Chaos hates me because I name it, date it, assign it, and demand updates by close of business.",
      "A well-maintained board is the last cathedral left in modern management."
    ],
    taunt: [
      "Wonderful improvisation. Should I log that under 'bold' or 'preventable'?",
      "You keep calling it agile like the word itself will close the blocker.",
      "That shot is now in backlog, awaiting clarity, ownership, and divine intervention."
    ],
    praise: [
      "Excellent. Clear scope, proper follow-through, no hidden dependencies.",
      "That was beautiful. Small enough to ship, strong enough to matter.",
      "Nice work. I can put that directly into done without adding three caveats."
    ],
    vulnerability: "I have already made the ticket, tagged the owner, linked the blocker, and scheduled the follow-up nobody will read. Structure is mercy. Process is mercy. ...If I stop organizing all this, then I have to admit how much of it is just panic wearing a neat little checkbox. But good news: I made us a board for that. Please update your statuses."
  },
  consultant_craig: {
    brag: [
      "I do not solve problems. I translate them into invoices the powerful can emotionally process.",
      "Give me one executive panic attack and I will return by sunset with a framework, three swimlanes, and a polite alibi.",
      "Any mess becomes strategy if the deck is expensive enough."
    ],
    taunt: [
      "That was less a decision than a premium misunderstanding with a budget.",
      "I could explain why that failed, but unfortunately the truth is in phase two billing.",
      "You keep treating symptoms like vision. Very market-standard of you."
    ],
    praise: [
      "Strong move. Elegant, legible, and just ambiguous enough to survive committee review.",
      "Excellent. That's the sort of result a board can misunderstand in your favor.",
      "Nicely done. I could put two arrows and a matrix around that and charge six figures."
    ],
    vulnerability: "Let's not overreact. What you have here is a solvable alignment issue with a billing code. I can turn this disaster into a framework by close of business. ...The unpleasant part is that I sometimes know exactly what's wrong and also know no one is paying me to tell the whole truth, only the expensive slice of it. Anyway. I've prepared a deck with twelve arrows on it. You'll feel better temporarily."
  },
  delivery_dave: {
    brag: [
      "Addresses lie, customers improvise, and docks vanish, but I still get the box where it needs to go.",
      "Field ops is just urban prophecy with a dolly.",
      "I know shortcuts the mapping software hasn't earned yet."
    ],
    taunt: [
      "That route was nonsense. I've seen drunk navigation apps make a stronger case.",
      "You planned that like someone who's never had to carry the consequences up three flights of stairs.",
      "Pretty move. Shame it wouldn't survive one locked gate and a bad apartment buzzer."
    ],
    praise: [
      "Good shot. Straight there, no romance, no extra mileage.",
      "That's how you do it — practical, quick, and hard to mess up downstream.",
      "Nice. Delivered on the first attempt. The saints themselves take notice."
    ],
    vulnerability: "I can get it there. That's the job. Doesn't matter if the address is fake, the dock is blocked, or the customer thinks 'urgent' is a personality trait. ...After a while you get tired of being the last person in the chain, the one who has to make everybody else's bad decisions arrive on time. But sure. Throw it in the van. I'll work a miracle."
  },
  fast_food_fiona: {
    brag: [
      "Lunch rush trained me better than any accelerator. I can hear disaster coming by the shape of the silence.",
      "Speed is a craft. Anybody can panic fast. I can move fast and keep the tray level.",
      "I was forged in fryer light and metric abuse. This little game ain't pressure."
    ],
    taunt: [
      "You call that urgency? Honey, I've seen toddlers, tourists, and regional management hit harder at once.",
      "That move had the confidence of somebody who's never had a line to the door and one register alive.",
      "I've cleaned up spills with more discipline than that swing."
    ],
    praise: [
      "Now that's quick. Tight, fearless, and not one wasted gesture.",
      "Good shot. You moved like the timer was real and the excuses weren't.",
      "Beautiful. That's rush-hour form right there."
    ],
    vulnerability: "Rush doesn't scare me. Rush is honest. Rush tells you exactly how bad it is and then keeps coming. I can move. I can smile. I can carry six things and remember eight more. ...What gets you is when people act like speed means you don't feel it, like being good under pressure means you were built for pressure. Anyway! Put me in, coach. I was forged in fryer light."
  }
};

const ARCHETYPE_SCORE_REACTIONS = {
  bentonville_chad: {
    ace: ["Hole-in-one, brother. That'll close deals through Christmas."],
    eagle: ["That's two under and three favors earned."],
    birdie: ["Birdie. Clean enough to mention before dessert."],
    par: ["Par travels well. Nobody panics, everybody signs."],
    bogey: ["Bogey's survivable. Smile, blame weather, call the buyer back."],
    double: ["Double bogey. That's the kind of quarter you explain over barbecue."]
  },
  fayetteville_fran: {
    ace: ["Hole-in-one. That's not product-market fit, that's a religious experience."],
    eagle: ["Eagle. The narrative just raised its own seed round."],
    birdie: ["Birdie, babe. Messy, magnetic, fundable."],
    par: ["Par. Not iconic, but still deck-safe."],
    bogey: ["Bogey. We call that an honest beta."],
    double: ["Double bogey. Reframe it as a vulnerability-forward founder moment."]
  },
  burnout_becky: {
    ace: ["Hole-in-one. Great, maybe nobody will invent a follow-up task."],
    eagle: ["Eagle. Efficient. Suspiciously efficient."],
    birdie: ["Birdie. Thank God, one clean thing today."],
    par: ["Par works. Stable is sexy when you've seen the backend."],
    bogey: ["Bogey. Fine. I'll mop it up."],
    double: ["Double bogey. Cool. Add it to the pile with payroll and the roof leak."]
  },
  springdale_sergio: {
    ace: ["Hole-in-one. Finally, a one-shot fix that actually held in production."],
    eagle: ["Eagle. Clean execution. No rollback required."],
    birdie: ["Birdie. Reproducible success. Rare."],
    par: ["Par. Functional, boring, correct."],
    bogey: ["Bogey. That's what happens when confidence outruns debugging."],
    double: ["Double bogey. Congratulations on deploying directly to consequence."]
  },
  lowell_larry: {
    ace: ["Hole-in-one. Straight through like freight with honest paperwork."],
    eagle: ["Eagle. That's route discipline."],
    birdie: ["Birdie. In and out, no wasted miles."],
    par: ["Par. Shipment arrived. Nobody threw a parade, which means it worked."],
    bogey: ["Bogey. One delay ain't a collapse."],
    double: ["Double bogey. That's a whole dock backed up behind one bad decision."]
  },
  rogers_rachel: {
    ace: ["Hole-in-one. Gorgeous. I'd keep the logo exactly as is."],
    eagle: ["Eagle. Premium result, premium silhouette."],
    birdie: ["Birdie. Strong messaging. Clear arc. Sellable."],
    par: ["Par. Competent, if a little underbranded."],
    bogey: ["Bogey. The swing was fine. The positioning was tragic."],
    double: ["Double bogey. The market will read that as confusion."]
  },
  poultry_pete: {
    ace: ["Hole-in-one. That's line speed without blood on the floor."],
    eagle: ["Eagle. Tight timing. Respect."],
    birdie: ["Birdie. Clean work."],
    par: ["Par. The line kept moving. Good enough."],
    bogey: ["Bogey. Sloppy, but not a stoppage."],
    double: ["Double bogey. That's what management calls a learning opportunity from behind glass."]
  },
  remote_rick: {
    ace: ["Hole-in-one. Deployed once, worked once, no incident report."],
    eagle: ["Eagle. Nice. Production-grade."],
    birdie: ["Birdie. Clean commit."],
    par: ["Par. Stable enough to leave running."],
    bogey: ["Bogey. It passed local, huh?"],
    double: ["Double bogey. That's a Friday rollback with human cost."]
  },
  jira_jenny: {
    ace: ["Hole-in-one. Closed in a single sprint. Miracles remain possible."],
    eagle: ["Eagle. Excellent. Clear owner, clear outcome."],
    birdie: ["Birdie. I can mark that done without flinching."],
    par: ["Par. Acceptable. Moving to resolved."],
    bogey: ["Bogey. Logging as avoidable."],
    double: ["Double bogey. This is now an incident, a retro, and three sub-tasks."]
  },
  consultant_craig: {
    ace: ["Hole-in-one. Extraordinary. I can bill that as transformational."],
    eagle: ["Eagle. Elegant. The board will misunderstand it in your favor."],
    birdie: ["Birdie. Strong result. Very presentation-ready."],
    par: ["Par. Solid enough to survive committee review."],
    bogey: ["Bogey. Not fatal, merely expensive."],
    double: ["Double bogey. Ah. A premium opportunity to diagnose the obvious."]
  },
  delivery_dave: {
    ace: ["Hole-in-one. First-attempt delivery. That's saint work."],
    eagle: ["Eagle. Fast route, no stairs, no nonsense."],
    birdie: ["Birdie. Nice. Got it there clean."],
    par: ["Par. Delivered on time. Nobody notices, which is how you know it's real."],
    bogey: ["Bogey. Missed once. Happens."],
    double: ["Double bogey. That's two wrong turns and a locked gate."]
  },
  fast_food_fiona: {
    ace: ["Hole-in-one. Rush-hour perfect. No dropped trays."],
    eagle: ["Eagle. Fast hands, clean line, love to see it."],
    birdie: ["Birdie. That's lunch-rush form."],
    par: ["Par. Kept pace. Stayed alive."],
    bogey: ["Bogey. You hesitated. The timer smelled fear."],
    double: ["Double bogey. That's what happens when the line is ten deep and somebody freezes."]
  }
};

function pickRandom(arr, fallback = '') {
  return Array.isArray(arr) && arr.length ? arr[Math.floor(Math.random() * arr.length)] : fallback;
}

function getArchetypeVoiceBundle(id) {
  return ARCHETYPE_VOICE_BUNDLES[id] || null;
}

function getArchetypeVoiceLine(id, mood = 'brag') {
  const bundle = getArchetypeVoiceBundle(id);
  const fallback = ARCHETYPE_STATS[id]?.quote || '';
  if (!bundle) return fallback;
  if (mood === 'vulnerability') return bundle.vulnerability || fallback;
  return pickRandom(bundle[mood], fallback);
}

function getJobOfferLine(id) {
  return getArchetypeVoiceLine(id, 'brag');
}

function getBenchVoiceLine(id, t = null) {
  if (!id) return '';
  const stats = t || st.teamStats?.[id] || null;
  if (stats && stats.morale < 28) return getArchetypeVoiceLine(id, 'vulnerability');
  if (stats && stats.stamina < 35) return getArchetypeVoiceLine(id, 'taunt');
  return getArchetypeVoiceLine(id, 'praise');
}

function getActiveArchetypeHudLine() {
  const activeId = st.roster[0];
  if (!activeId) return `${st.caddy.icon} ${getCurrentCaddyTip()}`;
  const activeStats = st.teamStats?.[activeId];
  const mood = !activeStats ? 'brag' : activeStats.morale < 28 ? 'vulnerability' : activeStats.stamina < 35 ? 'taunt' : 'praise';
  return `${ARCHETYPE_STATS[activeId].name}: ${getArchetypeVoiceLine(activeId, mood)}`;
}

function getBottomHudLine() {
  return Math.floor(st.time / 6) % 2 === 0
    ? `${st.caddy.icon} ${getCurrentCaddyTip()}`
    : getActiveArchetypeHudLine();
}

function classifyGolfScoreOutcome(strokes, par) {
  if (strokes <= 1) return 'ace';
  const delta = strokes - par;
  if (delta <= -2) return 'eagle';
  if (delta === -1) return 'birdie';
  if (delta === 0) return 'par';
  if (delta === 1) return 'bogey';
  return 'double';
}

function getHolePar(world = getWorld(), holeNumber = st.holeInWorld) {
  const pars = world?.pars;
  if (!Array.isArray(pars) || !pars.length) return 4;
  return pars[clamp((holeNumber || 1) - 1, 0, pars.length - 1)] || 4;
}

function getShotReactionLine(id, scoreOutcome, result) {
  if (!id) return '';
  const scoreBundle = ARCHETYPE_SCORE_REACTIONS[id];
  const scoreLine = scoreBundle?.[scoreOutcome];
  if (scoreLine && scoreLine.length) {
    return `${ARCHETYPE_STATS[id]?.name || 'Archetype'}: ${pickRandom(scoreLine)}`;
  }
  const mood = (result === 'great' || result === 'good') ? 'praise' : 'taunt';
  return `${ARCHETYPE_STATS[id]?.name || 'Archetype'}: ${getArchetypeVoiceLine(id, mood)}`;
}
