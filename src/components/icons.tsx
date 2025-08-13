import type { SVGProps } from 'react';

export function DataLensLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14.5 12a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1 5 0Z" />
      <path d="M7 12c0 2.39.81 4.58 2.18 6.24a1 1 0 0 0 1.64 0A10.38 10.38 0 0 0 17 12a10.38 10.38 0 0 0-6.18-6.24a1 1 0 0 0-1.64 0C7.81 7.42 7 9.61 7 12Z" />
      <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" />
    </svg>
  );
}
