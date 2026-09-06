const { chromium } = require("playwright");

const [width = "1280", height = "720"] = (process.env.RBI_SCREEN || "1280x720").split("x");

chromium
  .launchServer({
    headless: false,
    host: process.env.RBI_BROWSER_HOST || "0.0.0.0",
    port: Number(process.env.RBI_BROWSER_PORT || 5400),
    wsPath: process.env.RBI_BROWSER_WS_PATH || "/rbi",
    args: [
      `--window-size=${width},${height}`,
      "--window-position=0,0",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-infobars",
      "--hide-scrollbars",
      "--autoplay-policy=no-user-gesture-required",
    ],
  })
  .then((server) => {
    console.log(`RBI browser server listening on ${server.wsEndpoint()}`);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
