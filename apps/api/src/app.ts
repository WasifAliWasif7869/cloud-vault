import express, { type Express } from "express"
import { v1Router } from "./api/v1/index.js"
import { notFoundMiddleware } from "./middleware/not-found.middleware.js"
import { errorMiddleware } from "./middleware/error.middleware.js"
import cors from "cors"
import { AttachHandlers } from "./middleware/handlers.js"
import cookieParser from "cookie-parser"
import { useragentMiddleware } from "express-useragent"
export const createApp: () => Express = () => {
  const app = express()
  app.use(cookieParser())
  app.use(cors({ origin: "http://localhost:3000", credentials: true }))
  app.use(AttachHandlers)
  app.use(express.json())
  app.use(useragentMiddleware())
  app.use(express.urlencoded({ extended: true }))

  app.get("/", (_req, res) => {
    res.send("OK")
  })

  app.use("/api/v1", v1Router)

  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}
