import React from 'react'

const sizes = {
  sm: {
    mark: 'h-8 w-8',
    text: 'text-lg',
    gap: 'gap-2'
  },
  md: {
    mark: 'h-8 w-8 sm:h-10 sm:w-10',
    text: 'text-xl sm:text-3xl',
    gap: 'gap-2 sm:gap-3'
  },
  lg: {
    mark: 'h-12 w-12',
    text: 'text-3xl',
    gap: 'gap-3'
  }
}

export function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox='0 0 64 64'
      role='img'
      aria-label='DailyBit icon'
      xmlns='http://www.w3.org/2000/svg'
    >
      <rect width='64' height='64' rx='16' fill='#FF4D2D' />
      <path d='M14 35h36c0 9.94-8.06 18-18 18S14 44.94 14 35Z' fill='#FFF9F6' />
      <rect x='11' y='31' width='42' height='4' rx='2' fill='#FFF9F6' />
      <path
        d='M25.5 26c0-3.5 3.5-4.5 3.5-8M35 26c0-3.5 3.5-4.5 3.5-8'
        stroke='#FFF9F6'
        strokeWidth='3.5'
        strokeLinecap='round'
        fill='none'
      />
    </svg>
  )
}

function BrandLogo({ size = 'md', inverted = false, className = '' }) {
  const sizing = sizes[size] || sizes.md

  return (
    <span className={`inline-flex items-center ${sizing.gap} ${className}`}>
      <BrandMark className={`${sizing.mark} shrink-0 drop-shadow-sm`} />
      <span
        className={`${sizing.text} font-extrabold leading-none tracking-tight ${
          inverted ? 'text-white' : 'text-[#252525]'
        }`}
      >
        Daily<span className={inverted ? 'text-[#ffd9d0]' : 'text-[#ff4d2d]'}>Bit</span>
      </span>
    </span>
  )
}

export default BrandLogo
