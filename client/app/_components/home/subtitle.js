import style from './subtitle.module.scss'

export default function Subtitle({ children }) {
  return (
    <div className={style.subtitle}>
      <h3>{children}</h3>
    </div>
  )
}
