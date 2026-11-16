const SESSION_COOKIE = "sid";
const SESSION_TOKEN = /^[a-f0-9]{64}$/;

const readCookie = (request: Request, name: string) =>
  request.headers
    .get("Cookie")
    ?.split(";")
    .map((part) => part.trim().split("="))
    .find(([key]) => key === name)?.[1];

export const readSessionToken = (request: Request) => {
  const token = readCookie(request, SESSION_COOKIE);
  return token && SESSION_TOKEN.test(token) ? token : null;
};
