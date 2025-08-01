document.addEventListener("DOMContentLoaded", () => {
  const forecastBtn = document.getElementById("getForecast");
  const slugInput = document.getElementById("slugInput");
  const result = document.getElementById("forecastResult");

  forecastBtn.addEventListener("click", async () => {
    const slug = slugInput.value.trim();
    if (!slug) {
      result.innerText = "Please enter a valid asset slug.";
      return;
    }

    result.innerText = "Fetching forecast...";

    try {
      const response = await fetch(`/api/price/${slug}`);
      const data = await response.json();

      if (data.floorPrice !== undefined) {
        result.innerHTML = `
          <p><strong>Slug:</strong> ${slug}</p>
          <p><strong>Floor Price:</strong> ${data.floorPrice} ETH</p>
        `;
      } else {
        result.innerText = "Unable to fetch floor price.";
      }
    } catch (err) {
      console.error(err);
      result.innerText = "An error occurred while fetching forecast.";
    }
  });
});
