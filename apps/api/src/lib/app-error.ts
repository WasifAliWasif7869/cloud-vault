/**
 * Typed error used by the service layer to signal an HTTP failure.
 * Services throw these; `errorMiddleware` translates them into responses,
 * keeping controllers and services free of `res.*` handling for failures.
 */
export class AppError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }

  static badRequest(message: string = "Invalid Payload") {
    return new AppError(400, message);
  }

  static unauthorized(message: string = "User is not authenticated") {
    return new AppError(401, message);
  }

  static forbidden(message: string = "User is not authorized") {
    return new AppError(403, message);
  }

  static notFound(message: string = "Resource not found") {
    return new AppError(404, message);
  }

  static internal(message: string = "Something went wrong!!") {
    return new AppError(500, message);
  }

  static insufficientStorage(message: string = "Not enough storage available") {
    return new AppError(507, message);
  }
}
