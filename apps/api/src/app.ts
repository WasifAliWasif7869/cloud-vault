import express, { type Express } from "express"
import { v1Router } from "./api/v1/index.js"
import { notFoundMiddleware } from "./middleware/not-found.middleware.js"
import { errorMiddleware } from "./middleware/error.middleware.js"
import cors from "cors"
import { AttachHandlers } from "./middleware/handlers.js"

export const createApp: () => Express = () => {
  const app = express()
  app.use(AttachHandlers)
  app.use(cors({ origin: "http://localhost:3000", credentials: true }))
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.get("/", (_req, res) => {
    res.send("OK")
  })

  app.use("/api/v1", v1Router)

  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}
