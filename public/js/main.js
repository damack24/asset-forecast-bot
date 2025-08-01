document.getElementById('forecastForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const name = document.getElementById('assetName').value;
  const ethValue = parseFloat(document.getElementById('ethValue').value);
  const years = parseInt(document.getElementById('years').value);

  // Basic growth prediction logic (10% annual)
  const growthRate = 0.10;
  const estimatedValue = ethValue * Math.pow(1 + growthRate, years);

  document.getElementById('forecastTitle').textContent = name;
  document.getElementById('currentValue').textContent = ethValue.toFixed(2);
  document.getElementById('forecastYears').textContent = years;
  document.getElementById('predictedValue').textContent = estimatedValue.toFixed(2);
});
