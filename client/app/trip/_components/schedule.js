'use client'

import React from 'react'
import style from './schedule.module.scss'
import Image from 'next/image'

import { useTrip } from '@/hooks/use-trip.js'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCircle,
  faHeart,
  faAlarmClock,
  faCircleCheck,
  faTree,
  faUtensils,
  faBus,
  faFaceSmileWink,
  faLandmark,
} from '@fortawesome/free-solid-svg-icons'

export default function Schedule() {
  const { schedule } = useTrip()

  // 用reduce()將schedule依照day_no 分組
  // 回傳物件，所以不能用map
  //{
  // 1: [ {行程A}, {行程B} ],
  // 2: [ {行程C}, {行程D} ]
  //}

  const grouped = schedule.reduce((acc, cur) => {
    if (!acc[cur.day_no]) acc[cur.day_no] = []
    acc[cur.day_no].push(cur)
    return acc
  }, {})

  // console.log(grouped)

  // 行程 icon 對照表
  const iconMap = {
    1: faAlarmClock,
    2: faCircleCheck,
    3: faTree,
    4: faUtensils,
    5: faBus,
    6: faFaceSmileWink,
    7: faLandmark,
  }

  return (
    <>
      <div className={`container d-flex flex-column gap-3 ${style.schedule}`}>
        {/* 將物件轉陣列 */}
        {Object.entries(grouped).map(([day, events]) => (
          <div key={day}>
            <span className={style.dayNo}>第{day}天</span>

            {events.map((v) => (
              <div key={v.id}>
                <div className={style.content}>
                  <div className={style.subtitle}>
                    <FontAwesomeIcon icon={faCircle} className={style.circle} />
                    <FontAwesomeIcon
                      icon={iconMap[v.icon_type] || faHeart}
                      className={style.scheduleIcon}
                    />
                    {v.subtitle} ({v.start_time.slice(0, 5)} ~{' '}
                    {v.end_time.slice(0, 5)})
                  </div>

                  <div className={style.text}>
                    <p className="mb-3">{v.description}</p>
                    {/* 判斷 file_name 是否有值 */}
                    {v.file_name && (
                      <Image
                        src={
                          v.file_name.startsWith('/uploads')
                            ? `http://localhost:3005${v.file_name}`
                            : `/trip_img/schedule_images/${v.file_name}`
                        }
                        className="d-block w-100"
                        alt={v.description}
                        width={800}
                        height={450}
                        style={{ objectFit: 'cover' }}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
