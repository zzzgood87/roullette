import type { Ball } from './types';

export function calculateFinalScore(ball: Ball, seed: number): number {
  const progressScore = ball.score.progress * 1.0;
  const stabilityScore = ball.score.stability * 0.3;
  const eventsScore = ball.score.events * 0.5;

  // Seed-based tiebreaker for reproducibility
  const tiebreaker = Math.sin(seed + ball.body.getPosition().x * 0.01) * 0.1;

  return progressScore + stabilityScore + eventsScore + tiebreaker;
}

export function rankBalls(balls: Ball[], topN: number, seed: number): Ball[] {
  const aliveBalls = balls.filter(b => b.alive);

  // Calculate final scores
  aliveBalls.forEach(ball => {
    ball.finalScore = calculateFinalScore(ball, seed);
  });

  // Sort by score (higher is better)
  const sorted = [...aliveBalls].sort((a, b) => b.finalScore - a.finalScore);

  return sorted.slice(0, topN);
}

export function updateBallScore(ball: Ball, dt: number) {
  if (!ball.alive) return;

  const pos = ball.body.getPosition();
  const vel = ball.body.getLinearVelocity();
  const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);

  // Progress: How far down the ball has moved
  ball.score.progress += pos.y * dt * 0.1;

  // Stability: Reward slow, controlled movement
  if (speed < 0.3) {
    ball.score.stability += dt * 10;
  }

  // Events: Can be triggered by sensors or special zones
  // (This is a placeholder for future enhancements)
}

export function getPhaseForAliveCount(count: number): 'A' | 'B' | 'C' {
  if (count > 50) return 'A';
  if (count > 10) return 'B';
  return 'C';
}

export function getTimeScaleForPhase(phase: 'A' | 'B' | 'C'): number {
  switch (phase) {
    case 'A': return 1.5; // Fast
    case 'B': return 1.2; // Medium
    case 'C': return 0.6; // Slow motion
    default: return 1.0;
  }
}
