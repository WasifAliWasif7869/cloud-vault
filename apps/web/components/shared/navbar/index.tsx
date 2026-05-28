import React from "react";
import KeyboardShortcuts from "./keyboard-shortcuts";
import Profile from "./profile";
import ThemeToggle from "./theme-toggle";

export default function Navbar() {
  return (
    <div className="section-wrapper h-15 border-b flex flex-row items-center justify-end gap-2">
      <KeyboardShortcuts />
      <ThemeToggle />
      <Profile />
    </div>
  );
}
