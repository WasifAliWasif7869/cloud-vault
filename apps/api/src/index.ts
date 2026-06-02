import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import connectToRedis from "./redis/index.js";

const app = createApp();

await connectToDB();
await connectToRedis();

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
