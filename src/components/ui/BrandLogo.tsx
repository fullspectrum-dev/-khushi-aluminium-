/**
 * Redrawn from the Khushi Aluminium signboard & business card description:
 * Black "K" crossed by a red swoosh inside a white oval.
 */
export function BrandLogo({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="44" cy="27" rx="42" ry="25" fill="#FFFFFF" stroke="#17191A" strokeWidth="2.5" />
      <ellipse cx="44" cy="27" rx="38.2" ry="21.4" stroke="#D3221C" strokeWidth="1" strokeOpacity="0.45" />
      {/* Bold geometric K */}
      <path
        d="M29 11H37.2V24.6L50.4 11H60.8L46.1 26L61.8 43H51.1L37.2 28.1V43H29V11Z"
        fill="#17191A"
      />
      {/* Red swoosh crossing the K */}
      <path
        d="M11.5 34.8C22.5 24.4 45.8 18.8 75.8 17.5C51.6 22.8 31.8 29.8 15.8 40.4L11.5 34.8Z"
        fill="#D3221C"
      />
    </svg>
  );
}
