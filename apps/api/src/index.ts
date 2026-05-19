import { connectToDB } from "./db/connection.js"
import { createApp } from "./app.js"
import { config } from "./config/index.js"

const app = createApp()

await connectToDB()

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`)
})
