import { calculateLeaderboard, calculateTeamScore, MatchResult } from './scoring';

describe('scoring engine', () => {
  describe('calculateTeamScore', () => {
    it('should return 0 points for a team with no matches', () => {
      expect(calculateTeamScore('Brazil', [])).toEqual({
        team: 'Brazil',
        groupPoints: 0,
        progressionPoints: 0,
        totalPoints: 0,
        goalsScored: 0,
        goalsConceded: 0,
        stageReached: 'group',
      });
    });

    it('should award 3 points for a group stage win', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Serbia', homeGoals: 2, awayGoals: 0, stage: 'group' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.groupPoints).toBe(3);
      expect(score.goalsScored).toBe(2);
      expect(score.goalsConceded).toBe(0);
    });

    it('should award 1 point for a group stage draw', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Serbia', homeGoals: 1, awayGoals: 1, stage: 'group' },
      ];
      expect(calculateTeamScore('Brazil', results).groupPoints).toBe(1);
    });

    it('should award 0 points for a group stage loss', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Serbia', homeGoals: 0, awayGoals: 2, stage: 'group' },
      ];
      expect(calculateTeamScore('Brazil', results).groupPoints).toBe(0);
    });

    it('should calculate cumulative progression points for reaching quarter-final', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'X', homeGoals: 2, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Brazil', awayTeam: 'Y', homeGoals: 1, awayGoals: 0, stage: 'round-of-32' },
        { homeTeam: 'Brazil', awayTeam: 'Z', homeGoals: 2, awayGoals: 1, stage: 'round-of-16' },
        { homeTeam: 'Brazil', awayTeam: 'W', homeGoals: 1, awayGoals: 0, stage: 'quarter-final' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.progressionPoints).toBe(6); // 1+2+3
      expect(score.stageReached).toBe('quarter-final');
    });

    it('should calculate max points for World Cup winner with 3 group wins', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'A', homeGoals: 2, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Brazil', awayTeam: 'B', homeGoals: 1, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Brazil', awayTeam: 'C', homeGoals: 3, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Brazil', awayTeam: 'D', homeGoals: 1, awayGoals: 0, stage: 'round-of-32' },
        { homeTeam: 'Brazil', awayTeam: 'E', homeGoals: 2, awayGoals: 0, stage: 'round-of-16' },
        { homeTeam: 'Brazil', awayTeam: 'F', homeGoals: 1, awayGoals: 0, stage: 'quarter-final' },
        { homeTeam: 'Brazil', awayTeam: 'G', homeGoals: 2, awayGoals: 1, stage: 'semi-final' },
        { homeTeam: 'Brazil', awayTeam: 'H', homeGoals: 2, awayGoals: 1, stage: 'final' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.groupPoints).toBe(9);
      expect(score.progressionPoints).toBe(31); // 1+2+3+5+8+12
      expect(score.totalPoints).toBe(40);
      expect(score.stageReached).toBe('winner');
    });

    it('should count extra time goals but not penalty goals', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Japan', homeGoals: 1, awayGoals: 1, extraTimeHomeGoals: 1, extraTimeAwayGoals: 0, penaltyHomeGoals: 0, penaltyAwayGoals: 0, stage: 'round-of-32' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.goalsScored).toBe(2);
      expect(score.goalsConceded).toBe(1);
    });

    it('should not count penalty goals in goals scored', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Japan', homeGoals: 1, awayGoals: 1, extraTimeHomeGoals: 0, extraTimeAwayGoals: 0, penaltyHomeGoals: 4, penaltyAwayGoals: 2, stage: 'round-of-32' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.goalsScored).toBe(1);
      expect(score.goalsConceded).toBe(1);
    });

    it('should handle away team correctly', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Serbia', awayTeam: 'Brazil', homeGoals: 0, awayGoals: 3, stage: 'group' },
      ];
      const score = calculateTeamScore('Brazil', results);
      expect(score.groupPoints).toBe(3);
      expect(score.goalsScored).toBe(3);
    });

    it('should identify penalty shootout winner of the final', () => {
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'Argentina', homeGoals: 0, awayGoals: 0, extraTimeHomeGoals: 0, extraTimeAwayGoals: 0, penaltyHomeGoals: 3, penaltyAwayGoals: 4, stage: 'final' },
      ];
      expect(calculateTeamScore('Argentina', results).stageReached).toBe('winner');
      expect(calculateTeamScore('Argentina', results).progressionPoints).toBe(31);
      expect(calculateTeamScore('Brazil', results).stageReached).toBe('final');
      expect(calculateTeamScore('Brazil', results).progressionPoints).toBe(19);
    });
  });

  describe('calculateLeaderboard', () => {
    it('should rank managers by total points descending', () => {
      const draft = [
        { manager: 'Joe', teams: ['Brazil', 'Japan'] },
        { manager: 'Dave', teams: ['Argentina', 'Germany'] },
      ];
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'X', homeGoals: 2, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Argentina', awayTeam: 'Y', homeGoals: 1, awayGoals: 1, stage: 'group' },
      ];
      const leaderboard = calculateLeaderboard({ results, draft });
      expect(leaderboard[0].manager).toBe('Joe');
      expect(leaderboard[0].draftPick).toBe(1);
      expect(leaderboard[1].manager).toBe('Dave');
    });

    it('should break ties by most goals scored', () => {
      const draft = [
        { manager: 'Joe', teams: ['Brazil'] },
        { manager: 'Dave', teams: ['Argentina'] },
      ];
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'X', homeGoals: 3, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Argentina', awayTeam: 'Y', homeGoals: 1, awayGoals: 0, stage: 'group' },
      ];
      const leaderboard = calculateLeaderboard({ results, draft });
      expect(leaderboard[0].manager).toBe('Joe');
    });

    it('should break ties by fewest goals conceded when goals scored are equal', () => {
      const draft = [
        { manager: 'Joe', teams: ['Brazil'] },
        { manager: 'Dave', teams: ['Argentina'] },
      ];
      const results: MatchResult[] = [
        { homeTeam: 'Brazil', awayTeam: 'X', homeGoals: 2, awayGoals: 0, stage: 'group' },
        { homeTeam: 'Argentina', awayTeam: 'Y', homeGoals: 2, awayGoals: 1, stage: 'group' },
      ];
      // Both 3pts, both 2 GS. Joe: 0 GC, Dave: 1 GC.
      const leaderboard = calculateLeaderboard({ results, draft });
      expect(leaderboard[0].manager).toBe('Joe');
    });

    it('should handle empty results', () => {
      const draft = [
        { manager: 'Joe', teams: ['Brazil'] },
        { manager: 'Dave', teams: ['Argentina'] },
      ];
      const leaderboard = calculateLeaderboard({ results: [], draft });
      expect(leaderboard).toHaveLength(2);
      expect(leaderboard[0].totalPoints).toBe(0);
    });
  });
});
