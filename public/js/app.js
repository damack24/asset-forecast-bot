document.getElementById('forecastForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const asset = document.getElementById('assetName').value;
  const current = parseFloat(document.getElementById('currentValue').value);
  const years = parseInt(document.getElementById('years').value);

  const growthRate = 0.18; // example average ETH growth rate (18%)
  const futureValue = current * Math.pow(1 + growthRate, years);

  document.getElementById('result').innerHTML = `
    <h3>${asset} Forecast</h3>
    <p>Current Value: ${current} ETH</p>
    <p>Estimated Value in ${years} years: ${futureValue.toFixed(2)} ETH</p>
  `;
});
