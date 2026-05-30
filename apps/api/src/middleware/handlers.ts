import type { NextFunction, Request, Response } from "express"

export const AttachHandlers = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.badRequest = function (message: string = "Invalid Payload") {
    this.status(400).json({ success: false, message })
  }

  res.unauthorized = function (message: string = "User is not authenticated") {
    this.status(401).json({ success: false, message })
  }

  res.forbidden = function (message: string = "User is not authorized") {
    this.status(403).json({ success: false, message })
  }

  res.notFound = function (message: string = "Resource not found") {
    this.status(404).json({ success: false, message })
  }

  res.internalServerError = function (
    message: string = "Something went wrong!!"
  ) {
    this.status(500).json({ success: false, message })
  }

  res.ok = function (
    data: Record<"message", string> & Record<string, unknown>
  ) {
    this.status(200).json({ success: true, ...data })
  }
  next()
}
