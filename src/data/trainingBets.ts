// The plan a training run is bet on (race update R1, SIMULATION §16.12): how
// wide the result can fall, what the money buys and how much risk comes along.
export type TrainingBet = 'recipe' | 'architecture' | 'efficient';

export interface TrainingBetSpec {
  id: TrainingBet;
  name: string;
  /** One line under the name. */
  line: string;
  /** Odds are raised to this power: over 1 narrows them, under 1 widens them. */
  sharp: number;
  /** Multiplies the result's lift. */
  lift: number;
  /** A dollar of budget counts as this many. */
  value: number;
  /** Extra lift on Efficiency. */
  efficiency: number;
  /** Hidden risk it starts with, on top of TRAINING_RISK.base. */
  risk: number;
}

export const TRAINING_BETS: Record<TrainingBet, TrainingBetSpec> = {
  recipe: {
    id: 'recipe',
    name: 'Proven recipe',
    line: 'What worked last time, bigger. Few surprises either way.',
    sharp: 1.6,
    lift: 1,
    value: 1,
    efficiency: 0,
    risk: 0,
  },
  architecture: {
    id: 'architecture',
    name: 'New architecture',
    line: 'Could flop, could leap. Good results lift a third more, and more can hide inside.',
    sharp: 0.5,
    lift: 1.35,
    value: 1,
    efficiency: 0,
    risk: 0.12,
  },
  efficient: {
    id: 'efficient',
    name: 'Efficient run',
    line: 'Your money goes further and the model is cheaper to run, but it gains less overall.',
    sharp: 1.1,
    lift: 0.75,
    value: 1.8,
    efficiency: 0.25,
    risk: 0.04,
  },
};

export const TRAINING_BET_ORDER: readonly TrainingBet[] = ['recipe', 'architecture', 'efficient'];
