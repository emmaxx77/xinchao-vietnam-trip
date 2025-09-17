'use client'
import React from 'react'
import { useMemo } from 'react'
import { useState } from 'react'

import style from './calender.module.scss'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCaretLeft, faCaretRight } from '@fortawesome/free-solid-svg-icons'

export default function Calender({
  value, // 選中的日期：Date 或 null
  startDate = null, //最早可選日
  endDate = null, //最晚可選日
  onChange = () => {}, // (date: Date) => void}) {
}) {
  const date = new Date()
  date.setHours(0, 0, 0, 0) // 歸零，避免時間差
  const [year, setYear] = useState(date.getFullYear())
  const [month, setMonth] = useState(date.getMonth() + 1)

  const days = useMemo(() => {
    const first = new Date(year, month - 1, 1)
    const firstWeekday = first.getDay() // 0(日)~6(六)
    const lastDate = new Date(year, month, 0).getDate()
    const cells = []

    // 前導空白
    for (let i = 0; i < firstWeekday; i++) cells.push(null)
    // 當月日期
    for (let d = 1; d <= lastDate; d++) {
      cells.push(new Date(year, month - 1, d))
    }
    // 尾端補足到 6x7（可選，若不需要可省略）
    while (cells.length % 7 !== 0) cells.push(null)
    return cells
  }, [year, month])

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()

  // 把傳進來的 start / end 轉成 Date
  const start = startDate ? new Date(startDate) : null
  const end = endDate ? new Date(endDate) : null

  // 判斷是否在可選範圍
  const isInRange = (d) => {
    if (!d || !start || !end) return true
    return d >= start && d <= end
  }

  const prevMonth = () => {
    if (month === 1) {
      setYear(year - 1)
      setMonth(12)
    } else {
      setMonth(month - 1)
    }
  }

  const nextMonth = () => {
    if (month === 12) {
      setYear(year + 1)
      setMonth(1)
    } else {
      setMonth(month + 1)
    }
  }

  return (
    <div className={style.calender}>
      <div className={style.cal}>
        <div className={style.calHead}>
          <button onClick={prevMonth} className={style.btnMonth}>
            <FontAwesomeIcon icon={faCaretLeft} className={style.icon} />
          </button>
          <div className={style.calTitle}>
            {year} 年 {month} 月
          </div>
          <button onClick={nextMonth} className={style.btnMonth}>
            <FontAwesomeIcon icon={faCaretRight} className={style.icon} />
          </button>
        </div>

        <div
          className={style.calGrid}
          role="grid"
          aria-label={`${year}年${month}月`}
        >
          {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
            <div key={w} className={style.calWd} role="columnheader">
              {w}
            </div>
          ))}

          {days.map((d, i) => {
            const active = d && isSameDay(d, value)
            const isToday = d && isSameDay(d, date)
            const disabled = d && !isInRange(d)

            return (
              <div
                key={i}
                className={`${style.calCell} ${active ? style.isActive : ''}`}
                role="gridcell"
              >
                {d ? (
                  <button
                    type="button"
                    className={`${style.calDay} ${active ? style.isActive : ''} ${disabled ? style.isDisable : ''} ${isToday ? style.isToday : ''} `}
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => {
                      console.log('你點到的日期 d:', d)
                      onChange(d)

                      console.log(
                        'd:',
                        d?.toDateString(),
                        'value:',
                        value?.toDateString(),
                        '比對結果:',
                        isSameDay(d, value)
                      )
                    }}
                  >
                    {d.getDate()}
                  </button>
                ) : (
                  <span className={style.calEmpty} aria-hidden="true" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
