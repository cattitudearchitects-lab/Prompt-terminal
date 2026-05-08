export default function Logo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="512" height="512" rx="112" fill="#1F3E5B" />
      <path
        d="M286 149C253 133 214 133 181 148C148 163 122 189 107 224C92 259 90 298 103 334C116 370 143 400 178 417C213 434 253 435 288 421C323 407 351 380 366 345"
        stroke="white"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path d="M315 352L395 250" stroke="white" strokeWidth="34" strokeLinecap="round" />
      <path d="M365 309L401 352" stroke="white" strokeWidth="34" strokeLinecap="round" />
    </svg>
  );
}
