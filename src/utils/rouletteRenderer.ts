import type { RouletteItem } from '../types';

export class RouletteRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private centerX: number;
  private centerY: number;
  private radius: number;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');
    this.ctx = ctx;

    // Set canvas size
    this.updateCanvasSize();
    this.centerX = this.canvas.width / 2;
    this.centerY = this.canvas.height / 2;
    this.radius = Math.min(this.centerX, this.centerY) - 20;
  }

  updateCanvasSize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.ctx.scale(dpr, dpr);

    this.centerX = rect.width / 2;
    this.centerY = rect.height / 2;
    this.radius = Math.min(this.centerX, this.centerY) - 20;
  }

  drawWheel(items: RouletteItem[], rotation: number = 0) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (items.length === 0) {
      this.drawEmptyWheel();
      return;
    }

    const anglePerItem = (Math.PI * 2) / items.length;

    // Draw segments
    items.forEach((item, index) => {
      const startAngle = rotation + index * anglePerItem - Math.PI / 2;
      const endAngle = startAngle + anglePerItem;

      // Draw segment
      this.ctx.beginPath();
      this.ctx.moveTo(this.centerX, this.centerY);
      this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fillStyle = item.color;
      this.ctx.fill();

      // Draw border
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // Draw text
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);
      this.ctx.rotate(startAngle + anglePerItem / 2);
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';

      // Adjust font size based on item count
      const fontSize = Math.max(12, Math.min(24, this.radius / items.length * 1.5));
      this.ctx.font = `bold ${fontSize}px sans-serif`;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 3;

      const textRadius = this.radius * 0.7;
      this.ctx.strokeText(item.label, textRadius, 0);
      this.ctx.fillText(item.label, textRadius, 0);

      this.ctx.restore();
    });

    // Draw center circle
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, 30, 0, Math.PI * 2);
    this.ctx.fillStyle = '#333333';
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    // Draw pointer at top
    this.drawPointer();
  }

  drawPointer() {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    // Inverted triangle pointer pointing down (toward wheel)
    this.ctx.beginPath();
    this.ctx.moveTo(0, -this.radius + 15); // Point at bottom (toward wheel)
    this.ctx.lineTo(-20, -this.radius - 15); // Top left
    this.ctx.lineTo(20, -this.radius - 15); // Top right
    this.ctx.closePath();

    this.ctx.fillStyle = '#ff0000';
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawEmptyWheel() {
    // Draw empty circle
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = '#f0f0f0';
    this.ctx.fill();
    this.ctx.strokeStyle = '#cccccc';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Draw text
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.font = '24px sans-serif';
    this.ctx.fillStyle = '#999999';
    this.ctx.fillText('항목을 추가하세요', this.centerX, this.centerY);
  }

  // Draw zoomed view of the winning area
  drawZoomedView(items: RouletteItem[], rotation: number, zoomLevel: number = 2.5) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw dark background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const anglePerItem = (Math.PI * 2) / items.length;
    const zoomedRadius = this.radius * zoomLevel;

    // Move the center down so only the top edge of the wheel is visible
    // This makes the winning pointer area fill most of the screen
    const offsetY = zoomedRadius * 0.65; // Push center down to show top edge

    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY + offsetY);

    // Draw all segments
    items.forEach((item, index) => {
      const startAngle = rotation + index * anglePerItem - Math.PI / 2;
      const endAngle = startAngle + anglePerItem;

      // Draw segment
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.arc(0, 0, zoomedRadius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fillStyle = item.color;
      this.ctx.fill();

      // Draw border
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 4;
      this.ctx.stroke();

      // Draw text
      this.ctx.save();
      this.ctx.rotate(startAngle + anglePerItem / 2);
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';

      const fontSize = Math.max(24, 42);
      this.ctx.font = `bold ${fontSize}px sans-serif`;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 5;

      const textRadius = zoomedRadius * 0.7;
      this.ctx.strokeText(item.label, textRadius, 0);
      this.ctx.fillText(item.label, textRadius, 0);

      this.ctx.restore();
    });

    this.ctx.restore();

    // Draw pointer at the original position (top of screen)
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY + offsetY);

    // Larger inverted triangle pointer
    this.ctx.beginPath();
    this.ctx.moveTo(0, -zoomedRadius + 25); // Point at bottom (toward wheel)
    this.ctx.lineTo(-35, -zoomedRadius - 25); // Top left
    this.ctx.lineTo(35, -zoomedRadius - 25); // Top right
    this.ctx.closePath();

    this.ctx.fillStyle = '#ff0000';
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 5;
    this.ctx.stroke();

    this.ctx.restore();

    // Draw "확대 보기 중..." text
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 28px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('🔍 확대 보기 중...', this.centerX, 50);
  }

  getWinningItem(items: RouletteItem[], rotation: number): RouletteItem | null {
    if (items.length === 0) return null;

    const anglePerItem = (Math.PI * 2) / items.length;
    const normalizedRotation = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

    // The pointer is at the top (270 degrees or -PI/2)
    // We need to find which segment is under the pointer
    const pointerAngle = Math.PI / 2; // Top of circle
    const adjustedRotation = (normalizedRotation + pointerAngle) % (Math.PI * 2);

    const winningIndex = Math.floor(adjustedRotation / anglePerItem);
    return items[winningIndex % items.length];
  }
}
