import crypto from "crypto"

export const tryFn = async <T>(
  callback: () => Promise<T>
): Promise<[Error | null, Awaited<T> | null]> => {
  try {
    const result = await callback()
    return [null, result]
  } catch (err) {
    if (err instanceof Error) return [err, null]
    return [new Error(String(err)), null]
  }
}

export const generateUUID = () => crypto.randomUUID()
