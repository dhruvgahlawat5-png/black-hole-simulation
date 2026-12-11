const canvas = document.getElementById('spacetimeCanvas');
const context = canvas.getContext('2d');
const massSlider = document.getElementById('massSlider');
const massOutput = document.getElementById('massOutput');
const radiusOutput = document.getElementById('radiusOutput');

const GRAVITATIONAL_CONSTANT = 6.6743e-11;
const SPEED_OF_LIGHT = 299792458;
const SOLAR_MASS_KG = 1.98847e30;
const MAX_MASS_SOLAR = Number(massSlider.max);
const DEPTH_COMPRESSION = 0.28;

function schwarzschildRadiusKm(massInSolarMasses) {
  const massKg = massInSolarMasses * SOLAR_MASS_KG;
  return (2 * GRAVITATIONAL_CONSTANT * massKg) / (SPEED_OF_LIGHT ** 2) / 1000;
}

function drawBackground(width, height) {
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#0b1422');
  background.addColorStop(0.62, '#0b111c');
  background.addColorStop(1, '#080c14');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  for (let i = 0; i < 54; i += 1) {
    const x = (i * 97.37 + 23) % width;
    const y = (i * 53.11 + 17) % height;
    const radius = i % 9 === 0 ? 1.4 : 0.7;
    context.fillStyle = 'rgba(177, 202, 226, ' + (0.12 + (i % 4) * 0.045) + ')';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

function drawBlackHole(massInSolarMasses) {
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width;
  const height = bounds.height;
  if (width === 0 || height === 0) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.round(width * pixelRatio);
  const targetHeight = Math.round(height * pixelRatio);
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  drawBackground(width, height);

  const schwarzschildRadius = schwarzschildRadiusKm(massInSolarMasses);
  const largestRadius = schwarzschildRadiusKm(MAX_MASS_SOLAR);
  const outerRadius = 5 * schwarzschildRadius;
  const scale = Math.min(
    (width * 0.41) / (5 * largestRadius),
    (height * 0.44) / (4 * largestRadius)
  );
  const centerX = width * 0.5;
  const baseY = height * 0.8;
  const horizonRadiusPx = schwarzschildRadius * scale;

  function project(radiusKm, angle) {
    const heightKm = 2 * Math.sqrt(
      schwarzschildRadius * Math.max(0, radiusKm - schwarzschildRadius)
    );
    return {
      x: centerX + radiusKm * scale * Math.cos(angle),
      y: baseY - heightKm * scale +
        radiusKm * scale * DEPTH_COMPRESSION * Math.sin(angle)
    };
  }

  const glow = context.createRadialGradient(
    centerX, baseY, 2,
    centerX, baseY, Math.max(80, outerRadius * scale * 1.45)
  );
  glow.addColorStop(0, 'rgba(255, 165, 95, 0.12)');
  glow.addColorStop(0.48, 'rgba(71, 176, 192, 0.055)');
  glow.addColorStop(1, 'rgba(8, 12, 20, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  const spokeCount = 28;
  for (let spoke = 0; spoke < spokeCount; spoke += 1) {
    const angle = (Math.PI * 2 * spoke) / spokeCount;
    context.beginPath();
    for (let step = 0; step <= 90; step += 1) {
      const fraction = step / 90;
      const radiusKm = schwarzschildRadius * (1.015 + (5 - 1.015) * fraction);
      const point = project(radiusKm, angle);
      if (step === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    }
    context.strokeStyle = spoke % 4 === 0
      ? 'rgba(119, 213, 214, 0.28)'
      : 'rgba(119, 213, 214, 0.14)';
    context.lineWidth = spoke % 4 === 0 ? 1.15 : 0.8;
    context.stroke();
  }

  const ringCount = 30;
  for (let ring = 0; ring <= ringCount; ring += 1) {
    const fraction = ring / ringCount;
    const radiusKm = schwarzschildRadius * (1.015 + (5 - 1.015) * fraction);
    const heightKm = 2 * Math.sqrt(
      schwarzschildRadius * Math.max(0, radiusKm - schwarzschildRadius)
    );
    const centerY = baseY - heightKm * scale;
    const radiusX = radiusKm * scale;
    const radiusY = radiusX * DEPTH_COMPRESSION;

    context.beginPath();
    context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    context.strokeStyle = ring % 5 === 0
      ? 'rgba(129, 221, 219, 0.48)'
      : 'rgba(116, 192, 203, 0.23)';
    context.lineWidth = ring % 5 === 0 ? 1.15 : 0.75;
    context.stroke();
  }

  context.save();
  context.shadowColor = 'rgba(255, 185, 112, 0.7)';
  context.shadowBlur = 19;
  context.fillStyle = '#03060b';
  context.beginPath();
  context.ellipse(
    centerX, baseY, horizonRadiusPx, horizonRadiusPx * DEPTH_COMPRESSION,
    0, 0, Math.PI * 2
  );
  context.fill();
  context.restore();

  context.beginPath();
  context.ellipse(
    centerX, baseY, horizonRadiusPx, horizonRadiusPx * DEPTH_COMPRESSION,
    0, 0, Math.PI * 2
  );
  context.strokeStyle = 'rgba(255, 190, 121, 0.95)';
  context.lineWidth = 1.5;
  context.stroke();

  context.font = '600 10px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
  context.fillStyle = 'rgba(232, 207, 176, 0.9)';
  context.fillText(
    'EVENT HORIZON',
    Math.min(centerX + horizonRadiusPx + 13, width - 112),
    Math.min(baseY + 4, height - 16)
  );

  context.font = '10px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
  context.fillStyle = 'rgba(159, 184, 205, 0.64)';
  context.fillText('r = 5 rₛ', 18, height - 18);
}

function updateSimulation() {
  const mass = Number(massSlider.value);
  const radiusKm = schwarzschildRadiusKm(mass);

  massOutput.value = String(mass);
  massOutput.textContent = String(mass);
  radiusOutput.textContent = radiusKm.toFixed(1);
  drawBlackHole(mass);
}

massSlider.addEventListener('input', updateSimulation);
window.addEventListener('resize', updateSimulation);

updateSimulation();
