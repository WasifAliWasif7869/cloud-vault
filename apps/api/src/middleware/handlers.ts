import type { Request, Response } from "express"

export const AttachHandlers = (req: Request, res: Response) => {
  res.badRequest = function (message: string = "Invalid Payload") {
    this.status(400).json({ success: false, message })
  }

  res.unauthorized = function (message: string = "User is not authenticated") {
    this.status(401).json({ success: false, message })
  }

  res.forbidden = function (message: string = "User is not authorized") {
    this.status(403).json({ success: false, message })
  }
}
