export interface Achievement {
  id: string
  icon: string
  name: string
  desc: string
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'tutorial', icon: '🎓', name: 'Quick learner', desc: 'Finish the tutorial' },
  { id: 'first_solve', icon: '🎨', name: 'First color', desc: 'Solve a Guess round' },
  { id: 'one_guess', icon: '🎯', name: 'Bullseye', desc: 'Solve a round in one guess' },
  { id: 'basics10', icon: '🧱', name: 'Basics master', desc: 'Solve 10 Basics rounds' },
  { id: 'expert', icon: '🧠', name: 'Expert eye', desc: 'Solve a round on Expert' },
  { id: 'bank95', icon: '💰', name: 'Sharpshooter', desc: 'Bank a 95%+ match' },
  { id: 'daily', icon: '📅', name: 'Daily player', desc: 'Finish a Daily challenge' },
  { id: 'streak7', icon: '🔥', name: 'On fire', desc: 'Reach a 7-day Daily streak' },
  { id: 'challenge_win', icon: '⚔️', name: 'Challenger', desc: "Beat a friend's challenge" },
  { id: 'quiz10', icon: '⚡', name: 'Quick reader', desc: 'Reach a 10 streak in Quiz' },
  { id: 'math5', icon: '➗', name: 'Color mathematician', desc: 'Answer 5 Color math questions right' },
  { id: 'names5', icon: '🏷️', name: 'Name dropper', desc: 'Answer 5 CSS name questions right' },
  { id: 'mix_match', icon: '🧪', name: 'Mixologist', desc: 'Match a target in Mix it' },
  { id: 'shorthand', icon: '✂️', name: 'Shorthand', desc: 'Load a 3-digit code in Mix it' },
]
