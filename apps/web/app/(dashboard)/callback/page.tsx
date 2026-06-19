"use client";
import { useLayoutEffect } from "react";

export default function Callback() {
  useLayoutEffect(() => {
    if (window.opener) {
      window.opener.postMessage("OK");
      window.close();
    }
  });
  return null;
}
