// iLourSari - Simple Chart Drawing Utility

function drawLineChart(canvas, data, options = {}) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  // Default options
  const chartOptions = {
    lineColor: '#22c55e',
    pointColor: '#16a34a',
    pointRadius: 5,
    gridColor: '#e2e8f0',
    textColor: '#64748b',
    padding: 40,
    ...options
  };

  // Clear canvas
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (!data || data.length === 0) {
    ctx.fillStyle = chartOptions.textColor;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data available', width / 2, height / 2);
    return;
  }

  const padding = chartOptions.padding;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  // Find min and max values
  const values = data.map(d => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values, 0);
  const range = maxValue - minValue;

  // Draw grid lines and labels
  ctx.strokeStyle = chartOptions.gridColor;
  ctx.lineWidth = 1;
  ctx.fillStyle = chartOptions.textColor;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';

  // Y-axis labels
  for (let i = 0; i <= 5; i++) {
    const y = padding + (graphHeight * (5 - i)) / 5;
    const value = minValue + (range * i) / 5;

    // Grid line
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();

    // Label
    ctx.fillText(Math.round(value).toString(), padding - 10, y + 4);
  }

  // Draw chart line
  ctx.strokeStyle = chartOptions.lineColor;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  data.forEach((point, index) => {
    const x = padding + (index / (data.length - 1)) * graphWidth;
    const y = padding + graphHeight - ((point.value - minValue) / range) * graphHeight;

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  // Draw points
  ctx.fillStyle = chartOptions.pointColor;
  data.forEach((point, index) => {
    const x = padding + (index / (data.length - 1)) * graphWidth;
    const y = padding + graphHeight - ((point.value - minValue) / range) * graphHeight;

    ctx.beginPath();
    ctx.arc(x, y, chartOptions.pointRadius, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw X-axis labels
  ctx.fillStyle = chartOptions.textColor;
  ctx.textAlign = 'center';
  ctx.font = '12px sans-serif';

  data.forEach((point, index) => {
    if (index % Math.ceil(data.length / 6) === 0 || index === data.length - 1) {
      const x = padding + (index / (data.length - 1)) * graphWidth;
      ctx.fillText(point.label, x, height - padding + 20);
    }
  });

  // Draw axes
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();
}

function generateWeeklyData() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day, index) => ({
    label: day,
    value: Math.floor(Math.random() * 4000) + 2000
  }));
}

function generateMonthlyData() {
  const data = [];
  for (let i = 1; i <= 30; i++) {
    data.push({
      label: `Day ${i}`,
      value: Math.floor(Math.random() * 5000) + 2000
    });
  }
  return data;
}

function generateYearlyData() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map(month => ({
    label: month,
    value: Math.floor(Math.random() * 60000) + 30000
  }));
}
