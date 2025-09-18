'use client'
import { useEffect, useRef } from 'react'
import Image from 'next/image'
import style from './intro.module.scss'

import gsap from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
gsap.registerPlugin(MotionPathPlugin)

export default function Intro({ onComplete }) {
  const introRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline({ onComplete })

    tl.from(
      '.text1 .char',
      {
        autoAlpha: 0,
        y: -30,
        stagger: 0.15,
        duration: 0.12,
        ease: 'circ.out',
      },
      0
    )

    tl.from(
      '.text2 .char',
      {
        autoAlpha: 0,
        y: -30,
        stagger: 0.15,
        duration: 0.12,
        ease: 'circ.out',
      },
      1.2
    )

    // 起飛
    tl.fromTo(
      `.${style.plane}`,
      { x: '65vw', y: '35vh', autoAlpha: 0 }, // 起始點
      {
        duration: 2.5,
        autoAlpha: 1,
        ease: 'none',
        motionPath: {
          path: [
            { x: '50vw', y: '20vh' },
            { x: '35vw', y: '35vh' },
          ],
          curviness: 1,
        },
      },
      0.1
    )

    tl.fromTo(
      `.${style.logo}`,
      { autoAlpha: 0, scale: 0.8 },
      { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power3.out' },
      0.7
    )

    // 全畫面停留
    tl.to(
      `.${style.intro}`,
      {
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.out',
        onComplete,
      },
      '+=0.3'
    )

    return () => tl.kill()
  }, [])

  return (
    <div ref={introRef} className={style.intro}>
      <div className={style.plane}>
        <Image src="/dogbrown.png" alt="plane" width={62} height={50} />
      </div>
      <div className={style.content}>
        <div className={style.text}>
          <p className="text2">
            {'從心橋開始'.split('').map((char, i) => (
              <span key={i} className="char">
                {char}
              </span>
            ))}
          </p>
          <p className="text1">
            {'讓你的越南旅行'.split('').map((char, i) => (
              <span key={i} className="char">
                {char}
              </span>
            ))}
          </p>
        </div>
        <h1 className={style.logo}>
          <Image src="/logo-pc-light.png" alt="plane" width={90} height={40} />
        </h1>
      </div>
    </div>
  )
}
