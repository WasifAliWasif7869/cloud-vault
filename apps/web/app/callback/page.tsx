"use client";
import { useLayoutEffect } from "react";
import {
  OAUTH_CALLBACK_ERROR_PREFIX,
  OAUTH_CALLBACK_OK,
  OAUTH_CALLBACK_SESSION_LIMIT,
} from "@/lib/oauth-popup";

export default function Callback() {
  useLayoutEffect(() => {
    if (!window.opener) return;
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    const message = error
      ? `${OAUTH_CALLBACK_ERROR_PREFIX}${error}`
      : params.get("status") === "session-limit"
        ? OAUTH_CALLBACK_SESSION_LIMIT
        : OAUTH_CALLBACK_OK;
    window.opener.postMessage(message, window.location.origin);
    window.close();
  });
  return null;
}
