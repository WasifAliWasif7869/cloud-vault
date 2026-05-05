import "./utils/config.js"
import express from "express"
import v1Router from "./api-v1/main-router.js"

const app = express()
const PORT = process.env.PORT || 4000

app.get("/", (req, res) => {
  return res.end(`Hello World`)
})
app.use("/api/v1", v1Router)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
