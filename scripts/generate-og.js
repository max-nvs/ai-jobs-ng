// Generate OG image for social sharing (1200x630)
// Run: node scripts/generate-og.js

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const W = 1200, H = 630;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

// Background
ctx.fillStyle = '#0B1929';
ctx.fillRect(0, 0, W, H);

// Top green bar
ctx.fillStyle = '#008751';
ctx.fillRect(0, 0, W, 4);

// Bottom green bar
ctx.fillStyle = '#008751';
ctx.fillRect(0, H - 4, W, 4);

// Nigerian flag emoji area - green white green stripes (subtle, top right)
ctx.globalAlpha = 0.15;
ctx.fillStyle = '#008751';
ctx.fillRect(W - 120, 30, 30, 60);
ctx.fillStyle = '#FFFFFF';
ctx.fillRect(W - 90, 30, 30, 60);
ctx.fillStyle = '#008751';
ctx.fillRect(W - 60, 30, 30, 60);
ctx.globalAlpha = 1;

// Title
ctx.font = 'bold 48px Inter, Helvetica, Arial, sans-serif';
ctx.fillStyle = '#FFFFFF';
ctx.textAlign = 'left';
ctx.fillText('AI Exposure of the', 60, 100);
ctx.fillText('Nigerian Job Market', 60, 158);

// Subtitle
ctx.font = '24px Inter, Helvetica, Arial, sans-serif';
ctx.fillStyle = '#8899AA';
ctx.fillText('280 occupations scored for AI automation risk', 60, 210);

// Divider
ctx.fillStyle = '#1A3550';
ctx.fillRect(60, 240, W - 120, 1);

// Sample scores
const samples = [
  { job: 'Software Developer', score: 9, color: '#D4553A' },
  { job: 'Bank Teller', score: 6, color: '#C9A227' },
  { job: 'POS Agent', score: 3, color: '#1A4A6E' },
  { job: 'Okada Rider', score: 1, color: '#0E2A47' },
];

let y = 290;
for (const s of samples) {
  // Score circle
  ctx.beginPath();
  ctx.arc(95, y + 2, 26, 0, Math.PI * 2);
  ctx.fillStyle = s.color;
  ctx.fill();

  ctx.font = 'bold 22px Inter, Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(s.score + '', 95, y + 10);

  // Job title
  ctx.font = '22px Inter, Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#E8ECF0';
  ctx.textAlign = 'left';
  ctx.fillText(s.job, 140, y + 8);

  // Score bar
  const barX = 420, barW = 300, barH = 10, barY = y - 2;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = s.color;
  ctx.fillRect(barX, barY, barW * (s.score / 10), barH);

  // Score label
  ctx.font = '16px Inter, Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#8899AA';
  ctx.textAlign = 'left';
  ctx.fillText(s.score + '/10', barX + barW + 12, y + 6);

  y += 65;
}

// Live scoring callout
ctx.fillStyle = 'rgba(0,135,81,0.15)';
roundRect(ctx, 800, 270, 340, 120, 12);
ctx.fill();
ctx.strokeStyle = 'rgba(0,135,81,0.4)';
ctx.lineWidth = 1;
roundRect(ctx, 800, 270, 340, 120, 12);
ctx.stroke();

ctx.font = 'bold 18px Inter, Helvetica, Arial, sans-serif';
ctx.fillStyle = '#008751';
ctx.textAlign = 'left';
ctx.fillText('LIVE AI SCORING', 825, 310);

ctx.font = '15px Inter, Helvetica, Arial, sans-serif';
ctx.fillStyle = '#8899AA';
ctx.fillText('Type any job title and get', 825, 340);
ctx.fillText('an instant AI exposure score', 825, 362);
ctx.fillText('— even jobs not in the database', 825, 384);

// Stats at bottom
ctx.fillStyle = '#1A3550';
ctx.fillRect(60, H - 100, W - 120, 1);

const stats = [
  { label: 'OCCUPATIONS', value: '280' },
  { label: 'TOTAL JOBS', value: '80M' },
  { label: 'AVG SCORE', value: '3.6/10' },
  { label: 'HIGH RISK (7+)', value: '18%' },
];

let sx = 60;
for (const st of stats) {
  ctx.font = 'bold 28px Inter, Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.fillText(st.value, sx, H - 50);

  ctx.font = '11px Inter, Helvetica, Arial, sans-serif';
  ctx.fillStyle = '#8899AA';
  ctx.fillText(st.label, sx, H - 72);

  sx += 250;
}

// Footer
ctx.font = '14px Inter, Helvetica, Arial, sans-serif';
ctx.fillStyle = '#556677';
ctx.textAlign = 'right';
ctx.fillText('aiexposure.com.ng', W - 60, H - 55);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Save
const outPath = path.join(__dirname, '..', 'site', 'og-image.png');
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync(outPath, buffer);
console.log('OG image saved to', outPath);
console.log('Size:', (buffer.length / 1024).toFixed(0) + 'KB');
