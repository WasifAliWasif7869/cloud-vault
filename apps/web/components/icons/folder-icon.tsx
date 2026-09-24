import { useId } from "react";

export default function FolderIcon(props: SVGProps) {
  /* The gradient ids used to be global constants on an icon that renders dozens
     of times per page. That only worked because every instance was identical —
     a single tinted folder would have leaked its gradient to all of them. */
  const id = useId();
  const backGradient = `folder-back-${id}`;
  const frontGradient = `folder-front-${id}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width="128"
      height="128"
      {...props}
    >
      <defs>
        <linearGradient id={backGradient} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--folder-base)" />
          <stop offset="100%" stopColor="var(--folder-base-dark)" />
        </linearGradient>
        <linearGradient id={frontGradient} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--folder-base-light)" />
          <stop offset="100%" stopColor="var(--folder-base)" />
        </linearGradient>
      </defs>

      <path
        d="M 6 12 C 6 9.8 7.8 8 10 8 L 22 8 C 23.5 8 24.9 8.8 25.5 10.1 L 28 15 L 54 15 C 56.2 15 58 16.8 58 19 L 58 50 C 58 52.2 56.2 54 54 54 L 10 54 C 7.8 54 6 52.2 6 50 Z"
        fill={`url(#${backGradient})`}
      />

      <path
        d="M 6 23 L 58 23 L 58 28 L 6 28 Z"
        fill="var(--folder-base-dark)"
        opacity="0.35"
      />

      <path
        d="M 4 26 C 4 24.3 5.3 23 7 23 L 57 23 C 58.7 23 60 24.3 60 26 L 58 50 C 57.6 52.3 55.6 54 53.3 54 L 10.7 54 C 8.4 54 6.4 52.3 6 50 Z"
        fill={`url(#${frontGradient})`}
      />

      <path
        d="M 7 23 L 57 23 C 58.7 23 60 24.3 60 26 L 59.8 27 C 59.8 25.3 58.5 24 56.8 24 L 7.2 24 C 5.5 24 4.2 25.3 4.2 27 L 4 26 C 4 24.3 5.3 23 7 23 Z"
        fill="var(--window-border)"
      />
    </svg>
  );
}
