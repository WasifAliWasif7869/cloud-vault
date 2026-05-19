declare global {
  namespace Express {
    export interface Response {
      unauthorized: (message: string) => void
      badRequest: (message: string) => void
      forbidden: (message: string) => void
    }
  }
}

export {}
