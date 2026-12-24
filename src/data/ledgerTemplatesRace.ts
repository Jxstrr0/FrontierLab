// The Weekly Inference's templates for the race between labs (race update R2,
// CONTENT §23): the lead changing hands, blow-ups, borrowed models, leaks,
// grudges, pauses and truces. {quote} is the rival leader's own line
// (raceStyles.ts). Filled by src/sim/newsRace.ts.
export const RACE_TEMPLATES = {
  RACE_LEAD_TAKEN: [
    {
      h: '{lab} takes the lead',
      b: '{model} is now the best model anybody has. {leader} of {bank}, second this week, had this to say: “{quote}”',
    },
    {
      h: 'New name at the top: {lab}',
      b: '{model} has passed everything {bank} has shipped. “{quote}” said {leader}.',
    },
  ],
  RACE_LEAD_LOST: [
    {
      h: '{bank} passes {lab}',
      b: '{model} went to the top of the board this week. {leader}: “{quote}”',
    },
    {
      h: '{lab} slips to second',
      b: '{bank} has the best model on the market now. “{quote}” said {leader}, who was smiling.',
    },
  ],
  RIVAL_BLOWUP: [
    {
      h: '{bank} pulls {model} after a bad week',
      b: 'It gave dangerous advice to thousands of people before anyone noticed. A cut-down version is back up. {leader}: “{quote}”',
    },
    {
      h: 'What went wrong at {bank}',
      b: '{model} was live for weeks with a fault its own testers had flagged. {leader} answered questions for nine minutes. “{quote}”',
    },
    {
      h: '{model} goes off the rails',
      b: '{bank} has switched off half of what its new model could do. “{quote}” said {leader}.',
    },
  ],
  RIVAL_COPIED: [
    {
      h: '{bank} builds on {yours}',
      b: '{model} borrows heavily from the model {lab} gave away. {leader}: “{quote}”',
    },
    {
      h: 'Haven’t we met? {model} looks familiar',
      b: 'Engineers say the new {bank} release is {yours} in a different hat. “{quote}” said {leader}.',
    },
  ],
  RIVAL_LEAK: [
    {
      h: '{bank} numbers leak on {lab}’s big week',
      b: 'Scores for an unreleased {bank} model turned up online, right on top of the {yours} launch. {leader}: “{quote}”',
    },
    {
      h: '{lab} launches, {bank} interrupts',
      b: 'Half the room was reading about {yours}. The other half was reading a leaked chart from {bank}. “{quote}” said {leader}.',
    },
  ],
  RIVAL_GRUDGE: [
    {
      h: '{lab} hires {name} out of {bank}',
      b: 'It didn’t go down well. {leader}: “{quote}”',
    },
    {
      h: 'Bad blood between {bank} and {lab}',
      b: '{name} starts at {lab} on Monday. “{quote}” said {leader}.',
    },
  ],
  RACE_PAUSED: [
    {
      h: 'Labs agree to stop for {weeks} weeks',
      b: '{leader} of {bank} got the signatures, {lab} among them. The most hurried labs didn’t sign.',
    },
    {
      h: 'Quiet on the training floors',
      b: 'For {weeks} weeks, {lab} and most of its rivals will train nothing. {leader} of {bank} asked, and this time enough of them listened.',
    },
  ],
  RACE_CAUGHT: [
    {
      h: '{lab} kept training through the pause',
      b: 'The power bills gave it away. {leader} of {bank}: “{quote}”',
    },
    {
      h: 'The pause that wasn’t, at {lab}',
      b: 'While others waited, the cluster at {lab} ran every night. “{quote}” said {leader} of {bank}.',
    },
  ],
  RACE_TRUCE_SIGNED: [
    {
      h: '{bank} and {lab} call a truce',
      b: 'The two labs will swap safety notes and leave each other’s researchers alone for a year. {leader}: “{quote}”',
    },
    {
      h: 'Rivals share notes: {lab} and {bank}',
      b: 'It’s a year’s truce, agreed over lunch. “{quote}” said {leader} of {bank}.',
    },
  ],
};
