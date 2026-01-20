import type { Ball } from './types';
import type { PhysicsEngine } from './physics';

export class Renderer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  worldWidth: number;
  worldHeight: number;
  scale: number = 1;

  constructor(canvas: HTMLCanvasElement, worldWidth: number, worldHeight: number) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.updateCanvasSize();
  }

  updateCanvasSize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.scale = Math.min(
      this.canvas.width / this.worldWidth,
      this.canvas.height / this.worldHeight
    );

    this.ctx.scale(dpr, dpr);
  }

  clear(transparent: boolean = false) {
    if (transparent) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.ctx.fillStyle = '#1a1a2e';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  renderFrame(engine: PhysicsEngine, phase: 'A' | 'B' | 'C', transparent: boolean = false) {
    this.clear(transparent);

    const offsetX = (this.canvas.width / window.devicePixelRatio - this.worldWidth * this.scale) / 2;
    const offsetY = 20;

    this.ctx.save();
    this.ctx.translate(offsetX, offsetY);

    // Apply phase-specific effects
    if (phase === 'C') {
      this.renderSpotlight();
    }

    // Render pegs
    this.renderPegs(engine);

    // Render balls
    engine.balls.forEach(ball => {
      if (ball.alive) {
        this.renderBall(ball);
      }
    });

    // Render goal zones
    this.renderGoalZones();

    this.ctx.restore();
  }

  private renderPegs(engine: PhysicsEngine) {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';

    for (const peg of engine.pegs) {
      const pos = peg.getPosition();
      const x = pos.x * this.scale;
      const y = pos.y * this.scale;

      this.ctx.beginPath();
      this.ctx.arc(x, y, 4 * this.scale, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  private renderBall(ball: Ball) {
    const pos = ball.body.getPosition();
    const x = pos.x * this.scale;
    const y = pos.y * this.scale;
    const radius = ball.radius * this.scale;

    // Ball shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Ball gradient
    const gradient = this.ctx.createRadialGradient(
      x - radius / 3,
      y - radius / 3,
      0,
      x,
      y,
      radius
    );
    gradient.addColorStop(0, this.lightenColor(ball.color, 40));
    gradient.addColorStop(0.5, ball.color);
    gradient.addColorStop(1, this.darkenColor(ball.color, 20));

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Name on ball
    this.ctx.fillStyle = 'white';
    this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.lineWidth = 2;
    this.ctx.font = `bold ${Math.max(8, radius * 0.5)}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    let displayName = ball.name;
    if (displayName.length > 6) {
      displayName = displayName.substring(0, 5) + '..';
    }

    this.ctx.strokeText(displayName, x, y);
    this.ctx.fillText(displayName, x, y);
  }

  private renderGoalZones() {
    const slotCount = 9;
    const slotWidth = (this.worldWidth / slotCount) * this.scale;
    const y = (this.worldHeight - 100) * this.scale;

    const colors = ['#ef4444', '#f97316', '#fbbf24', '#a3e635', '#22c55e', '#a3e635', '#fbbf24', '#f97316', '#ef4444'];

    for (let i = 0; i < slotCount; i++) {
      const x = i * slotWidth;

      this.ctx.fillStyle = colors[i] + '33';
      this.ctx.fillRect(x, y, slotWidth, 100 * this.scale);

      // Divider
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
      this.ctx.lineTo(x, y + 100 * this.scale);
      this.ctx.stroke();

      // Rank label
      const rank = Math.abs(Math.floor(slotCount / 2) - i) + 1;
      this.ctx.fillStyle = 'white';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`${rank}위`, x + slotWidth / 2, y + 50 * this.scale);
    }
  }

  private renderSpotlight() {
    // Vignette effect for final phase
    const gradient = this.ctx.createRadialGradient(
      this.worldWidth * this.scale / 2,
      this.worldHeight * this.scale / 2,
      0,
      this.worldWidth * this.scale / 2,
      this.worldHeight * this.scale / 2,
      this.worldWidth * this.scale
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.5)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.worldWidth * this.scale, this.worldHeight * this.scale);
  }

  renderWinner(winner: Ball, transparent: boolean = false) {
    if (transparent) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } else {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    const centerX = this.canvas.width / (window.devicePixelRatio || 1) / 2;
    const centerY = this.canvas.height / (window.devicePixelRatio || 1) / 2;

    // Winner box
    this.ctx.fillStyle = 'linear-gradient(to bottom, #fbbf24, #f59e0b)';
    this.ctx.fillRect(centerX - 200, centerY - 100, 400, 200);

    // Border
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(centerX - 200, centerY - 100, 400, 200);

    // "Winner" text
    this.ctx.fillStyle = 'white';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('🏆 우승자 🏆', centerX, centerY - 40);

    // Winner name
    this.ctx.font = 'bold 36px Arial';
    this.ctx.fillText(winner.name, centerX, centerY + 20);
  }

  downloadAsImage() {
    const link = document.createElement('a');
    link.download = `roulette-result-${Date.now()}.png`;
    link.href = this.canvas.toDataURL('image/png');
    link.click();
  }

  private lightenColor(color: string, percent: number): string {
    const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (match) {
      const [, h, s, l] = match;
      return `hsl(${h}, ${s}%, ${Math.min(100, parseInt(l) + percent)}%)`;
    }
    return color;
  }

  private darkenColor(color: string, percent: number): string {
    const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (match) {
      const [, h, s, l] = match;
      return `hsl(${h}, ${s}%, ${Math.max(0, parseInt(l) - percent)}%)`;
    }
    return color;
  }
}
