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
    "Chargeback inbound! Deflected harder than a Vastcart buyer!",
    "Miss this rally and legal says thou art, quote, 'cooked.'" // HUMOR-SHARPEN
  ],
  breakout: [
    "Every brick is a clinical delay. Miss one and the Apothecary denies the claim.",
    "Look at that paddle work — deflecting liability like a true synergy committee!",
    "Each brick is somebody's prior auth. No pressure. Enormous pressure." // HUMOR-SHARPEN
  ],
  catch: [
    "Forgeharvest shift change, and we're down a sorter. Catch the yield!",
    "Grabbing throughput like a baron spotting un-taxed revenue. Smooth!",
    "Drop three nuggets and thou shalt be restructured into a learning." // HUMOR-SHARPEN
  ],
  flappy: [
    "Lord Buzzwick's drone weaving through Quillhaven airspace like rent's due.",
    "Folks, that mechanical crow is flying lower than employee morale.",
    "The crow sees all. Mostly it sees thee about to hit that pipe." // HUMOR-SHARPEN
  ],
  memory: [
    "Magistrate Ledger demands your pre-violation forms, your ledger, AND your dignity.",
    "Matching encrypted wires faster than the Contrarian Baron can un-send them!",
    "Forget one password and the Ministry forgets thy severance." // HUMOR-SHARPEN
  ],
  rps: [
    "Term sheet showdown! Rock crushes valuation, paper covers NDAs, scissors cut equity.",
    "This founder's been pivoting since the dot-com era. Watch the hands close.",
    "He has thrown 'rock' at every board meeting since 2019. Adapt." // HUMOR-SHARPEN
  ],
  tetris: [
    "Reorg incoming! Stack those fractional assets tight or it's a securities violation.",
    "Look at that L-block synergy drop right into Logistics. Clean cut, beautiful!",
    "Leave one gap and that gap becomes a whole department. With a director." // HUMOR-SHARPEN
  ],
  ttt: [
    "Bespoke algorithmic round, and our candidate's drawing X's like they own the cap table.",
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
    "Every block is a potential deduction. Don't let the tax office see the synergy!",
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
/** The ball did what it was asked to. */
const SHAPED_LINES = [
  'The ball bent for thee. The org chart never did.',
  'Thou called it, and it happened. Legal would like a word.',
  'It curved like the growth forecast, but it came back.',
  'Shaped on purpose. The Committee had it down as weather.',
  'A ball that listens. HR asks what thou pay it.',
  'Bent to thy will. The roadmap is next.',
];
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

/** After a cabinet was passed. What it changes is said elsewhere, in numbers that are true. */
const WIN_FLAVOR = {
  twentyforty: [
    'You consolidated the synergies. Nobody can say which ones.',
    'Tokens merged, Brother Tillage pleased. Velocity unlocked.',
    'Tickets merged, and the Apothecary is pleased.',
    'You merged the dirt and a Series A on the same day.',
    'The committee ran under five minutes for once.'
  ],
  tax_shelter_tetris: [
    "The audit was successfully deferred. Sir Wastrel awards you a commemorative lead spoon.",
    "Losses stacked, liabilities flattened. You are legally a nonprofit today.",
    "Sir Wastrel is weeping with joy. Your structural incompetence is a work of art."
  ],
  stealth_mode: [
    "You appeared perfectly occupied. The board is impressed by your 'deep focus'.",
    "Stealth maintained. The VCs think you're working on a 'stealth unicorn'.",
    "Matched the vibes, missed the work. Brother Idleworth is proud."
  ],
  pivot_roulette: [
    "You landed on 'AI-Powered Napkins.' Valuation up 400%!",
    "The pivot succeeded. The board has already forgotten what you were doing yesterday.",
    "Successful category jump. You are now a leader in 'Bespoke Spoon Logistics'."
  ],
  breakout: [
    'All metrics shattered. Sir Wastrel approves. Hold the applause.',
    'You broke through the glass ceiling AND the compliance wall.',
    'Algorithmic alignment achieved. It is as tight as your NDA.',
    'Performance review: exceeds expectations. The expectations have been raised.',
    'Brick by brick, you dismantled the roadmap.'
  ],
  catch: [
    'Throughput survived. Forgeharvest wrote a recommendation.',
    'The yield is caught, the logistics queue is clear.',
    "You caught 'em like Vastcart catches vendor margins.",
    'Olympic reflexes. The executive lounge calls it synergy and takes the credit.',
    'Throughput Employee of the Month. The prize is more throughput.'
  ],
  flappy: [
    'Observation complete! Buzzwick rated you five stars.',
    'Quillhaven airspace conquered. No pre-violations logged.',
    'You flapped past three power lines and a Forgeharvest plant.',
    'Mechanical crow of the hour. Tip: $2.13.',
    'Successful surveillance drop. The lens approved your form.'
  ],
  memory: [
    'All encrypted wires matched. Coastal Shadow is shocked.',
    'Magistrate Ledger satisfied, audit defeated, soul partially intact.',
    "You remembered your stealth narrative before the rotation.",
    'Ledger finally unlocked, sanity restored.',
    'The bespoke algorithm actually worked today. The board suspects a miracle.'
  ],
  pong: [
    'The grievance has been escalated to the Apothecary.',
    'Chargeback denied with a smile.',
    'You held the supply chain at 47 minutes. Vastcart rage-quit.',
    "Audit result: 'helpful and respectful.' Lies, but they are filed.",
    'Liability deflected to a subsidiary shell company.'
  ],
  rps: [
    'Term sheet signed. 2x liquidation preference. Dignity -50%.',
    'You out-negotiated Coastal Shadow Holdings. They call it a learning round.',
    'Anti-dilution clause crushed. The lawyers are billing for the silence.',
    'Down round avoided. Cap table unbloodied.',
    'The Confraternity blinked first. Shocking.'
  ],
  tetris: [
    'Flawless synergy. Three layers flattened, no wrongful termination suits.',
    'Middle management vaporized cleanly. The reorg is complete.',
    'L-block dropped on the org chart: perfect fit.',
    'Org chart now resembles a pyramid scheme. Ethics -infinity.',
    'T-shaped reorg complete. Synergy unlocked.'
  ],
  ttt: [
    'Three in a row before they finished the pitch. Funded.',
    'You inverted the binary tree AND the stealth deck.',
    'Whiteboard wiped, ego intact, founder cried.',
    'Big O of one, charisma of nine.',
    'Stealth phase passed, hype secured. Plus one vesting cliff.'
  ]
};

const LOSS_FLAVOR = {
  twentyforty: [
    'Fractional token failed retro. Try again next quarter.',
    'Tokens blocked by the committee again. Standup ran 90 minutes.',
    "Brother Tillage flagged you 'low engagement.' Snack budget revoked.",
    'Backlog grew faster than your stack trace.',
    'The algorithm crashed mid-merge. Synergies lost forever.'
  ],
  breakout: [
    'Pre-violation issued. KPIs unmet. Severance already printed.',
    'Algorithmic alignment failed. Brick wall intact, you are not.',
    'Ledger scorecard: deep red. Performance bonus revoked.',
    'Emergency session requested by Sir Wastrel. Brace yourself.',
    'Quarterly review tanked. The Devotional unfollowed you.'
  ],
  catch: [
    'Yield scattered like unvested stock options.',
    'Vastcart livid. Chargeback pending, margins wasted.',
    "The Noble Order called you 'logistically developmental.'",
    'Supply chain backed up to the hollows. Three vice presidents are screaming.',
    'Compliance inspector watching, product on floor. Shame +25%.'
  ],
  flappy: [
    'Drone clipped a Forgeharvest silo. Insurance claim filed.',
    'Predictive complaint logged. The committee is furious.',
    'Crashed into a Vastcart fulfillment sign.',
    'Surveillance data: smashed. Trust: zero.',
    "Drone now property of Goodwife Henrietta's tea room."
  ],
  memory: [
    'Ledger locked. Ministry queue: 312 audits ahead of you.',
    'You typed your encrypted wire four times. The Baron laughs.',
    'Token expired mid-merge. Soul partially escaped.',
    'Denial sent to a deactivated email. Morale frozen.',
    "Password 'Quillhaven1!' was already taken. Twice."
  ],
  pong: [
    'Vastcart left a 1-star vendor review. Your margins tank.',
    'Liability escalated to corporate, then to the Magistrate.',
    'Refund granted under duress. Hype in freefall.',
    'The buyer knows the CEO\'s name AND yours now.',
    'Complaint went viral in the Confraternity chat. Dignity -30%.'
  ],
  rps: [
    'Down round at half valuation. 3x participating preferred.',
    'Coastal Shadow ghosted you mid-pitch. The fog machine kept running.',
    'You signed the side letter unread. Cap table compromised.',
    'Anti-dilution triggered. Founders\' shares minced.',
    'Pro-rata rights surrendered. Future you is furious. Regret +infinity.'
  ],
  tetris: [
    'Synergy leaked to the newsletter before the all-hands.',
    'Wrongful termination suit filed. Legal billables stacking.',
    'Flat structure inverted itself. You now report to your intern.',
    'Severance packages exceeded the remaining runway.',
    'Newsletter rating dropped to 1.9. The Devotional is laughing.'
  ],
  ttt: [
    "Couldn't reverse a linked list. The Apothecary is pretending to take notes.",
    "You said 'I'd just ask the algorithm' out loud.",
    'Whiteboard marker dried up mid-recursion. Panic visible.',
    'Interviewer asked about gaps. You mentioned the Contrarian Baron.',
    'Take-home offered. Six hours unpaid. Hope -90%.'
  ],
  tax_shelter_tetris: [
    "The spreadsheet balanced. Sir Wastrel is devastated.",
    "A clean audit trail was detected. Sir Wastrel calls your lack of imagination 'quaint'.",
    "You made a profit. The Committee is launching an emergency investigation."
  ],
  stealth_mode: [
    "You were caught having a thought. Stealth mode compromised.",
    "Management noticed you were actually working. The mystery is gone.",
    "Too much productivity. You've been assigned to a 'Special Committee for Alignment'."
  ],
  pivot_roulette: [
    "You landed on 'Physical Goods.' The shame is unbearable.",
    "The category crashed before you could even update your profile page.",
    "The lenders are circling. You now report to a mechanical crow."
  ]
};

const BOARDROOM_LINES_V2 = [
  { who:'VC Bro',             line:"Your burn rate is concerning. Have you considered firing your customer support team?" },
  { who:'VC Bro',             line:"We're not investors, we're partners. Now sign this 4x liquidation preference real quick." },
  { who:'VC Bro',             line:"Pivot to AI. Pivot to crypto. Pivot to AI crypto. Just pivot before the wire clears." },
  { who:'CFO Karen',          line:"I ran the numbers. The numbers are crying. The numbers want to go home." },
  { who:'CFO Karen',          line:"We can't afford the Christmas party, but we're flying execs to the Western Sun-Coast lodges for 'strategy.'" },
  { who:'CFO Karen',          line:"Cut twenty percent of headcount or twenty percent off my lodge retreat. Your call." },
  { who:'Vastcart Buyer',     line:"I'll take 47,000 units. Your margin is now eleven cents. Welcome to Quillhaven, partner." },
  { who:'Vastcart Buyer',     line:"Be at the Home Office Monday at 7 AM sharp. Wear khakis. Bring receipts." },
  { who:'Vastcart Buyer',     line:"Your pricing's cute. Now cut it 30% and add a free unit. We'll consider you." },
  { who:'Forgeharvest Exec',  line:"Vertical integration means we own the chicken, the truck, the road, and your cousin." },
  { who:'Forgeharvest Exec',  line:"The Flats taught us one thing: nobody asks where the nuggets come from twice." },
  { who:'Forgeharvest Exec',  line:"We're not a chicken company. We're a logistics empire that occasionally murders chickens." },
  { who:'Old Man Vastcart',   line:"Son, in my day we just underpaid people. Why's it so complicated now?" },
  { who:'Old Man Vastcart',   line:"I drove a beat-up pickup. You drive a touchscreen with a trunk. Something's gone real wrong, partner." },
  { who:'Old Man Vastcart',   line:"Cheaper every day. The 'cheaper wages' part was supposed to be the quiet part." },
  { who:'Founder',            line:"I'm not in this for the money. I'm in it for the IPO money. Different thing entirely." },
  { who:'Founder',            line:"We're disrupting Quillhaven. Our office is in Quillhaven. The synergy is intentional." },
  { who:'Founder',            line:"My therapist says I'm a sociopath. My VCs say I'm 'founder material.' Same thing apparently." },
  { who:'Marketing VP',       line:"We're rebranding 'mass layoff' as 'organizational rightsizing for stakeholder velocity acceleration.'" },
  { who:'Marketing VP',       line:"The campaign tested well in Thistlebottom Crossing. Mostly because we paid them in chicken." },
  { who:'Marketing VP',       line:"We need a short-video strategy, a podcast, and a halftime ad. Budget? Aspirational." },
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

function formatBoardroomLine(entry) {
  if (!entry) return 'Narrator: The boardroom is silent.';
  if (typeof entry === 'string') return entry;
  return `${entry.who}: ${entry.line}`;
}
