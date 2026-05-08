import express from "express"
import router from "./router.js"
import connectToDB from "./utils/db/connect-db.js"

const app = express()
const PORT = process.env.PORT || 4000

await connectToDB()

app.get("/", (req, res) => {
  return res.end(`Hello World`)
})
app.use("/api/v1", router)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
