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
  RACE_MILESTONE_COLLEAGUE: [
    {
      h: 'It did a full day’s work',
      b: '{model}, from {maker}, ran an office for a day and only gave itself away by asking for time off. Companies are queueing for one of their own.',
    },
    {
      h: 'The new colleague is a model',
      b: '{maker} says {model} can do an ordinary day’s office work from start to finish. Every lab’s phones are ringing.',
    },
  ],
  RACE_MILESTONE_EXAM: [
    {
      h: '{model} passes every exam there is',
      b: 'Law, medicine, engineering and the one for forklifts, in one sitting. It corrected two of them. Governments met the same evening, and the safety rules are going up.',
    },
    {
      h: 'Nothing left to fail',
      b: '{maker}’s {model} has passed every professional exam it was given. Regulators in nine countries raised their safety bar by morning.',
    },
  ],
  RACE_MILESTONE_QUICKENING: [
    {
      h: 'Models are now building models',
      b: '{maker} admits {model} did a fifth of the work on its own successor. Other labs have cancelled holidays.',
    },
    {
      h: 'The Quickening',
      b: 'With {model}, {maker} has halved the time a new idea takes to test. Everybody behind it has started to hurry, and hurrying shows.',
    },
  ],
  FINAL_RUN_STARTED: [
    {
      h: '{lab} makes its run at the Threshold',
      b: 'Every GPU it owns, for about {weeks} weeks. If it works, the model that comes out will do its own research.',
    },
    {
      h: 'Lights on all night at {lab}',
      b: '{lab} has started the run everyone has been waiting for. It should take about {weeks} weeks. Nobody would say what happens after.',
    },
  ],
  RIVAL_FINAL_STARTED: [
    {
      h: '{bank} begins its final run',
      b: '{leader} says the Threshold is about {weeks} weeks away. Anybody who wants to be there first has that long.',
    },
    {
      h: '{leader} goes for the Threshold',
      b: '{bank} has turned its whole cluster over to one run, expected to last {weeks} weeks. Other labs have gone quiet.',
    },
  ],
  THRESHOLD_YOURS: [
    {
      h: '{lab} crosses the Threshold',
      b: '{model} proposed an experiment this morning, ran it, and was right. Nobody had asked. The race between the labs is over.',
    },
    {
      h: 'It does its own research now',
      b: '{lab} has done it. {model} works on questions it picked itself. The rest of the page is blank because we didn’t know what else to print.',
    },
  ],
  THRESHOLD_THEIRS: [
    {
      h: '{bank} crosses the Threshold',
      b: '{model} proposed an experiment this morning, ran it, and was right. {leader} asked for a minute alone with it. {lab} was not first.',
    },
    {
      h: '{leader} gets there first',
      b: '{bank}’s {model} now does research of its own. At {lab}, people went on working until lunch, and then didn’t.',
    },
  ],
  FALLING_BEHIND: [
    {
      h: '{lab} is losing touch',
      b: 'Its model now stands {gap} points behind the best on the market. Customers have started asking to see both.',
    },
    {
      h: 'Is {lab} still in the race?',
      b: 'A {gap}-point gap to the front is the widest yet. Buyers say they’ll wait and see what comes next.',
    },
  ],
  LAB_SOLD: [
    {
      h: '{bank} buys {lab}',
      b: '{lab} has been sold for {price}. {leader} says the name will stay on one of the doors.',
    },
    {
      h: 'The end of {lab}',
      b: '{bank} paid {price} for all of it. The staff were told at ten, and there was cake by eleven.',
    },
  ],
  RESEARCHER_QUIT: [
    {
      h: '{name} walks out of {lab}',
      b: 'The researcher left over the lab’s safety record. “I kept writing it down, and it kept being filed,” {name} told us.',
    },
    {
      h: '{lab} loses {name}',
      b: '{name} has resigned, naming the lab’s safety record. Others are said to be thinking about it.',
    },
  ],
  INVESTORS_WORRIED: [
    {
      h: 'Investors press {lab} on safety',
      b: 'Two large holders want to know why the regulator is unhappy, and what it will cost. The shares slipped.',
    },
    {
      h: 'Awkward questions for {lab}',
      b: 'The word “safety” came up nineteen times on this quarter’s call. The answers came up less often. The shares are down.',
    },
  ],
  RACE_STOPPED: [
    {
      h: 'Governments stop the race',
      b: 'Every run at the Threshold has been switched off by law, {lab}’s included. It was one bad week too many.',
    },
    {
      h: 'Everybody stop',
      b: 'The order covers every lab in every country that signed, and they all signed. Inspectors are at {lab} this morning.',
    },
  ],
  FINAL_RUN_SLIPPED: [
    {
      h: 'A bad night at {lab}',
      b: 'Its final run did something nobody had asked for, and had to be wound back. The lab says {weeks} weeks. It wouldn’t say what happened.',
    },
    {
      h: '{lab} hits a wall on its final run',
      b: 'Engineers were called back in the small hours. {weeks} weeks have been added, and the windows on the third floor are covered.',
    },
  ],
};
