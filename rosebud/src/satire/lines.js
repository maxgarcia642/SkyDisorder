// SkyDisorder — Short lines: stings, praise, tooltips, the boardroom.

const TIMER_VARIATIONS = [
  'VC Pitch in T-{X}s!',
  'Layoff Clock Active',
  'Board Meeting T-{X}s',
  'All-Hands in T-{X}s',
  'Q4 Earnings T-{X}s',
  'Vesting Cliff T-{X}s',
  'Runway Ends T-{X}s',
  'PIP Review T-{X}s',
  'RTO Mandate Live',
  'Standup Starts T-{X}s',
  'Demo Day T-{X}s',
  'Severance Pending',
  'Sprint Ends T-{X}s',
  'Audit in T-{X}s',
  'Series B Close T-{X}s',
  // HUMOR-SHARPEN — meaner clocks
  'Vibes Audit T-{X}s',
  'Thy Equity Evaporates T-{X}s',
  'Mandatory Fun T-{X}s',
  'Spoon Review T-{X}s',
  'The Board Is Already Here'
];

const QUIPS = {
  pong: [
    "The Most Serene Company is volleying SLA violations! Hold the line!",
    "Chargeback inbound! He's deflecting harder than a Vastcart buyer!",
    "Miss this rally and legal says thou art, quote, 'cooked.'" // HUMOR-SHARPEN
  ],
  breakout: [
    "Every brick is a clinical delay. Miss one and the Apothecary denies the claim.",
    "Look at that paddle work — deflecting liability like a true synergy committee!",
    "Each brick is somebody's prior auth. No pressure. Enormous pressure." // HUMOR-SHARPEN
  ],
  catch: [
    "Forgeharvest shift change, and we're down a sorter. Catch the yield!",
    "He's grabbing throughput like a baron spotting un-taxed revenue. Smooth!",
    "Drop three nuggets and thou shalt be restructured into a learning." // HUMOR-SHARPEN
  ],
  flappy: [
    "Lord Buzzwick's drone weaving through Quillhaven airspace like rent's due.",
    "Folks, that mechanical crow is flying lower than employee morale.",
    "The crow sees all. Mostly it sees thee about to hit that pipe." // HUMOR-SHARPEN
  ],
  memory: [
    "Magistrate Ledger demands your pre-violation forms, your ledger, AND your dignity.",
    "He's matching encrypted wires faster than the Contrarian Baron can un-send them!",
    "Forget one password and the Ministry forgets thy severance." // HUMOR-SHARPEN
  ],
  rps: [
    "Term sheet showdown! Rock crushes valuation, paper covers NDAs, scissors cut equity.",
    "This founder's been pivoting since the dot-com era. Watch the hands close.",
    "He has thrown 'rock' at every board meeting since 2019. Adapt." // HUMOR-SHARPEN
  ],
  tetris: [
    "Reorg incoming! Stack those fractional assets tight or it's an SEC violation.",
    "Look at that L-block synergy drop right into Logistics. Clean cut, beautiful!",
    "Leave one gap and that gap becomes a whole department. With a director." // HUMOR-SHARPEN
  ],
  ttt: [
    "Bespoke algorithmic round, and our candidate's drawing X's like he owns the cap table.",
    "Goodwife Henrietta is not impressed by your noughts, but she's pouring the tea anyway.",
    "Lose to this algorithm and it goes on thy permanent vibe record." // HUMOR-SHARPEN
  ],
  twentyforty: [
    "Sprint planning! Combine the tokenized dirt until you hit a Series A.",
    "Merge those synergies. Sir Wastrel is measuring your velocity!",
    "Two mid ideas merge into one big idea. That's just fundraising." // HUMOR-SHARPEN
  ],
  tax_shelter_tetris: [
    "Sir Wastrel: 'Look at those gorgeous losses. If we hit the bottom, the taxman can't touch us!'",
    "Every block is a potential deduction. Don't let the IRS see the synergy!",
    "Sir Wastrel: 'Profit? In THIS economy? Stack faster.'" // HUMOR-SHARPEN
  ],
  stealth_mode: [
    "Brother Idleworth: 'Don't actually do anything. Just look like you're matching something important.'",
    "Silent productivity is the loudest form of stealth. Match the vibes, ignore the logic.",
    "Brother Idleworth: 'We are pre-product, pre-revenue, and post-lunch.'" // HUMOR-SHARPEN
  ],
  pivot_roulette: [
    "The Pivot Addict: 'Blockchain is out! Generative Dirt is in! Spin the wheel of synergy!'",
    "Term sheet showdown! Rock crushes valuation, paper covers NDAs, scissors cut equity.",
    "The Pivot Addict: 'This is what we've ALWAYS been building.' It is not." // HUMOR-SHARPEN
  ]
};

// HUMOR-SHARPEN — announcer stingers for missed shots. Punch up: the target is
// always the machine, the money, and the narrative — never the player's worth.
const MISS_STINGERS = [
  'The Committee has classified that swing as "directional learnings."',
  'Sir Reginald marked thee down from CONVICTION to VIBES.',
  'That shot has been rebranded as an intentional land acknowledgment.',
  'The deck said "world-class execution." The fairway disagrees.',
  'Goodwife Henrietta saw that. She is not mad. She is brewing.',
  'Lord Buzzwick\'s crows are filing that under "content."',
  'Thy swing has been escalated to a working group.',
  'The Ledger notes: great story, no product.',
  'Magistrate Ledger has pre-approved thy excuse. It is still an excuse.',
  'Investor update draft: "strategic exploration of adjacent turf."'
];

const WIN_FLAVOR = {
  twentyforty: [
    'You consolidated the synergies. PowerBoost +12% on next swing.',
    'Tokens merged, Brother Tillage pleased. Velocity unlocked. Angle deviation reduced 15%.',
    'Tickets merged, the Apothecary is pleased. PowerBoost +18% for the back nine.',
    'You hit 2048 and a Series A on the same day. ChaosFactor minimized.',
    'The committee ran under five minutes for once. Bonus accuracy granted.'
  ],
  tax_shelter_tetris: [
    "The audit was successfully deferred. Sir Wastrel awards you a commemorative lead spoon.",
    "Losses stacked, liabilities flattened. You are legally a nonprofit today. Accuracy +20%.",
    "Sir Wastrel is weeping with joy. Your structural incompetence is a work of art. Power +15%."
  ],
  stealth_mode: [
    "You appeared perfectly occupied. The board is impressed by your 'deep focus'. Power +12%.",
    "Stealth maintained. The VCs think you're working on a 'stealth unicorn'. Accuracy +15%.",
    "Matched the vibes, missed the work. Brother Idleworth is proud. ChaosFactor reduced."
  ],
  pivot_roulette: [
    "You landed on 'AI-Powered Napkins.' Valuation up 400%! Power +20%.",
    "The pivot succeeded. The board has already forgotten what you were doing yesterday. Accuracy +18%.",
    "Successful category jump. You are now a leader in 'Bespoke Spoon Logistics'. ChaosFactor minimized."
  ],
  breakout: [
    'All metrics shattered. Sir Wastrel approves. PowerBoost +20%, hold the applause.',
    'You broke through the glass ceiling AND the compliance wall. PowerBoost stacked.',
    'Algorithmic alignment achieved. Angle deviation locked tight as your NDA.',
    'Performance review: exceeds expectations. ChaosFactor eliminated this hole.',
    'Brick by brick, you dismantled the roadmap. Confidence interval +25%.'
  ],
  catch: [
    'Throughput survived. Forgeharvest wrote a recommendation. PowerBoost +15%.',
    'Every yield caught, zero dropped. Logistics queue cleared. Accuracy boost active.',
    "You caught 'em like Vastcart catches vendor margins. ChaosFactor reduced.",
    'Six dollars an hour and Olympic reflexes. PowerBoost stacked, dignity bartered.',
    'Throughput Employee of the Month. Angle deviation halved.'
  ],
  flappy: [
    'Observation complete! Buzzwick rated you five stars. PowerBoost +15%.',
    'Quillhaven airspace conquered. No pre-violations logged. Accuracy locked in.',
    'You flapped past three power lines and a Forgeharvest plant. ChaosFactor minimized.',
    'Mechanical crow of the hour. Tip: $2.13. Modifier: power +10%.',
    'Successful surveillance drop. The lens approved your form. Angle deviation halved.'
  ],
  memory: [
    'All encrypted wires matched on first try. Coastal Shadow shocked. Accuracy boost locked in.',
    'Magistrate Ledger satisfied, audit defeated, soul partially intact. PowerBoost +12%.',
    "You remembered your stealth narrative before the rotation. ChaosFactor reduced.",
    'Ledger finally unlocked, sanity restored. Angle deviation tightened 18%.',
    'Bespoke algorithm actually worked today. Miracle modifier: PowerBoost +20%.'
  ],
  pong: [
    'The grievance has been escalated to the Apothecary. PowerBoost +15%.',
    'Chargeback denied with a smile. Hype up two points. Accuracy boost granted.',
    'You held the supply chain at 47 minutes. Vastcart rage-quit. ChaosFactor reduced.',
    "Audit result: 'helpful and respectful.' Lies, but PowerBoost stacked anyway.",
    'Liability deflected to a subsidiary shell company. Bonus angle precision unlocked.'
  ],
  rps: [
    'Term sheet signed. 2x liquidation preference. PowerBoost +20%, dignity -50%.',
    'You out-negotiated Coastal Shadow Holdings. Accuracy boosted, valuation halved.',
    'Anti-dilution clause crushed. ChaosFactor minimized for the next funding round.',
    'Down round avoided. Cap table unbloodied. Modifier: angle deviation -22%.',
    'The Confraternity blinked first. Shocking. PowerBoost +18%.'
  ],
  tetris: [
    'Flawless synergy. Three layers flattened, no wrongful termination suits. PowerBoost +15%.',
    'Middle management vaporized cleanly. ChaosFactor reduced. RIF complete.',
    'L-block dropped on the native hollows — perfect fit. Angle deviation tightened nicely.',
    'Org chart now resembles a pyramid scheme. PowerBoost +20%, ethics -infinity.',
    'T-shaped reorg complete. Synergy unlocked. Bonus accuracy on next swing.'
  ],
  ttt: [
    'Three in a row before they finished the pitch. Funded. PowerBoost +18%.',
    'You inverted the binary tree AND the stealth deck. Accuracy locked.',
    'Whiteboard wiped, ego intact, founder cried. ChaosFactor minimized.',
    'Big O of one, charisma of nine. Angle deviation reduced 20%.',
    'Stealth phase passed, hype secured. Modifier: +15% power, +1 vesting cliff.'
  ]
};

const LOSS_FLAVOR = {
  twentyforty: [
    'Fractional token failed retro. Velocity decreased 8%. Try again next quarter.',
    'Tokens blocked by the committee again. Standup ran 90 minutes. Accuracy -10%.',
    "Brother Tillage flagged you 'low engagement.' ChaosFactor +12%, snack budget revoked.",
    'Backlog grew faster than your stack trace. PowerBoost reduced 15%.',
    'The algorithm crashed mid-merge. Synergies lost forever. Angle deviation +15%.'
  ],
  breakout: [
    'Pre-violation issued. KPIs unmet. PowerBoost -12%, severance already printed.',
    'Algorithmic alignment failed. Brick wall intact, you are not. Accuracy -15%.',
    'Ledger scorecard: deep red. Performance bonus revoked. ChaosFactor +18%.',
    'Emergency session requested by Sir Wastrel. Brace yourself. Angle deviation +20%.',
    'Quarterly review tanked. The Devotional unfollowed you. Power penalty applied.'
  ],
  catch: [
    'Yield scattered like unvested stock options. Forgeharvest docked your pay. PowerBoost -10%.',
    'Vastcart livid. Chargeback pending. ChaosFactor +18%, margins wasted.',
    "The Noble Order called you 'logistically developmental.' Accuracy -15%.",
    'Supply chain backed up to the hollows. Angle deviation +20%, manager screaming.',
    'Compliance inspector watching, product on floor. Modifier: shame +25%.'
  ],
  flappy: [
    'Drone clipped a Forgeharvest silo. Insurance claim filed. PowerBoost -15%.',
    'Predictive complaint logged. The committee is furious. ChaosFactor +20%.',
    'Crashed into a Vastcart fulfillment sign. Angle deviation +18%.',
    'Surveillance data: smashed. Trust: zero. Accuracy -12%.',
    "Drone now property of Goodwife Henrietta's tea room. Modifier: PowerBoost -20%."
  ],
  memory: [
    'Ledger locked. Ministry queue: 312 audits ahead of you. Accuracy -15%.',
    'You typed your encrypted wire four times. The Baron laughs. PowerBoost -12%.',
    'Token expired mid-merge. Soul partially escaped. ChaosFactor +20%.',
    'Denial sent to a deactivated email. Angle deviation +18%, morale frozen.',
    "Password 'Quillhaven1!' was already taken. Twice. Modifier: dignity -25%."
  ],
  pong: [
    'Vastcart left a 1-star vendor review. Your margins tank. PowerBoost -15%.',
    'Liability escalated to corporate, then to the Magistrate. ChaosFactor +25%.',
    'Refund granted under duress. Hype in freefall. Accuracy -18%.',
    'The buyer knows the CEO\'s name AND yours now. Angle deviation +20%.',
    'Complaint went viral in the Confraternity chat. Modifier: dignity -30%.'
  ],
  rps: [
    'Down round at half valuation. 3x participating preferred. PowerBoost -22%.',
    'Coastal Shadow ghosted you mid-pitch. Runway eight weeks. ChaosFactor +25%.',
    'You signed the side letter unread. Cap table compromised. Accuracy -20%.',
    'Anti-dilution triggered. Founders\' shares minced. Angle deviation +22%.',
    'Pro-rata rights surrendered. Future you is furious. Modifier: regret +infinity.'
  ],
  tetris: [
    'Synergy leaked to the newsletter before the all-hands. PowerBoost -15%.',
    'Wrongful termination suit filed. Legal billables stacking. ChaosFactor +25%.',
    'Flat structure inverted itself. You now report to your intern. Accuracy -18%.',
    'Severance packages exceeded the remaining runway. Angle deviation +20%.',
    'Hype rating dropped to 1.9. The Devotional laughing. Modifier: hiring -30%.'
  ],
  ttt: [
    "Couldn't reverse a linked list. The Apothecary pretending to take notes. PowerBoost -15%.",
    "You said 'I'd just ask the algorithm' out loud. ChaosFactor +20%.",
    'Whiteboard marker dried up mid-recursion. Accuracy -18%, panic visible.',
    'Interviewer asked about gaps. You mentioned the Contrarian Baron. Angle deviation +22%.',
    'Take-home offered. Six hours unpaid. Modifier: dignity -25%, hope -90%.'
  ],
  tax_shelter_tetris: [
    "The spreadsheet balanced. Sir Wastrel is devastated. Audit risk +25%.",
    "A clean audit trail was detected. Sir Wastrel calls your lack of imagination 'quaint'. Power -12%.",
    "You made a profit. The Committee is launching an emergency investigation. ChaosFactor +20%."
  ],
  stealth_mode: [
    "You were caught having a thought. Stealth mode compromised. Reputation -10%.",
    "Management noticed you were actually working. The mystery is gone. Hype -15%.",
    "Too much productivity. You've been assigned to a 'Special Committee for Alignment'. Accuracy -12%."
  ],
  pivot_roulette: [
    "You landed on 'Physical Goods.' The shame is unbearable. Hype -20%.",
    "The category crashed before you could even update your LinkedIn. Power -15%.",
    "Venture debt triggered. You now report to a mechanical crow. ChaosFactor +25%."
  ]
};

const TOUCH_TOOLTIPS = [
  'Swipe up for power, tap for accuracy',
  'Hold to charge your shot, release to swing',
  'Drag back like a slingshot, let go to drive',
  'Two fingers to aim, one finger to commit',
  'Tap and hold for backspin, swipe for slice'
];

const BOARDROOM_LINES_V2 = [
  { who:'VC Bro',             line:"Your burn rate is concerning. Have you considered firing your customer support team?" },
  { who:'VC Bro',             line:"We're not investors, we're partners. Now sign this 4x liquidation preference real quick." },
  { who:'VC Bro',             line:"Pivot to AI. Pivot to crypto. Pivot to AI crypto. Just pivot before the wire clears." },
  { who:'CFO Karen',          line:"I ran the numbers. The numbers are crying. The numbers want to go home." },
  { who:'CFO Karen',          line:"We can't afford the Christmas party, but we're flying execs to Aspen for 'strategy.'" },
  { who:'CFO Karen',          line:"Cut twenty percent of headcount or twenty percent off my Aspen trip. Your call." },
  { who:'Walmart Buyer',      line:"I'll take 47,000 units. Your margin is now eleven cents. Welcome to Bentonville, partner." },
  { who:'Walmart Buyer',      line:"Be at the Home Office Monday at 7 AM sharp. Wear khakis. Bring receipts." },
  { who:'Walmart Buyer',      line:"Your pricing's cute. Now cut it 30% and add a free unit. We'll consider you." },
  { who:'Tyson Exec',         line:"Vertical integration means we own the chicken, the truck, the road, and your cousin." },
  { who:'Tyson Exec',         line:"Springdale taught us one thing: nobody asks where the nuggets come from twice." },
  { who:'Tyson Exec',         line:"We're not a chicken company. We're a logistics empire that occasionally murders chickens." },
  { who:"Sam Walton's Ghost", line:"Son, in my day we just underpaid people. Why's it so complicated now?" },
  { who:"Sam Walton's Ghost", line:"I drove a beat-up pickup. You drive a Cybertruck. Something's gone real wrong, partner." },
  { who:"Sam Walton's Ghost", line:"Always low prices, always. The 'always low wages' part was supposed to be the quiet part." },
  { who:'Founder',            line:"I'm not in this for the money. I'm in it for the IPO money. Different thing entirely." },
  { who:'Founder',            line:"We're disrupting Bentonville. Our office is in Bentonville. The synergy is intentional." },
  { who:'Founder',            line:"My therapist says I'm a sociopath. My VCs say I'm 'founder material.' Same thing apparently." },
  { who:'Marketing VP',       line:"We're rebranding 'mass layoff' as 'organizational rightsizing for stakeholder velocity acceleration.'" },
  { who:'Marketing VP',       line:"The campaign tested well in Fayetteville focus groups. Mostly because we paid them in chicken." },
  { who:'Marketing VP',       line:"We need a TikTok strategy, a podcast, and a Super Bowl ad. Budget? Aspirational." },
  { who:'Tech Lead',          line:"The microservices are fine. The monolith is fine. The intern who pushed to main is not." },
  { who:'Tech Lead',          line:"We can ship it Friday or we can ship it correctly. Pick one. Spoiler: it's Friday." },
  { who:'Tech Lead',          line:"I told them the migration would take six months. They scheduled it for six days." },
  { who:'HR Director',        line:"We don't call them layoffs anymore. We call them 'graduations from the company family.'" },
  { who:'HR Director',        line:"Your concerns are valid, important, and unfortunately, not actionable at this time." },
  { who:'HR Director',        line:"Per the new policy, unlimited PTO means unlimited guilt. Effective immediately and retroactively." },
  { who:'Burnt-Out IC',       line:"I haven't slept since the vesting cliff. My standup is just the sound of crying now." },
  { who:'Burnt-Out IC',       line:"They gave me equity instead of a raise. I tried to buy groceries with it. Didn't work." },
  { who:'Burnt-Out IC',       line:"I'm not quiet quitting. I'm whisper screaming. There's a difference. Probably. I think." }
];

function pickAnnouncerQuip(id, worldId) {
  const arr = QUIPS[id]; if (!arr) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickFlavor(id, won) {
  const pool = (won ? WIN_FLAVOR : LOSS_FLAVOR)[id];
  if (!pool || !pool.length) {
    return won
      ? 'Stakeholders are cautiously thrilled. Modifier package approved.'
      : 'Leadership called this a learning moment and cut the snack budget.';
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildModifierPopupText(perf) {
  const parts = [];
  if (perf.angleDeviation) parts.push((perf.angleDeviation > 0 ? '+' : '') + perf.angleDeviation.toFixed(0) + '° aim');
  if (perf.powerBoost) parts.push((perf.powerBoost > 0 ? '+' : '') + (perf.powerBoost * 100).toFixed(0) + '% power');
  if (perf.chaosFactor > 0.3) parts.push('chaos rising');
  return parts.join(' · ');
}

function pickTouchTooltip() {
  return TOUCH_TOOLTIPS[Math.floor(Math.random() * TOUCH_TOOLTIPS.length)];
}

function formatBoardroomLine(entry) {
  if (!entry) return 'Narrator: The boardroom is silent.';
  if (typeof entry === 'string') return entry;
  return `${entry.who}: ${entry.line}`;
}
