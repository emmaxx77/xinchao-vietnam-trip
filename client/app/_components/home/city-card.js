'use client'
import Link from 'next/link'
import Image from 'next/image'
import style from './city-card.module.scss'

export default function CityCard({ href, title, img }) {
  return (
    <Link href={href || '#'} className={`${style.cityCard} flex-shrink-0`}>
      <div className={style.media}>
        <Image src={img} alt={title} fill className={style.img} />
      </div>

      <div className={style.cityTitle}>{title}</div>
    </Link>
  )
}
