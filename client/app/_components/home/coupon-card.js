'use client'

import Link from 'next/link'
import Image from 'next/image'
import style from './coupon-card.module.scss'

export default function CouponCard({
  id,
  img,
  href = '/coupons',
  alt = '優惠',
}) {
  if (!img) {
    console.error('[CouponCard] 缺少 img', { id, href })
  }
  return (
    <Link href={href} className={`${style.imageCard} flex-shrink-0`}>
      <div className={style.media}>
        <Image fill src={img} alt={alt} className={style.img} />
      </div>
    </Link>
  )
}
