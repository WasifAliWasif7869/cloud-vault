import crypto from "crypto"

export const tryFn = async <T>(
  callback: () => Promise<T>
): Promise<[Error, null] | [null, Awaited<T>]> => {
  try {
    const result = await callback()
    return [null, result]
  } catch (err) {
    if (err instanceof Error) return [err, null]
    return [err as Error, null]
  }
}

export const generateUUID = () => crypto.randomUUID()
