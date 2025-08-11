// Wait until DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
    const connectButton = document.getElementById("connectWalletBtn");
    const walletAddressDisplay = document.getElementById("walletAddress");

    // Check if MetaMask is installed
    if (typeof window.ethereum === 'undefined') {
        connectButton.innerText = "Install MetaMask";
        connectButton.onclick = () => {
            window.open("https://metamask.io/download/", "_blank");
        };
        return;
    }

    // Connect wallet
    connectButton.onclick = async () => {
        try {
            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts"
            });
            const account = accounts[0];
            walletAddressDisplay.innerText = `Connected: ${account}`;

            // Optional: Send wallet to backend for verification
            await fetch("/save-wallet", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ wallet: account })
            });
        } catch (error) {
            console.error("MetaMask connection failed", error);
        }
    };
});
