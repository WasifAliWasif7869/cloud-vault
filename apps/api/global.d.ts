declare global {
  namespace Express {
    export interface Response {
      unauthorized: (message: string) => void
      badRequest: (message: string) => void
      forbidden: (message: string) => void
      ok: (data: Record<"message", string> & Record<string, unknown>) => void
    }
  }
}

export {}
