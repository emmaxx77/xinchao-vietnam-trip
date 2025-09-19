'use client'
import { useEffect, useRef } from 'react'
import Image from 'next/image'
import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
gsap.registerPlugin(MotionPathPlugin)

export default function DogPlane() {
  const wrapperRef = useRef(null) // 控制飛機與虛線位子
  const pathRef = useRef(null)

  useEffect(() => {
    // 飛機浮動
    gsap.to(wrapperRef.current, {
      y: '+=15', // 向下移動 15px
      duration: 1.5, // 每次移動時間
      ease: 'sine.inOut',
      repeat: -1, // 無限循環
      yoyo: true, // 來回
    })

    gsap.to(pathRef.current, {
      strokeDashoffset: -200, // 移動虛線
      duration: 8,
      ease: 'linear',
      repeat: -1,
    })
  }, [])

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '200px',
        padding: '0 20px',
      }}
    >
      {/* 飄動的虛線 */}
      <svg
        viewBox="0 0 400 100"
        style={{
          position: 'absolute',
          width: '100%',
          height: '100px',
          top: '-20',
          left: '83',
        }}
      >
        <path
          ref={pathRef}
          d="M 0 50 Q 70 20, 140 50 T 290 50" // 波浪路徑
          stroke="#923819"
          strokeWidth="2"
          strokeDasharray="5 15" // 虛線
          fill="none"
        />
      </svg>
      <Image src="/dogbrown.png" alt="plane" width={62} height={50} />
    </div>
  )
}
