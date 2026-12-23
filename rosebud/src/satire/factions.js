// SkyDisorder — The eleven factions of Quillhaven: who they are and what they say.

// PHASE 4 — THE LEDGER OF QUILLHAVEN & CANON
// CS-4 KEYSTONE — faction keys FROZEN from this point forward.
// Every downstream prompt (GP, GPT, CS-5 onward) must use these
// exact 11 strings. Do not rename them.
// FROZEN KEY LIST:
//   Vastcart | Forgeharvest | MechanicalCrow | CoastalShadow
//   FarmableFractions | PredictiveCompliance | AlgorithmicApprovals
//   CursorSpectacles | MigratoryFounders | NativeHollows
//   CommitteeUnnecessarySynergy
// Standing bands: -100..100 mapped to named tiers
const STANDING_BANDS = [
  { min: -100, max: -60, name: 'Blood Feud'  },
  { min:  -59, max: -25, name: 'Frosty'      },
  { min:  -24, max:  24, name: 'Neutral'     },
  { min:   25, max:  59, name: 'Warm'        },
  { min:   60, max: 100, name: 'Patron'      }
];

// The threshold below which a faction collapse triggers the pivot crisis
const COLLAPSE_THRESHOLD = -60;

// Canonical faction display data keyed by the 11 frozen keys
const FACTIONS = {
  Vastcart: {
    name: "The Most Serene Company of Vastcart & Sons",
    short: "Vastcart",
    color: "#1a4d8f",
    description: "The retail empire. Scale at all costs.",
    likes: "consistency, volume, compliance",
    dislikes: "artisanal thinking, transparency"
  },
  Forgeharvest: {
    name: "The Noble Order of Forgeharvest Provisions",
    short: "Forgeharvest",
    color: "#8f3a1a",
    description: "The food-processing empire.",
    likes: "throughput, efficiency",
    dislikes: "transparency, slow players"
  },
  MechanicalCrow: {
    name: "Lord Buzzwick's Mechanical Crow Syndicate",
    short: "Mechanical Crow",
    color: "#2a2a3a",
    description: "Drone-tech surveillance.",
    likes: "compliance, surveillance",
    dislikes: "ethics, civil liberties"
  },
  CoastalShadow: {
    name: "Coastal Shadow Holdings",
    short: "Coastal Shadow",
    color: "#1a1a2e",
    description: "His Eminence the Contrarian Baron's vehicle.",
    likes: "contrarianism, secrecy",
    dislikes: "consensus, transparency"
  },
  FarmableFractions: {
    name: "The Solemn Order of Farmable Fractions",
    short: "Farmable Fractions",
    color: "#5a8f3a",
    description: "Brother Tillage's farmland-tokenization concern.",
    likes: "agricultural metaphors, dirt",
    dislikes: "urban thinking, audits"
  },
  PredictiveCompliance: {
    name: "The Ordinanced Ministry of Predictive Compliance",
    short: "Predictive Compliance",
    color: "#4a4a5a",
    description: "Magistrate Ledger's govtech-AI concern.",
    likes: "process, prediction",
    dislikes: "exceptions, journalism"
  },
  AlgorithmicApprovals: {
    name: "The Bespoke Apothecary of Algorithmic Approvals",
    short: "Algorithmic Approvals",
    color: "#8f8f3a",
    description: "The AI-prior-auth medtech.",
    likes: "high denial rates, ambiguity",
    dislikes: "patient advocacy, doctors"
  },
  CursorSpectacles: {
    name: "The Lone Hooded Figure with a Single Pair of Cursor Spectacles",
    short: "Cursor Spectacles",
    color: "#5d3a8f",
    description: "The hype-startup accelerator and its LARPers.",
    likes: "hype, energy, networking",
    dislikes: "skepticism, day jobs"
  },
  MigratoryFounders: {
    name: "The Migratory Founders' Confraternity",
    short: "Migratory Founders",
    color: "#8f5d3a",
    description: "Transplant founders. Infinite runway. No office.",
    likes: "vagueness, infinite runway",
    dislikes: "deadlines, delivery, specifics"
  },
  NativeHollows: {
    name: "Goodwife Henrietta's Coalition of the Native Hollows",
    short: "Native Hollows",
    color: "#3a8f5d",
    description: "The local skeptics and small business owners.",
    likes: "honesty, durability, kindness",
    dislikes: "performative founders, transplants"
  },
  CommitteeUnnecessarySynergy: {
    name: "The Committee for Unnecessary Synergy",
    short: "Committee",
    color: "#3a8f8f",
    description: "Sir Wastrel's tax-shelter and loss-harvesting network. Also runs the spoon programme.",
    likes: "elaborate losses, K-1s, spoon ceremonies",
    dislikes: "actual revenue, IRS attention, brevity"
  }
};

// Asymmetric conflict matrix — depth-1 ripple only (noRipple guard in adjustStanding).
// Helping ROW shifts COLUMN by factor × delta.
const FACTION_CONFLICTS = {
  Vastcart:               { Forgeharvest: 0.4, NativeHollows: -0.6, CursorSpectacles: 0.2, MigratoryFounders: -0.3 },
  Forgeharvest:           { Vastcart: 0.4, NativeHollows: -0.5, AlgorithmicApprovals: 0.3, FarmableFractions: -0.3 },
  MechanicalCrow:         { NativeHollows: -0.8, PredictiveCompliance: 0.6, CoastalShadow: 0.4, CursorSpectacles: 0.2 },
  CoastalShadow:          { CursorSpectacles: -0.5, PredictiveCompliance: 0.3, MigratoryFounders: 0.3 },
  FarmableFractions:      { NativeHollows: 0.3, Forgeharvest: -0.3, AlgorithmicApprovals: -0.2 },
  PredictiveCompliance:   { MechanicalCrow: 0.6, CoastalShadow: 0.3, NativeHollows: -0.6, AlgorithmicApprovals: 0.3 },
  AlgorithmicApprovals:   { Forgeharvest: 0.3, PredictiveCompliance: 0.3, NativeHollows: -0.5, FarmableFractions: -0.2 },
  CursorSpectacles:       { CoastalShadow: -0.4, MigratoryFounders: 0.5, NativeHollows: -0.5 },
  MigratoryFounders:      { CursorSpectacles: 0.5, NativeHollows: -0.6, CommitteeUnnecessarySynergy: 0.3 },
  NativeHollows:          { Vastcart: -0.4, Forgeharvest: -0.3, CursorSpectacles: -0.5, MigratoryFounders: -0.6, MechanicalCrow: -0.7, PredictiveCompliance: -0.4, AlgorithmicApprovals: -0.4, CoastalShadow: -0.3 },
  CommitteeUnnecessarySynergy: { MigratoryFounders: 0.4, PredictiveCompliance: 0.2, NativeHollows: -0.2 }
};

const DIALOGUE_POOLS = {
  brotherIdleworth: {
    intro: [
      "Brother Idleworth whispers: \"One does not speak of the stealth... the stealth speaks through silence... and my parents' guest house.\"",
      "Brother Idleworth: \"I am pre-launch. The launch is... spiritually imminent.\"",
      "Brother Idleworth: \"My co-founder and I haven't spoken in four months. This is the discipline. Also he blocked me.\"",
      "Brother Idleworth: \"Our product is still in stealth, though the landlord hath seen most of it through the window.\"",
      "Brother Idleworth: \"I founded this company to escape meetings. We now only make meetings.\"",
      "Brother Idleworth: \"The deck is complete. The product remains in a more conceptual condition.\""
    ],
    smalltalk: [
      "Brother Idleworth: \"I cannot say what we are building. I can only say it will be huge. And probably not real.\"",
      "Brother Idleworth: \"My parents are extraordinarily supportive. They ask every Sunday when I'm moving out. I call it love.\"",
      "Brother Idleworth: \"We are pre-revenue, pre-product, and, if counsel is correct, slightly pre-permitted.\"",
      "Brother Idleworth: \"I have replaced deadlines with moon phases. The team hates this.\"",
      "Brother Idleworth: \"The fewer specifics I provide, the more spiritual the company becomes.\"",
      "Brother Idleworth: \"Our cap table is tidy. Our purpose is less so.\"",
      "Brother Idleworth: \"We took venture debt because equity felt emotionally invasive. Debt, at least, is honest about wanting blood.\"",
      "Brother Idleworth: \"I told the lender we were still in stealth. He said stealth accrues interest.\"",
      "Brother Idleworth: \"The runway report says eighteen months. The bank says two quarters. I find spreadsheets so judgmental.\"",
      "Brother Idleworth: \"We are pre-profit, pre-liquidity, and now, apparently, post-negotiation.\""
    ],
    vulnerability: [
      "Brother Idleworth, quietly: \"...sometimes I miss having a performance review.\"",
      "Brother Idleworth, after three ales: \"I left a six-figure job for this. My dad still thinks I'm 'figuring things out.'\"",
      "Brother Idleworth, staring into the fog: \"...I tell everyone we're in stealth. Truthfully, I do not know how to emerge from it.\"",
      "Brother Idleworth: \"...If this fails, I shall have to become a person with a résumé. I dread that more than death.\""
    ]
  },
  sirWastrel: {
    intro: [
      "Sir Wastrel: \"I own nine concerns. All of them lose money. Beautifully. Artistically.\"",
      "Sir Wastrel: \"My alpacas have sold exactly two units in seven years. The losses are generational.\"",
      "Sir Wastrel: \"Revenue is vulgar. A refined enterprise aspires to deduction.\"",
      "Sir Wastrel: \"I commissioned a sculpture of my last write-off. It lacked ambition.\""
    ],
    pitching: [
      "Sir Wastrel: \"I'm raising capital for my film concern. The film will lose money. This is the business plan. It's working.\"",
      "Sir Wastrel: \"I seek patrons for a startup whose sole output is elegant disappointment.\"",
      "Sir Wastrel: \"This venture monetizes absence. The numbers are dreadful. You can see why I adore it.\"",
      "Sir Wastrel: \"Our debt is short-term, our delusion is long-term, and our governance is decorative. We are oversubscribed.\"",
      "Sir Wastrel: \"I have secured a bridge note against a company that remains, in every meaningful sense, a rumor.\"",
      "Sir Wastrel: \"The lender described our cap table as 'lively.' I choose to hear that as praise.\"",
      "Sir Wastrel: \"Quarterly interest is merely rent paid to the future for arriving too soon.\""
    ],
    vulnerability: [
      "Sir Wastrel, quietly: \"My father said the alpacas were his proudest achievement. I still don't know if he meant the alpacas or the tax write-off.\"",
      "Sir Wastrel: \"...There are moments when I suspect I have confused taste with grief.\"",
      "Sir Wastrel, swirling something expensive: \"...If one loses magnificently for long enough, one begins to fear a modest success.\""
    ]
  },
  // GP-1 additions
  greatPioneer: {
    intro: [
      "The Pioneer: \"I built all this with my own two hands. Well, these hands, and a modest eight-figure inheritance I never mention.\"",
      "The Pioneer: \"Nobody handed me anything. Except the company. And the house. And the introductions. Anyway: grit.\"",
      "The Pioneer: \"I am a self-made titan of the fairway. My caddy is an independent contractor.\"",
      "The Pioneer: \"They say privilege helps. I say grit. Grit and an airtight trust fund.\""
    ],
    smalltalk: [
      "The Pioneer: \"Back in my day we didn't HAVE bootstraps, so we had the family cobbler forge us some.\"",
      "The Pioneer: \"I summered in hardship. Character-building. The yacht had only one deck.\"",
      "The Pioneer: \"You must embrace the grind. Have you tried simply buying more capital?\"",
      "The Pioneer: \"My father warned me about people who need paychecks. Unfocused.\"",
      "The Pioneer: \"The secret to discipline is simple: outsource discomfort and call it character.\"",
      "The Pioneer: \"I rise at four each morning to review the labor of people with fewer options.\"",
      "The Pioneer: \"Nothing sharpens grit like being gently insulated from consequence.\""
    ],
    whenChallenged: [
      "The Pioneer: \"Are you implying I had ADVANTAGES? Sir, I had a VISION, and a trust that merely de-risked the vision.\"",
      "The Pioneer: \"I pulled myself up by bootstraps my father's bootmaker installed. Self-made, fundamentally.\"",
      "The Pioneer: \"Do not speak to me of privilege! I had to wait three entire days for my Series A to clear.\"",
      "The Pioneer: \"I earned this. Every inherited penny of it.\"",
      "The Pioneer: \"Debt is a discipline tool. One simply points it at the future and calls oneself hungry.\"",
      "The Pioneer: \"A bridge loan builds character, provided one is not the bridge.\"",
      "The Pioneer: \"If your note matures before your product, that is merely the market asking sharper questions.\"",
      "The Pioneer: \"Liquidity pressure is excellent for morale. The staff become positively aerodynamic.\""
    ],
    vulnerability: [
      "The Pioneer, quietly: \"...Sometimes I look at my own hands and wonder what a shovel actually feels like. (pause) Bah! A shovel is just a low-margin lever.\"",
      "The Pioneer, quietly: \"...I have never actually failed. It is quietly terrifying. What if I am just a passenger?\"",
      "The Pioneer, quietly: \"...My therapist suggested my 'grit' is just generational wealth wearing a half-zip fleece.\"",
      "The Pioneer, quietly: \"...If the trust fund freezes, who am I? A man with mere opinions!\""
    ],
    reactionToPlayerSuccess: [
      "The Pioneer: \"You succeeded through merit? How gauche. In my day we succeeded through merit AND a board seat we were born holding.\"",
      "The Pioneer: \"Hah! A lucky swing. Let us see how you handle a market downturn and a frozen trust account.\"",
      "The Pioneer: \"Impressive. I shall buy the company that makes your golf clubs and raise the prices.\"",
      "The Pioneer: \"Good form. I am claiming credit for mentoring you.\""
    ],
    exitLines: [
      "The Pioneer: \"I must away. The self-made-man documentary crew needs my approval on the bootstrap re-enactment.\"",
      "The Pioneer: \"The self-made titan documentary crew awaits my heroic silhouette.\"",
      "The Pioneer: \"I go now to advise the poor on the virtues of waking up at 4 AM.\"",
      "The Pioneer: \"Pardon me, I must go complain about estate taxes.\""
    ]
  },
  youngMasterReginald: {
    intro: [
      "Young Master Reginald: \"Greetings! Uncle put me in charge of synergy, alignment, and ordering the matcha!\"",
      "Young Master Reginald: \"I am the Chief Vibes Officer! It is a very real title with a very real salary!\"",
      "Young Master Reginald: \"Uncle says I am 'developmental.' I think that means I am growing!\"",
      "Young Master Reginald: \"Hello! I am here to disrupt the paradigm, whatever that means!\""
    ],
    smalltalk: [
      "Young Master Reginald: \"I asked the developers if they could just code faster. They wept. I assume from gratitude!\"",
      "Young Master Reginald: \"We are pivoting to a four-day weekend! Uncle does not know yet!\"",
      "Young Master Reginald: \"My greatest synergy this week was combining the beanbags with the espresso machine.\"",
      "Young Master Reginald: \"I read a book on leadership. Well, the summary. Well, a TikTok about the summary.\"",
      "Young Master Reginald: \"The lender brought pastries to the board meeting. Is that what due diligence means?\"",
      "Young Master Reginald: \"Uncle says bridge financing is normal. Why then did Karen sigh like a church organ?\"",
      "Young Master Reginald: \"I offered to repay the note with merch. Legal made a face I had not seen before.\"",
      "Young Master Reginald: \"Our cash position is 'complex,' which I gather is executive for 'please stop ordering cushions.'\""
    ],
    whenChallenged: [
      "Young Master Reginald: \"My title is entirely earned. I took a weekend course in Vibrational Leadership.\"",
      "Young Master Reginald: \"Uncle says if I break anything else, he will send me to business school!\"",
      "Young Master Reginald: \"You doubt my value? I organized the mandatory fun Friday. Everyone smiled. Mandatorily.\"",
      "Young Master Reginald: \"I will have you know I successfully forwarded an email today!\"",
      "Young Master Reginald: \"I bring strategic warmth to the room. Also pastries. Mostly pastries.\"",
      "Young Master Reginald: \"A title is merely a promise management made to itself.\"",
      "Young Master Reginald: \"If morale mattered not, why then hath Uncle funded the kombucha budget?\""
    ],
    vulnerability: [
      "Young Master Reginald, dropping the smile: \"...Does Uncle actually want me here? Or am I just a tax write-off disguised as a nephew? (pause) Anyway, who wants kombucha!\"",
      "Young Master Reginald, looking lost: \"...The engineers stop talking when I walk into the room. I don't think it's out of respect.\"",
      "Young Master Reginald, whispering: \"...I tried to do real work yesterday. I just broke the staging environment.\"",
      "Young Master Reginald, sighing: \"...Sometimes I think my only real skill is choosing the catering.\""
    ],
    reactionToPlayerSuccess: [
      "Young Master Reginald: \"Incredible metric velocity! I don't know what that means but I am clapping!\"",
      "Young Master Reginald: \"You hit the ball into the designated hole! Maximum synergy!\"",
      "Young Master Reginald: \"Uncle will be so pleased! I am putting this in my weekly updates!\"",
      "Young Master Reginald: \"A triumph of vibes over physics!\""
    ],
    exitLines: [
      "Young Master Reginald: \"I must dash! The beanbags in the ideation pod require fluffing.\"",
      "Young Master Reginald: \"I go to schedule a meeting about the previous meeting!\"",
      "Young Master Reginald: \"Farewell! I must go practice my active listening face.\"",
      "Young Master Reginald: \"The matcha delivery has arrived. Crisis averted!\""
    ]
  },
  brotherHustleworth: {
    intro: [
      "Brother Hustleworth: \"Rise before the sun! Monetize the dawn! Rent out your mattress while you work standing up!\"",
      "Brother Hustleworth: \"You are playing golf while I am trading futures on the fairway grass.\"",
      "Brother Hustleworth: \"I am a founder. I am an investor. I am a lifestyle brand. I am exhausted.\"",
      "Brother Hustleworth: \"Welcome to the grindset. Entrance fee is $997 for my masterclass.\""
    ],
    smalltalk: [
      "Brother Hustleworth: \"If you aren't listening to an audiobook on 3x speed during your backswing, you are losing.\"",
      "Brother Hustleworth: \"I own the apartment you sleep in. I bought it while you were dreaming.\"",
      "Brother Hustleworth: \"Every breath is an opportunity for arbitrage.\"",
      "Brother Hustleworth: \"I optimize my meals by eating them in pill form while yelling at interns.\"",
      "Brother Hustleworth: \"My morning routine now contains fourteen steps and not one human feeling.\"",
      "Brother Hustleworth: \"Cash flow is a mindset. Sleep is a rumor.\"",
      "Brother Hustleworth: \"If a tenant complains in the night and no investor hears it, hath value not still been extracted?\""
    ],
    whenChallenged: [
      "Brother Hustleworth: \"You mock the grind, yet you pay rent. To me. Because I bought your building while you slept.\"",
      "Brother Hustleworth: \"My course is not a scam! It is a high-ticket networking opportunity!\"",
      "Brother Hustleworth: \"You lack the mindset! Your aura is strictly W-2!\"",
      "Brother Hustleworth: \"I have 400 doors. You have a putter. Do not speak to me of strategy.\""
    ],
    vulnerability: [
      "Brother Hustleworth, twitching: \"...I haven't slept a full night since 2018. My blood is mostly espresso and anxiety. (pause) Keep grinding!\"",
      "Brother Hustleworth, staring into the distance: \"...I own 400 doors, but I don't feel at home behind any of them.\"",
      "Brother Hustleworth, quietly: \"...If I stop posting inspirational quotes, the silence is deafening.\"",
      "Brother Hustleworth, rubbing his temples: \"...I think my audience hates me. I think I hate me.\"",
      "Brother Hustleworth: \"...I took out a bridge loan to pay for the private jet lease. The irony is not lost on me, but the jet is very fast.\"",
      "Brother Hustleworth: \"...Sometimes I wish I was just a tenant. Just for an hour. To know what it feels like to have a ceiling that doesn't belong to me.\"",
      "Brother Hustleworth, whispering: \"...If the course sales dip, I'm just a man in a rented suit. And the suit is starting to itch.\""
    ],
    reactionToPlayerSuccess: [
      "Brother Hustleworth: \"A good drive. But did you monetize the kinetic energy? No? Amateur.\"",
      "Brother Hustleworth: \"You made the shot, but missed the content opportunity. Where is the ring light?\"",
      "Brother Hustleworth: \"Impressive output. You should buy my platinum tier course on scaling that output.\"",
      "Brother Hustleworth: \"Success is just failure that hasn't been audited yet.\""
    ],
    exitLines: [
      "Brother Hustleworth: \"I leave you now to film a podcast in a rented sports car.\"",
      "Brother Hustleworth: \"The dawn awaits monetizing. Farewell.\"",
      "Brother Hustleworth: \"I must go evict a single mother. It is the grind.\"",
      "Brother Hustleworth: \"Remember: sleep is just death being shy. Stay awake!\""
    ]
  },
  pivotAddict: {
    intro: [
      "The Pivot Addict: \"Forget what we did yesterday. Today, we are the Uber of fractional artisanal goat leasing!\"",
      "The Pivot Addict: \"We burned the old codebase. We rebuild in Rust every Tuesday.\"",
      "The Pivot Addict: \"We are no longer a B2B SaaS. We are a B2C hardware lifestyle cult.\"",
      "The Pivot Addict: \"Our roadmap is just a circle. It implies infinite momentum.\""
    ],
    smalltalk: [
      "The Pivot Addict: \"The old idea was stagnant. The new idea is identical, but the font is purple.\"",
      "The Pivot Addict: \"Investors love agility. I am so agile I have forgotten our core product.\"",
      "The Pivot Addict: \"We fired the marketing team and hired a shaman. Huge CAC reduction.\"",
      "The Pivot Addict: \"If you pivot fast enough, the auditors cannot catch you.\""
    ],
    whenChallenged: [
      "The Pivot Addict: \"It is not a chaotic flail! It is agile course-correction based on vibes!\"",
      "The Pivot Addict: \"You call it indecision. I call it dynamic market responsiveness.\"",
      "The Pivot Addict: \"We are merely iterating! Fifty times a fiscal quarter!\"",
      "The Pivot Addict: \"A roadmap is just a suggestion. We navigate by panic.\""
    ],
    vulnerability: [
      "The Pivot Addict, shuddering: \"...If I stop pivoting, I might have to actually finish a product. I don't know how to do that.\"",
      "The Pivot Addict, wide-eyed: \"...I am terrified of launching. A pivot is a safe harbor of perpetual potential.\"",
      "The Pivot Addict, whispering: \"...My engineers are crying in the stairwell. I think I broke them.\"",
      "The Pivot Addict, looking lost: \"...What if the first idea was actually the best one?\""
    ],
    reactionToPlayerSuccess: [
      "The Pivot Addict: \"You sank the putt! But what if you pivoted and turned the hole into a premium subscription?\"",
      "The Pivot Addict: \"Great shot! Now abandon that strategy and try hitting it backwards!\"",
      "The Pivot Addict: \"You reached the goal. How boring. The journey of the pivot is the true reward.\"",
      "The Pivot Addict: \"Success? Time to burn it down and start over.\"",
      "The Pivot Addict: \"A win! Excellent. We shall now reposition victory as a discovery platform.\"",
      "The Pivot Addict: \"That shot had traction. Naturally we must ruin it with a rebrand.\"",
      "The Pivot Addict: \"Marvelous. The board shall call this proof that our sixth strategy was the first correct one.\"",
      "The Pivot Addict: \"You cleared the quarter! We celebrate by firing the caddy and hiring an AI-powered dog.\"",
      "The Pivot Addict: \"The lender is calling. Quick, pivot to a defensive tech narrative!\"",
      "The Pivot Addict: \"We owe interest. Let us pivot to a business model where debt is considered a growth hack.\""
    ],
    exitLines: [
      "The Pivot Addict: \"Excuse me, I just had an idea involving drones and mayonnaise. The deck must be rewritten!\"",
      "The Pivot Addict: \"I must go. The board needs a new vision by lunch.\"",
      "The Pivot Addict: \"Farewell! I am pivoting to the parking lot.\"",
      "The Pivot Addict: \"I must announce our re-re-re-brand on LinkedIn.\""
    ]
  },
  web3RePivoter: {
    intro: [
      "The Web3 Re-Pivoter: \"We are building an agentic AI that lives on the blockchain in the metaverse. It is completely decentralized. And centralized.\"",
      "The Web3 Re-Pivoter: \"Our smart contracts now hallucinate. It is a feature.\"",
      "The Web3 Re-Pivoter: \"I sold apes, then I sold virtual land, now I sell neural networks. Same Discord server.\"",
      "The Web3 Re-Pivoter: \"We are completely decentralized. Except for the cap table. That is very centralized.\""
    ],
    smalltalk: [
      "The Web3 Re-Pivoter: \"My apes are now intelligent agents. They hallucinate wildly, but the smart contract mandates it.\"",
      "The Web3 Re-Pivoter: \"We are putting LLMs on chain. Why? Because the VCs asked.\"",
      "The Web3 Re-Pivoter: \"The community is engaged. Mostly demanding refunds, but engagement is engagement.\"",
      "The Web3 Re-Pivoter: \"We use zero-knowledge proofs to hide our lack of revenue.\"",
      "The Web3 Re-Pivoter: \"We tokenized the debt. Now 400 strangers in a DAO own thy financial anxiety.\"",
      "The Web3 Re-Pivoter: \"The quarterly interest is paid in a governance token that currently only exists in my mind.\"",
      "The Web3 Re-Pivoter: \"The lender is threatening a margin call on the metaverse warehouse. We are pivoting to a reality-based narrative until the wire clears.\"",
      "The Web3 Re-Pivoter: \"If the note matures before the mainnet launch, we simply fork the treasury. Simple!\"",
      "The Web3 Re-Pivoter: \"Our cap table is on-chain. It's public, but nobody has the gas fees to look at it.\""
    ],
    whenChallenged: [
      "The Web3 Re-Pivoter: \"You don't understand the tech. I don't understand the tech. That's why the valuation is astronomical.\"",
      "The Web3 Re-Pivoter: \"It is not a rug pull! It is a liquidity re-alignment event!\"",
      "The Web3 Re-Pivoter: \"The whitepaper clearly stated that nothing was guaranteed. Especially the product.\"",
      "The Web3 Re-Pivoter: \"You lack vision! The blockchain-AI-metaverse synergy is inevitable!\""
    ],
    vulnerability: [
      "The Web3 Re-Pivoter, wistfully: \"...I miss the days when we just sold JPEGs. It was so much easier to explain to my mother.\"",
      "The Web3 Re-Pivoter, rubbing eyes: \"...I don't know what a neural network actually is. I just import the library.\"",
      "The Web3 Re-Pivoter, shuddering: \"...The Discord server is just people yelling 'wen token'. It haunts my dreams.\"",
      "The Web3 Re-Pivoter, sighing: \"...If the crypto market crashes again, I will have to learn how to code.\""
    ],
    reactionToPlayerSuccess: [
      "The Web3 Re-Pivoter: \"Airdrop this success! Mint it on the ledger! Prompt the chain!\"",
      "The Web3 Re-Pivoter: \"A verified transaction! Your swing is immutable!\"",
      "The Web3 Re-Pivoter: \"Your form is decentralized and highly scalable.\"",
      "The Web3 Re-Pivoter: \"I am generating a derivative NFT collection based on that shot.\""
    ],
    exitLines: [
      "The Web3 Re-Pivoter: \"I must return to Discord. The community has realized we have no product.\"",
      "The Web3 Re-Pivoter: \"Farewell. I have a court date regarding an unregistered security.\"",
      "The Web3 Re-Pivoter: \"I go to prompt the void. And perhaps flee the jurisdiction.\"",
      "The Web3 Re-Pivoter: \"The token generation event awaits. Goodbye.\""
    ]
  }
};

// CS-4/GP-6: spawn rate modifiers referencing frozen ledger keys and game state.
// Base weights sum to 1.0. Rarer archetypes have stronger modifiers.
const ARCHETYPE_SPAWN_RATES = {
  brotherIdleworth:    { base: 0.18, modifier: (s) => (s.ledger?.MigratoryFounders || 0) < 30 ? 1.4 : 1.0 }, // Shows up when the stealth crew ignores you
  sirWastrel:          { base: 0.14, modifier: (s) => s.money > 8000 ? 1.5 : 1.0 },                          // Drawn to excess capital to harvest losses
  greatPioneer:        { base: 0.16, modifier: (s) => s.money < 2000 ? 1.5 : 1.0 },                          // Appears when you are broke to lecture you on grit
  youngMasterReginald: { base: 0.12, modifier: (s) => s.quarter <= 2 ? 1.4 : 1.0 },                          // Appears early in the run before things get too serious
  brotherHustleworth:  { base: 0.16, modifier: (s) => s.hype < 40 ? 1.5 : 1.0 },                             // Detects low aura and tries to sell you a course
  pivotAddict:         { base: 0.14, modifier: (s) => s.consecutiveLosses > 0 ? 1.5 : 1.0 },                 // Smells failure and suggests burning it all down
  web3RePivoter:       { base: 0.10, modifier: (s) => (s.ledger?.CursorSpectacles || 0) > 40 ? 1.6 : 1.0 }   // Rarest; only emerges when the hype ecosystem is thriving
};

// CS-4: LEDGER_FLAVOR_POOLS keyed by the 11 frozen faction keys.
// up/down arrays are expanded by Prompt 17 (GP-7).
const LEDGER_FLAVOR_POOLS = {
  Vastcart: {
    up: [
      "The Most Serene Company hath, by ledger, made a note.",
      "A buyer at the home office hath inscribed thy name.",
      "Thy volume is pleasing unto the algorithms of Bentonville.",
      "An impossible vendor term hath been slightly relaxed in thy favor.",
      "The grand spreadsheet acknowledges thy margin sacrifice.",
      "A regional vice-manager hath smiled upon thy pallet stacking.",
      "Thy logistics yield hath appeased the Serene Shareholders."
    ],
    down: [
      "The Most Serene Company hath, by ledger, made a most unflattering note.",
      "A buyer hath struck thy name from the vendor file.",
      "Thy margins are insufficient. The home office demands restitution.",
      "A chargeback hath been issued for thy spiritual inefficiency.",
      "Thou hast displeased the great retail monolith.",
      "The Serene Company finds thy supply chain lacking in subservience.",
      "A regional director hath frowned upon thy lack of scale."
    ]
  },
  Forgeharvest: {
    up: [
      "The Noble Order of Forgeharvest hath acknowledged thy throughput.",
      "Thy vertical integration brings joy to the processing line.",
      "A shift supervisor hath praised thy meat-and-metal efficiency.",
      "The industrial euphemisms flow favorably in thy direction.",
      "Thy logistical pressures are deemed satisfactory.",
      "The supply chain lords nod at thy raw output.",
      "Throughput is up. Forgeharvest is appeased."
    ],
    down: [
      "Forgeharvest notes thy inefficiency. The notes are not flattering.",
      "The processing line hath stalled, and thy name was whispered as cause.",
      "Thy lack of vertical integration is a logistical embarrassment.",
      "The Noble Order finds thy output spiritually sluggish.",
      "A supply chain disruption bears thy name.",
      "The meat-and-metal empire rejects thy delays.",
      "Thy throughput is offensive to the Order."
    ]
  },
  MechanicalCrow: {
    up: [
      "Lord Buzzwick's drones have begun surveilling thee favourably.",
      "The aerial data extraction finds thy metrics soothing.",
      "A mechanical crow hath landed nearby, observing thy compliance.",
      "Thy frictionless intrusion score is rising.",
      "Lord Buzzwick terms this 'customer intimacy.'",
      "The lenses in the sky focus upon thee with warmth.",
      "Surveillance capitalism hath ruled in thy favor."
    ],
    down: [
      "Lord Buzzwick's crows are watching thee. Not favourably.",
      "The aerial data extraction hath flagged thy anomalies.",
      "A drone hovers too closely. The lens is judging thee.",
      "Thy lack of frictionless metrics angers the Syndicate.",
      "Lord Buzzwick hath deemed thee 'resistant to intimacy.'",
      "The sky hums with mechanical disappointment.",
      "The monitoring grid finds thy behavior suspicious."
    ]
  },
  CoastalShadow: {
    up: [
      "Coastal Shadow Holdings hath, by encrypted wire, expressed cautious esteem.",
      "The Contrarian Baron agrees with thy deeply unpopular position.",
      "A memo of luxury anti-consensus ideology hath praised thy name.",
      "Thy secrecy is recognized as high-status.",
      "An encrypted letter commends thy disregard for the mainstream.",
      "The Shadow Holdings find thy edge suitably sharp.",
      "Thou art fashionable in the darkest of capital circles."
    ],
    down: [
      "The Contrarian Baron hath noted thine existence unfavourably in his private ledger.",
      "Thy position is too mainstream. Coastal Shadow is disgusted.",
      "An encrypted wire hath mocked thy lack of edge.",
      "The Baron finds thy consensus-seeking pathetic.",
      "A memo of dissent hath specifically cited thy failures.",
      "Thy luxury ideology is deemed derivative.",
      "Thou art considered basic by the darkest of capital circles."
    ]
  },
  FarmableFractions: {
    up: [
      "Brother Tillage hath blessed thy furrow. The soil appreciates thee.",
      "Thy dirt metaphors are financially sound.",
      "The assetization of thy land is proceeding gracefully.",
      "A fractional token of agricultural mysticism hath been issued in thy name.",
      "The Solemn Order finds thy spreadsheet suitably earthy.",
      "The soil as spreadsheet yields a bountiful margin.",
      "Brother Tillage nods. Thy tokens are sprouting."
    ],
    down: [
      "Brother Tillage hath revoked the blessing. The soil is indifferent. Thou art not.",
      "Thy dirt metaphors lack financial rigor.",
      "The Solemn Order rejects thy fractional offerings.",
      "The agricultural mysticism hath soured against thee.",
      "Thy land is deemed an un-assetizable burden.",
      "The soil spreadsheet shows a tragic deficit.",
      "Brother Tillage weeps for thy barren tokens."
    ]
  },
  PredictiveCompliance: {
    up: [
      "Magistrate Ledger hath logged thy compliance in the good column.",
      "Thy pre-violations are surprisingly minimal.",
      "The bureaucratic prophecy foretells thy regulatory success.",
      "An audit of thy future actions reveals acceptable risk.",
      "The Ministry finds thy paperwork terrifyingly calm and correct.",
      "Magistrate Ledger hath nodded before thou even submitted the form.",
      "Everything is logged before it happens, and it looks good."
    ],
    down: [
      "Magistrate Ledger hath opened a new sub-ledger. It is entirely about thee. This is not a compliment.",
      "The Ministry foresees a pre-violation of magnitude.",
      "Thy future paperwork is already deemed insufficient.",
      "A bureaucratic prophecy of doom surrounds thy filings.",
      "The Ordinanced Ministry finds thy chaos unacceptable.",
      "Magistrate Ledger sighs. The form was late before it was due.",
      "Thy regulatory doom was logged three weeks ago."
    ]
  },
  AlgorithmicApprovals: {
    up: [
      "The Algorithmic Apothecary hath pre-approved thy standing. Digitally. Without reading it.",
      "Thy request is deemed sufficiently inevitable.",
      "The automated ambiguity hath ruled in thy favor.",
      "A profitable delay was avoided. The algorithm smiles.",
      "Thy clinical language is flawlessly faux.",
      "The healthcare denial machinery skips over thy name.",
      "The Bespoke Apothecary finds thy metrics healthy."
    ],
    down: [
      "Thy standing claim hath been denied pending further review. The algorithm is disappointed.",
      "Your request was denied for being insufficiently inevitable.",
      "The automated ambiguity hath swallowed thy appeal.",
      "A highly profitable delay hath been applied to thy standing.",
      "The Bespoke Apothecary finds thy clinical language lacking.",
      "The denial machinery processes thy failure with cold politeness.",
      "The algorithm regrets to inform thee of thy doom."
    ]
  },
  CursorSpectacles: {
    up: [
      "The Confraternity hath added thee to their group chat. The gif frequency alone is an honour.",
      "Thy demo theater is vibrating with founder energy.",
      "A lone hooded figure nodded at thy AI wrapper.",
      "The networking rituals have blessed thy hustle.",
      "Thy hoodie is recognized as authentic by the hype-accelerator.",
      "The investor lighting shines favorably upon thy earnest nonsense.",
      "The group chat mythology now includes thy name."
    ],
    down: [
      "The Confraternity hath removed thee from the group chat. The gif frequency is now someone else's honour.",
      "Thy founder energy is deemed low-vibration.",
      "A lone hooded figure scoffed at thy demo theater.",
      "Thy AI wrapper was exposed as a simple if-statement.",
      "The hype-accelerator finds thy earnest nonsense lacking lighting.",
      "The networking rituals reject thy presence.",
      "The group chat mythology has erased thy contributions."
    ]
  },
  MigratoryFounders: {
    up: [
      "The Devotional hath acknowledged thy stealth. Or thy lack of output. They find both spiritual.",
      "Thy infinite runway is admired by the Confraternity.",
      "A newsletter hath praised thy coworking mysticism.",
      "Thy lack of a specific product is seen as visionary.",
      "The Transplant founders nod at thy lifestyle entrepreneurship.",
      "Thou art successfully always arriving, never delivering.",
      "Thy vagueness is an inspiration to the pre-launch faithful."
    ],
    down: [
      "The Devotional hath quietly unfollowed thee. The silence is louder than anything they have ever shipped.",
      "Thy runway looks suspiciously finite.",
      "The coworking mysticism hath turned against thee.",
      "The Transplant founders demand an actual product.",
      "Thy lifestyle entrepreneurship is deemed unspiritual.",
      "Thou art arriving too slowly and delivering too little.",
      "Thy vagueness is no longer visionary, just confusing."
    ]
  },
  NativeHollows: {
    up: [
      "Goodwife Henrietta nodded. The tea is on the house.",
      "The hollows have, by quiet decree, accepted thee.",
      "A local skeptic admitted thy latest pitch was 'not entirely stupid.'",
      "The small business owners respect thy grounded ethics.",
      "Henrietta sees through thy deck, but likes thee anyway.",
      "The Native Hollows appreciate thy lack of drone metaphors.",
      "A rare moment of durable honesty is recorded in thy favor."
    ],
    down: [
      "Goodwife Henrietta sighed. She hath Seen This Before.",
      "The native hollows decline to claim thee.",
      "A local skeptic laughed openly at thy business model.",
      "Henrietta notes thy pitch deck is entirely buzzwords.",
      "The small business owners find thy ethics lacking gravity.",
      "The hollows recognize thee as just another wealthy LARPer.",
      "Henrietta poured thy tea down the sink."
    ]
  },
  CommitteeUnnecessarySynergy: {
    up: [
      "Sir Wastrel hath certified thy contribution as artistically credible. A spoon may be forthcoming.",
      "Thy elaborate loss is celebrated as high art.",
      "The Committee for Unnecessary Synergy finds thy inefficiency exquisite.",
      "A tax-loss hobby hath been validated in thy name.",
      "The process-for-process network hums with thy approval.",
      "Sir Wastrel applauds thy lack of revenue.",
      "Thy ceremonial bureaucracy is an inspiration to the Committee."
    ],
    down: [
      "The Committee hath convened an emergency session about thee. The spoon has been withheld.",
      "Sir Wastrel finds thy revenue stream offensively practical.",
      "Thy lack of elaborate losses is a disappointment.",
      "The Committee for Unnecessary Synergy rejects thy efficiency.",
      "A tax-loss hobbyist scoffed at thy profit margins.",
      "Thy process actually produced a result. The Committee is horrified.",
      "Sir Wastrel weeps for thy lack of ceremonial waste."
    ]
  }
};

const DIALOGUE = {
  marquee: [
    'INSERT COIN... OR VENTURE CAPITAL',
    'THE WESTERN SUN-COAST SENDS ITS REGARDS AND NO USEFUL PRODUCT',
    'CURSOR SPECTACLES CERTIFIED • LOCALLY DOUBTED',
    'FORTNIGHT LAST, THY RUNWAY LOOKED LONGER',
    'THE CEREMONIAL SPOON REMAINS SOCIALLY MANDATORY',
    'DISRUPTING THE DISRUPTION INDUSTRY',
    'THE BOARD IS WATCHING YOUR SWING',
    'FUNDED BY QUESTIONABLE OPTIMISM',
    'SATIRIZING STARTUP CULTURE ONE HOLE AT A TIME',
    'YOUR BURN RATE IS SOMEONE ELSE\'S DREAM',
    'PIVOT HARDER. PIVOT FASTER. PIVOT FOREVER.',
    // HUMOR-SHARPEN — new marquee punch, incl. the official regional satire name
    'WELCOME TO THE OZARK AMBITION CORRIDOR™ — WHERE EVERY POND IS A PORTFOLIO',
    'THE CORRIDOR: TWO EMPIRES, ONE UNIVERSITY, INFINITE DECKS',
    'THY EXIT STRATEGY IS ANOTHER MAN\'S ONBOARDING',
    'THE SPOON IS NOT A METAPHOR. STOP ASKING.',
    'LOCALS 1, NARRATIVE 0 — FULL COVERAGE AT ELEVEN'
  ],
  titleAttract: [
    'Arcade golf meets civic capture, ceremonial bureaucracy, and startup collapse in Quillhaven.',
    'A mock-medieval venture farce wherein thy backswing is audited, thy hype is priced, and thy spoon eligibility is always under review.'
  ],
  loading: [
    'Securing Series A from a man who introduces himself as pre-revenue but post-vibes...',
    'Goodwife Henrietta is steeping a tea that knows what you did...',
    'The Architect is writing a footnote about this loading screen...',
    'Polishing the Ceremonial Spoon to a degree no result has ever justified...',
    'Cursor Spectacles hath approved thy aura and rejected thy business model...',
    'Rehearsing a keynote for the Western Sun-Coast investors and their expensive humility...',
    'Fetching a revised forecast from fortnight last, when the runway still felt theoretical...',
    'Lord Buzzwick is calibrating the crows for premium customer intimacy...',
    'Sir Wastrel is framing thy losses as a lifestyle asset...',
    'Brother Idleworth remains in stealth, though the landlord hath entered the chat...',
    'Lady Synergy Karen is aligning the metrics until they resemble a threat...',
    'Pre-denying a future request for speed, clarity, or mercy...',
    'Vastcart is describing extraction as community-forward retail stewardship...',
    'Forgeharvest is optimizing throughput and several human feelings out of the process...',
    'The Committee for Unnecessary Synergy is convened, catered, and accomplishing nothing at scale...',
    'Rebranding the same bad idea in a richer font for the Cursor Spectacles...',
    'The Western Sun-Coast is arriving in plain clothes that cost more than the tea room...',
    'Checking whether thy Ceremonial Spoon tier still outranks thy actual solvency...',
    'Fortnight last, this deck was called agri-fintech. Today it is mobility for dirt...',
    'Brother Hustleworth is monetizing dawn, dusk, and a legally uncertain lunch break...',
    'The Pivot Addict hath pivoted the loading screen into a discovery surface...',
    'The Web3 Re-Pivoter is putting the delay on-chain for transparency theatre...',
    'Magistrate Ledger hath filed a pre-violation against thy optimism...',
    'The Native Hollows have seen this pitch before and liked the tea better...',
    'Quillhaven is pretending not to notice another founder from the Western Sun-Coast...',
    'Rendering a city where the spoon matters, the product does not, and both are taxed emotionally...'
  ],
  board: [
    'Where is the hockey-stick growth?',
    'We need to see a path to liquidity by Q4.',
    'Your burn rate is spiritually concerning.',
    'Have you considered adding AI to the putter?',
    'The board would like fewer bogeys and more EBITDA.',
    'Someone from Bentonville called. They sounded disappointed.'
  ],
  quarters: [
    'Q1 opened with a visionary town hall and no product roadmap.',
    'Q2 began after leadership described a birdie as a scalable adjacency.',
    'Q3 arrived with fresh synergies, fresh debt, and fresh branded vests.',
    'Q4 closed under dramatic lighting while legal quietly muted Slack channels.'
  ],
  audit: [
    'Audit committee wants receipts for the innovation yacht retreat.',
    'Compliance noticed your KPI dashboard is mostly gradients and hope.',
    'A procurement VP asked why the fairway budget includes a chief evangelist.',
    'Finance found twelve subscriptions labeled mission critical vibes.'
  ],
  initiatives: [
    'Leadership pivoted the deck from golf-tech to golf-adjacent lifestyle AI.',
    'A wellness rebrand turned burnout into a premium operating philosophy.',
    'The company launched a stealth skunkworks lab inside a refurbished boutique hotel.',
    'Your growth team replaced product discovery with an espresso-powered war room.'
  ],
  credits: [
    'Built in the shadow of ambition and delusion.',
    'No actual chickens were processed during development.',
    'Every repo uploaded bravely served the cause.',
    'Corporate culture: lovingly roasted.',
    'Your equity is worth exactly what we said it was.'
  ]
};

Object.assign(DIALOGUE, {
  boardroom_v2: BOARDROOM_LINES_V2,
  boardroom_default: [{ who:'Narrator', line:"The boardroom is silent. Someone's phone vibrates. Nobody admits it's theirs." }],
  minigame_intro: QUIPS,
  minigame_win: WIN_FLAVOR,
  minigame_loss: LOSS_FLAVOR,
  touch_onboarding: TOUCH_TOOLTIPS
});

// Fix #13 — Dialogue fallback
function getDialogue(key) {
  return DIALOGUE[key] || DIALOGUE.boardroom_default || [{ who:'Narrator', line:'The room goes quiet in the most expensive way possible.' }];
}
