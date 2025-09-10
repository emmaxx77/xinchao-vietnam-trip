'use client'
import styles from './weather.module.scss'

export default function CityTabs({ cities = [], active, onChange }) {
  return (
    <div className={styles.tabBlock}>
      <div className={styles.tabs}>
        {cities.map((c) => (
          <button
            key={c}
            type="button"
            className={`${styles.tab} ${active === c ? styles.active : ''}`}
            onClick={() => onChange?.(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className={styles.divider} />
    </div>
  )
}
