'use client'
import Link from 'next/link'
import Image from 'next/image'
import style from './category-card.module.scss'

export default function CategoryCard({
  href = '#',
  title,
  text,
  img,
  type = 'small',
}) {
  return (
     <Link
      href={href}
      className={`${style.categoryCard} ${style[type]} flex-shrink-0`}
      aria-label={title}
    >
      {/* 媒體容器用 aspect-ratio，Image 用 fill */}
      <div className={style.media}>
        <Image
          src={img}
          alt={title}
          fill
          sizes="(max-width: 768px) 70vw, 257px"
          className={style.img}
          priority={false}
        />
      </div>

      <div className={style.titleBox}>
        <h4>{title}</h4>
        <p>{text}</p>
      </div>
    </Link>
  )
}
