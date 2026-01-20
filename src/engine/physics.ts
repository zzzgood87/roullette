import { World, Vec2, Circle, Box } from 'planck';
import type { Ball, Candidate } from './types';

const WORLD_WIDTH = 800;
const WORLD_HEIGHT = 1000;
const BALL_RADIUS = 12;
const PEG_RADIUS = 4;

export class PhysicsEngine {
  world: World;
  balls: Ball[] = [];
  pegs: any[] = [];

  constructor() {
    this.world = new World(Vec2(0, 10)); // Gravity
    this.createBoundaries();
    this.createPegs();
    this.createGoalSensors();
  }

  private createBoundaries() {
    // Left wall
    const leftWall = this.world.createBody({ type: 'static', position: Vec2(0, WORLD_HEIGHT / 2) });
    leftWall.createFixture({
      shape: Box(10, WORLD_HEIGHT / 2),
      friction: 0.3,
      restitution: 0.5,
    });

    // Right wall
    const rightWall = this.world.createBody({ type: 'static', position: Vec2(WORLD_WIDTH, WORLD_HEIGHT / 2) });
    rightWall.createFixture({
      shape: Box(10, WORLD_HEIGHT / 2),
      friction: 0.3,
      restitution: 0.5,
    });

    // Bottom
    const bottom = this.world.createBody({ type: 'static', position: Vec2(WORLD_WIDTH / 2, WORLD_HEIGHT - 20) });
    bottom.createFixture({
      shape: Box(WORLD_WIDTH / 2, 20),
      friction: 0.5,
      restitution: 0.2,
    });
  }

  private createPegs() {
    // Create peg pattern (triangle/pyramid)
    const rows = 15;
    const startY = 200;
    const rowSpacing = 50;
    const pegSpacing = 60;

    for (let row = 0; row < rows; row++) {
      const y = startY + row * rowSpacing;
      const pegsInRow = row + 5;
      const totalWidth = (pegsInRow - 1) * pegSpacing;
      const startX = (WORLD_WIDTH - totalWidth) / 2;

      for (let col = 0; col < pegsInRow; col++) {
        const x = startX + col * pegSpacing;
        const peg = this.world.createBody({ type: 'static', position: Vec2(x, y) });
        peg.createFixture({
          shape: Circle(PEG_RADIUS),
          friction: 0.1,
          restitution: 0.8,
        });
        this.pegs.push(peg);
      }
    }
  }

  private createGoalSensors() {
    // Create goal zones at the bottom
    const slotCount = 9;
    const slotWidth = WORLD_WIDTH / slotCount;
    const sensorY = WORLD_HEIGHT - 100;

    for (let i = 0; i < slotCount; i++) {
      const x = i * slotWidth + slotWidth / 2;
      const sensor = this.world.createBody({ type: 'static', position: Vec2(x, sensorY) });
      sensor.createFixture({
        shape: Box(slotWidth / 2 - 2, 10),
        isSensor: true,
      });
      sensor.setUserData({ type: 'goal', index: i });
    }
  }

  createBalls(candidates: Candidate[], seed: number): Ball[] {
    this.balls = [];
    let ballId = 0;

    candidates.forEach((candidate, candIdx) => {
      for (let i = 0; i < candidate.ballCount; i++) {
        const x = WORLD_WIDTH / 2 + (Math.sin((seed + ballId) * 0.1) * 100);
        const y = 50 + ballId * (BALL_RADIUS * 2.5);

        const body = this.world.createBody({
          type: 'dynamic',
          position: Vec2(x, y),
          bullet: true,
        });

        body.createFixture({
          shape: Circle(BALL_RADIUS),
          density: 1.0,
          friction: 0.3,
          restitution: 0.4,
        });

        // Generate color based on candidate
        const hue = (candIdx * 137.5) % 360;
        const color = `hsl(${hue}, 70%, 60%)`;

        const ball: Ball = {
          body,
          name: candidate.name,
          originalWeight: candidate.weight,
          radius: BALL_RADIUS,
          color,
          alive: true,
          score: {
            progress: 0,
            stability: 0,
            events: 0,
          },
          finalScore: 0,
          isFinished: false,
        };

        body.setUserData(ball);
        this.balls.push(ball);
        ballId++;
      }
    });

    return this.balls;
  }

  step(dt: number, timeScale: number = 1.0) {
    this.world.step(dt * timeScale, 10, 10);

    // Update ball scores
    this.balls.forEach(ball => {
      if (!ball.alive) return;

      const vel = ball.body.getLinearVelocity();
      const speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y);

      // Progress score (how far down they've gone)
      ball.score.progress += ball.body.getPosition().y * 0.001;

      // Stability score (lower speed = more stable)
      if (speed < 0.2) {
        ball.score.stability += 1;
      }

      // Check if finished (reached bottom area)
      if (ball.body.getPosition().y > WORLD_HEIGHT - 150 && speed < 0.5) {
        ball.isFinished = true;
      }
    });
  }

  jumpToTopN(topN: number, seed: number): Ball[] {
    // Calculate final scores and rank
    this.balls.forEach(ball => {
      if (ball.alive) {
        ball.finalScore =
          ball.score.progress * 1.0 +
          ball.score.stability * 0.3 +
          ball.score.events * 0.5 +
          (Math.sin(seed + ball.body.getPosition().x) * 0.1); // Tiebreaker
      }
    });

    // Sort by score
    const aliveBalls = this.balls.filter(b => b.alive);
    aliveBalls.sort((a, b) => b.finalScore - a.finalScore);

    const survivors = aliveBalls.slice(0, topN);
    const eliminated = aliveBalls.slice(topN);

    // Remove eliminated balls
    eliminated.forEach(ball => {
      ball.alive = false;
      this.world.destroyBody(ball.body);
    });

    // Restage survivors to top
    survivors.forEach((ball, idx) => {
      const x = WORLD_WIDTH / 2 + ((idx - topN / 2) * BALL_RADIUS * 3);
      const y = 100;

      ball.body.setPosition(Vec2(x, y));
      ball.body.setLinearVelocity(Vec2(0, 0));
      ball.body.setAngularVelocity(0);

      // Reset scores for final round
      ball.score.progress = 0;
      ball.score.stability = 0;
      ball.score.events = 0;
      ball.finalScore = 0;
      ball.isFinished = false;
    });

    this.balls = this.balls.filter(b => b.alive);
    return survivors;
  }

  getAliveBalls(): Ball[] {
    return this.balls.filter(b => b.alive);
  }

  getWinner(): Ball | null {
    const finishedBalls = this.balls.filter(b => b.alive && b.isFinished);
    if (finishedBalls.length === 0) return null;

    // Winner is the one that reached bottom first
    finishedBalls.sort((a, b) => {
      // Lowest Y position wins
      return b.body.getPosition().y - a.body.getPosition().y;
    });

    return finishedBalls[0];
  }

  reset() {
    // Destroy all dynamic bodies
    this.balls.forEach(ball => {
      if (ball.body) {
        this.world.destroyBody(ball.body);
      }
    });
    this.balls = [];
  }

  getWorldBounds() {
    return {
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
    };
  }
}
