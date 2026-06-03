import 'dotenv/config';
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

type FootballDataMatch = {
  homeTeam: { name: string };
  awayTeam: { name: string };
  score: {
    fullTime: { home: number | null; away: number | null };
    extraTime: { home: number | null; away: number | null };
    penalties: { home: number | null; away: number | null };
  };
  stage: string;
  group: string | null;
  utcDate: string;
  status: string;
};

const STAGE_MAP: Record<string, string> = {
  GROUP_STAGE: 'group',
  LAST_32: 'round-of-32',
  LAST_16: 'round-of-16',
  QUARTER_FINALS: 'quarter-final',
  SEMI_FINALS: 'semi-final',
  FINAL: 'final',
  THIRD_PLACE: 'third-place',
};

async function fetchResults(): Promise<void> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) {
    console.error('Error: FOOTBALL_DATA_API_KEY not set. Copy .env.example to .env and add your key.');
    process.exit(1);
  }

  console.log('Fetching World Cup 2026 match results...\n');

  const res = await fetch('https://api.football-data.org/v4/competitions/WC/matches', {
    headers: { 'X-Auth-Token': apiKey },
  });

  if (!res.ok) {
    console.error(`API error: ${res.status} ${res.statusText}`);
    process.exit(1);
  }

  const data = (await res.json()) as { matches: FootballDataMatch[] };

  const completed = data.matches.filter((m) => m.status === 'FINISHED');

  const results = completed
    .filter((m) => STAGE_MAP[m.stage])
    .map((m) => ({
      homeTeam: m.homeTeam.name,
      awayTeam: m.awayTeam.name,
      homeGoals: m.score.fullTime.home ?? 0,
      awayGoals: m.score.fullTime.away ?? 0,
      stage: STAGE_MAP[m.stage],
      extraTimeHomeGoals: m.score.extraTime.home ?? 0,
      extraTimeAwayGoals: m.score.extraTime.away ?? 0,
      penaltyHomeGoals: m.score.penalties.home ?? 0,
      penaltyAwayGoals: m.score.penalties.away ?? 0,
      group: m.group?.replace('GROUP_', '') ?? undefined,
      date: m.utcDate.split('T')[0],
    }));

  const outPath = resolve(__dirname, '../data/results.json');
  writeFileSync(outPath, JSON.stringify(results, null, 2));

  console.log(`Written ${results.length} match results to data/results.json\n`);
  console.log('Latest results:');
  results.slice(-6).forEach((r) => {
    console.log(`  ${r.date} | ${r.homeTeam} ${r.homeGoals}-${r.awayGoals} ${r.awayTeam} (${r.stage})`);
  });

  // Fetch scheduled matches
  const scheduled = data.matches
    .filter((m) => m.status === 'SCHEDULED' || m.status === 'TIMED')
    .filter((m) => STAGE_MAP[m.stage])
    .map((m) => ({
      homeTeam: m.homeTeam.name,
      awayTeam: m.awayTeam.name,
      stage: STAGE_MAP[m.stage],
      group: m.group?.replace('GROUP_', '') ?? undefined,
      date: m.utcDate.split('T')[0],
    }));

  const schedulePath = resolve(__dirname, '../data/schedule.json');
  writeFileSync(schedulePath, JSON.stringify(scheduled, null, 2));
  console.log(`\nWritten ${scheduled.length} upcoming matches to data/schedule.json`);
}

fetchResults();
