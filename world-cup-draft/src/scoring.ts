export type Stage = 'group' | 'round-of-32' | 'round-of-16' | 'quarter-final' | 'semi-final' | 'final';

export type MatchResult = {
  homeTeam: string;
  awayTeam: string;
  homeGoals: number;
  awayGoals: number;
  stage: Stage;
  extraTimeHomeGoals?: number;
  extraTimeAwayGoals?: number;
  penaltyHomeGoals?: number;
  penaltyAwayGoals?: number;
  group?: string;
  date?: string;
};

export type DraftEntry = {
  manager: string;
  teams: string[];
};

export type TeamScore = {
  team: string;
  groupPoints: number;
  progressionPoints: number;
  totalPoints: number;
  goalsScored: number;
  goalsConceded: number;
  stageReached: Stage | 'winner';
};

export type LeaderboardEntry = {
  manager: string;
  teams: TeamScore[];
  totalPoints: number;
  goalsScored: number;
  goalsConceded: number;
  rank: number;
  draftPick: number;
};

const PROGRESSION_POINTS: Record<string, number> = {
  'round-of-32': 1,
  'round-of-16': 2,
  'quarter-final': 3,
  'semi-final': 5,
  'final': 8,
  'winner': 12,
};

const STAGE_ORDER: Stage[] = ['group', 'round-of-32', 'round-of-16', 'quarter-final', 'semi-final', 'final'];

function getStageReached(teamName: string, results: MatchResult[]): Stage {
  let maxStage: Stage = 'group';
  for (const match of results) {
    if (match.homeTeam !== teamName && match.awayTeam !== teamName) continue;
    if (STAGE_ORDER.indexOf(match.stage) > STAGE_ORDER.indexOf(maxStage)) {
      maxStage = match.stage;
    }
  }
  return maxStage;
}

function isWinner(teamName: string, results: MatchResult[]): boolean {
  const final = results.find((m) => m.stage === 'final');
  if (!final) return false;
  const homeGoals = final.homeGoals + (final.extraTimeHomeGoals ?? 0);
  const awayGoals = final.awayGoals + (final.extraTimeAwayGoals ?? 0);
  if (homeGoals > awayGoals) return final.homeTeam === teamName;
  if (awayGoals > homeGoals) return final.awayTeam === teamName;
  if ((final.penaltyHomeGoals ?? 0) > (final.penaltyAwayGoals ?? 0)) return final.homeTeam === teamName;
  return final.awayTeam === teamName;
}

export function calculateTeamScore(teamName: string, results: MatchResult[]): TeamScore {
  let groupPoints = 0;
  let goalsScored = 0;
  let goalsConceded = 0;

  for (const match of results) {
    if (match.homeTeam !== teamName && match.awayTeam !== teamName) continue;
    const isHome = match.homeTeam === teamName;
    const homeTotal = match.homeGoals + (match.extraTimeHomeGoals ?? 0);
    const awayTotal = match.awayGoals + (match.extraTimeAwayGoals ?? 0);
    const scored = isHome ? homeTotal : awayTotal;
    const conceded = isHome ? awayTotal : homeTotal;

    goalsScored += scored;
    goalsConceded += conceded;

    if (match.stage === 'group') {
      if (scored > conceded) groupPoints += 3;
      else if (scored === conceded) groupPoints += 1;
    }
  }

  const stageReached = getStageReached(teamName, results);
  let progressionPoints = 0;
  for (const [stage, pts] of Object.entries(PROGRESSION_POINTS)) {
    if (stage === 'winner') {
      if (isWinner(teamName, results)) progressionPoints += pts;
    } else if (STAGE_ORDER.indexOf(stageReached) >= STAGE_ORDER.indexOf(stage as Stage)) {
      progressionPoints += pts;
    }
  }

  return {
    team: teamName,
    groupPoints,
    progressionPoints,
    totalPoints: groupPoints + progressionPoints,
    goalsScored,
    goalsConceded,
    stageReached: isWinner(teamName, results) ? 'winner' : stageReached,
  };
}

export function calculateLeaderboard({ results, draft }: { results: MatchResult[]; draft: DraftEntry[] }): LeaderboardEntry[] {
  const managerScores = draft.map(({ manager, teams }) => {
    const teamScores = teams.map((team) => calculateTeamScore(team, results));
    const totalPoints = teamScores.reduce((sum, t) => sum + t.totalPoints, 0);
    const goalsScored = teamScores.reduce((sum, t) => sum + t.goalsScored, 0);
    const goalsConceded = teamScores.reduce((sum, t) => sum + t.goalsConceded, 0);
    return { manager, teams: teamScores, totalPoints, goalsScored, goalsConceded };
  });

  managerScores.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.goalsScored !== a.goalsScored) return b.goalsScored - a.goalsScored;
    if (a.goalsConceded !== b.goalsConceded) return a.goalsConceded - b.goalsConceded;
    return 0;
  });

  return managerScores.map((entry, i) => ({ ...entry, rank: i + 1, draftPick: i + 1 }));
}
