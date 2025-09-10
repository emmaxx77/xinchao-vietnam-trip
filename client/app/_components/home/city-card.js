'use client'
import Link from 'next/link'
import Image from 'next/image'
import style from './city-card.module.scss'

export default function CityCard({ href, title, img }) {
  return (
    <Link href={href || '#'} className={`${style.cityCard} flex-shrink-0`}>
      <Image
        src={img}
        alt={title}
        width={256}
        height={256}
        className="object-fit-cover"
      />
      <div className={style.cityTitle}>{title}</div>
    </Link>
  )
}
