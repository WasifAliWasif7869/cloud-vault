"use client";
import { useLayoutEffect } from "react";
import {
  OAUTH_CALLBACK_ERROR_PREFIX,
  OAUTH_CALLBACK_OK,
} from "@/lib/oauth-popup";

export default function Callback() {
  useLayoutEffect(() => {
    if (!window.opener) return;
    const error = new URLSearchParams(window.location.search).get("error");
    window.opener.postMessage(
      error ? `${OAUTH_CALLBACK_ERROR_PREFIX}${error}` : OAUTH_CALLBACK_OK,
      window.location.origin,
    );
    window.close();
  });
  return null;
}
