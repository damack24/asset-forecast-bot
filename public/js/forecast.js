document.getElementById('forecastForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('assetName').value;
  const value = parseFloat(document.getElementById('ethValue').value);
  const years = parseInt(document.getElementById('forecastYears').value);

  const estimatedGrowthRate = 0.18; // Approx 18% compounded annual growth
  const futureValue = value * Math.pow(1 + estimatedGrowthRate, years);

  document.getElementById('nameDisplay').innerText = name;
  document.getElementById('currentDisplay').innerText = value.toFixed(2);
  document.getElementById('forecastDisplay').innerText = futureValue.toFixed(2);
  document.getElementById('yearDisplay').innerText = years;
  document.getElementById('result').classList.remove('hidden');
});
