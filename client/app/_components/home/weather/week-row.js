'use client'
import styles from './weather.module.scss'

function DayCard({ dow, date, icon, label, temp }) {
  return (
    <div className={styles.card}>
      <div className={styles.dow}>{dow}</div>
      <div className={styles.date}>{date}</div>
      <div className={styles.icon} aria-hidden>
        {icon}
      </div>
      <div className={styles.badge}>{label}</div>
      <div className={styles.temp}>{temp}</div>
    </div>
  )
}

export default function WeekRow({ days = [] }) {
  return (
    <div className={styles.row}>
      {days.map((d, i) => (
        <DayCard key={i} {...d} />
      ))}
    </div>
  )
}
