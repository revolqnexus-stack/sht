/** Agency credit, same mark as the other Revolq sites. */
export function MadeByRevolq() {
  return (
    <a
      href="https://revol-q.vercel.app"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center text-mist transition-colors duration-300 hover:text-ivory"
    >
      <span className="sr-only">
        Made with love by Revolq, digital agency, Kerala
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 180 28"
        fill="none"
        aria-hidden="true"
        className="h-7 w-[180px]"
      >
        <text
          x="0"
          y="18"
          fontSize="9"
          letterSpacing="0.12em"
          fill="currentColor"
          opacity="0.7"
          fontWeight="500"
          fontFamily="var(--font-mono-stack)"
        >
          MADE WITH
        </text>
        <path
          d="M73 9.5 C73 7.6 71.6 6 69.8 6 C68.8 6 67.9 6.5 67.3 7.3 C66.7 6.5 65.8 6 64.8 6 C63 6 61.6 7.6 61.6 9.5 C61.6 12.5 67.3 17 67.3 17 C67.3 17 73 12.5 73 9.5Z"
          fill="currentColor"
          opacity="0.85"
        />
        <text
          x="77"
          y="18"
          fontSize="9"
          letterSpacing="0.12em"
          fill="currentColor"
          opacity="0.7"
          fontWeight="500"
          fontFamily="var(--font-mono-stack)"
        >
          BY
        </text>
        <text
          x="95"
          y="19"
          fontSize="11"
          letterSpacing="0.18em"
          fill="currentColor"
          fontWeight="700"
          fontFamily="var(--font-mono-stack)"
        >
          REVOLQ
        </text>
        <polygon
          points="172,8 175,12 172,16 169,12"
          fill="currentColor"
          opacity="0.6"
        />
      </svg>
    </a>
  );
}
