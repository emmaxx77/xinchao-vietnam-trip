'use client'
import React from 'react'
import style from './total-reviews.module.scss'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'

// 要放在review-section做合併

export default function TotalReviews({ reviews = [] }) {
  const total = reviews.length

  const average =
    total > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)
      : '0.0'
  console.log('reviews:', reviews)

  return (
    <div className={style.total}>
      <div className={style.score}>
        <span>{average}</span>
      </div>
      <div className={style.right}>
        <div className={style.star}>
          {[...Array(5)].map((_, i) => (
            <FontAwesomeIcon
              key={i}
              icon={faStar}
              className={`${style.starIcon} ${i < Math.round(average) ? style.active : ''}`}
            />
          ))}
        </div>
        <h6>{total} 則旅客評價</h6>
      </div>
    </div>
  )
}
