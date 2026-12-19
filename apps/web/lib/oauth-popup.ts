import { toast } from "sonner";

export const OAUTH_CALLBACK_OK = "OK";
export const OAUTH_CALLBACK_ERROR_PREFIX = "ERROR:";
export const OAUTH_CALLBACK_SESSION_LIMIT = "SESSION_LIMIT";

const POPUP_FEATURES = "popup,width=500,height=650";
const CLOSED_POLL_MS = 500;
const CLOSED_GRACE_MS = 500;

interface OpenOAuthPopupOptions {
  url: string;
  name: string;
  provider: string;
}

function popupError(message: string) {
  toast.error(message);
  return new Error(message);
}

export function openOAuthPopup({ url, name, provider }: OpenOAuthPopupOptions) {
  const popup = window.open(url, name, POPUP_FEATURES);

  if (!popup) {
    return Promise.reject(
      popupError(`Allow popups for this site to complete ${provider}.`),
    );
  }

  return new Promise<string>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      settled = true;
      window.removeEventListener("message", onMessage);
      window.clearInterval(closedTimer);
    };

    const onMessage = (event: MessageEvent<string>) => {
      if (event.origin !== window.location.origin) return;

      if (
        event.data === OAUTH_CALLBACK_OK ||
        event.data === OAUTH_CALLBACK_SESSION_LIMIT
      ) {
        cleanup();
        resolve(event.data);
        return;
      }

      if (event.data?.startsWith?.(OAUTH_CALLBACK_ERROR_PREFIX)) {
        const message = event.data.slice(OAUTH_CALLBACK_ERROR_PREFIX.length);
        cleanup();
        reject(popupError(message || `${provider} failed. Please try again.`));
      }
    };

    const closedTimer = window.setInterval(() => {
      if (!popup.closed) return;
      window.clearInterval(closedTimer);
      window.setTimeout(() => {
        if (settled) return;
        cleanup();
        reject(popupError(`${provider} was cancelled.`));
      }, CLOSED_GRACE_MS);
    }, CLOSED_POLL_MS);

    window.addEventListener("message", onMessage);
  });
}
