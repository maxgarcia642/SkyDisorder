// SkyDisorder — Who waits at the tee of each world, and what the team looks like.

/**
 * One rival a world. skill: 0 = every shot goes astray … 1 = a machine, less than 0 is allowed (see GolfRound.botShot).
 * hello: at the tee, win: when they take the hole, lose: when thou dost. short: the tag beside their ball.
 */
const RIVALS = [null,
  { who: 'The Pivot Addict', short: 'PIVOT', skill: -0.7, hello: 'This course was a blockchain in March. Do keep up.', win: 'I am pivoting to trophies.', lose: 'I never wanted this hole. I was exploring adjacent holes.' },
  { who: 'CFO Karen', short: 'CFO', skill: -0.45, hello: 'Every stroke is a line item. I have approved three.', win: 'Filed under savings.', lose: 'I shall restate that score next quarter.' },
  { who: 'Lord Buzzwick', short: 'BUZZ', skill: -0.25, hello: 'My crows deliver the ball. Thou mayest walk.', win: 'Signed for by the crow.', lose: 'The drone attempted the putt. Nobody was home.' },
  { who: 'The Rebrand Baron', short: 'BARON', skill: -0.05, hello: 'We no longer say golf. We say Distance, by Baron.', win: 'The new logo tested well.', lose: 'That was the old me. Observe the new font.' },
  { who: 'Brother Idleworth', short: 'IDLE', skill: 0.12, hello: 'I am in deep focus. Pray swing asynchronously.', win: 'I did nothing, visibly, and it worked.', lose: 'I was never here. Consult my calendar.' },
  { who: 'The Regional Assessor', short: 'ASSESS', skill: 0.28, hello: 'The model hath already scored thee. This is a formality.', win: 'As predicted, with ninety-one percent confidence.', lose: 'The model is not wrong. The hole is an outlier.' },
  { who: 'VC Bro', short: 'VC', skill: 0.36, hello: 'I back founders, not swings. Show me a swing.', win: 'I took two percent of that birdie.', lose: 'I passed on that putt. Say I was early.' },
  { who: 'Sir Wastrel', short: 'SIR W.', skill: 0.45, hello: 'The trophy bears my name. It saves the engraver time.', win: 'The Committee thanks itself.', lose: 'A loss! Magnificent. Deduct it.' },
];

/** Skin and hair of the golfer on the course; shirt and cap come from ARCHETYPE_STATS. */
const LOOKS = {
  default: ['#f0c090', '#4a2c1a'],
  bentonville_chad: ['#f4cda2', '#f2cf4a'], fayetteville_fran: ['#f3cfae', '#4a2f22'], burnout_becky: ['#f0c8a0', '#17141c'], springdale_sergio: ['#e7b98f', '#3a3a40'],
  lowell_larry: ['#e9b98c', '#d9d9d9'], rogers_rachel: ['#f3cba5', '#7a3f1f'], poultry_pete: ['#d9a074', '#3b2a20'], remote_rick: ['#eebf92', '#5a2f1c'],
  jira_jenny: ['#c98d5f', '#20181a'], consultant_craig: ['#f0c49a', '#8a3b1c'], delivery_dave: ['#c68a5c', '#2a1c18'], fast_food_fiona: ['#f2c9a2', '#7c4522'],
};
/** Their pictures. */
const FACES = {
  bentonville_chad: 'char_chad', fayetteville_fran: 'char_fran', burnout_becky: 'char_becky', springdale_sergio: 'char_sam', lowell_larry: 'char_larry', rogers_rachel: 'char_rachel',
  poultry_pete: 'char_sal', remote_rick: 'employee-sprite', jira_jenny: 'char_wanda', consultant_craig: 'char_fred', delivery_dave: 'char_cody', fast_food_fiona: 'char_ian',
};
const faceOf = (id) => (FACES[id] ? loadSprite(`assets/${FACES[id]}.webp`) : null);
