'use client'
import React from 'react'
import style from './notice.module.scss'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleExclamation, faHeart } from '@fortawesome/free-solid-svg-icons'

// 在其他頁面引入使用的時候把取出來的notices陣列設定在屬性上就可以了

export default function Notice({ notices = [] }) {
  return (
    <div className={style.noticeBlock}>
      <h4>
        <FontAwesomeIcon icon={faCircleExclamation} />
        注意事項
      </h4>

      {notices.map((notice) => {
        return (
          <ul key={notice.id}>
            <li>
              <FontAwesomeIcon icon={faHeart} className={style.heartIcon} />
              <p>{notice.text}</p>
            </li>
          </ul>
        )
      })}
    </div>
  )
}
