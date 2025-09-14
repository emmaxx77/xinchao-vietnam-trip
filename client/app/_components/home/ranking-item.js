import style from './ranking-item.module.scss'
import Image from 'next/image'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faStar,
  faFlag,
  faLocationDot,
  faStarOfLife,
} from '@fortawesome/free-solid-svg-icons'
import { createPortal } from 'react-dom'

export default function RankItem({
  // id, 之後需要抓產品id
  href,
  num,
  img,
  name,
  text,
  score,
  count,
  price,
  subCate,
  region,
  act,
  city,
  duration,
}) {
  return (
    // 之後這邊要修改抓產品id
    <Link href={href} className={style.topItem}>
      <div className={style.itemImg}>
        <div className={style.itemNumber}>{num}</div>
        <Image
          src={img}
          alt="熱門商品圖片"
          width={200}
          height={140}
          style={{ objectFit: 'cover' }}
        />
      </div>
      <div className={style.itemInfo}>
        <h5>{name.substring(0, 18)} ...</h5>
        <p>{text.substring(0, 40)} ...</p>
        <div className={style.other}>
          <div className={style.score}>
            <FontAwesomeIcon icon={faStar} className={style.starIcon} />
            {Number(score).toFixed(1)}({count})
          </div>
          <div className={style.price}>{price}</div>
        </div>
      </div>

      {/* hover 提示區塊 */}
      <div className={style.hoverInfo}>
        <p>
          <FontAwesomeIcon icon={faFlag} className={style.icon} />
          行程亮點：{subCate || act}
        </p>
        <p>
          <FontAwesomeIcon icon={faLocationDot} className={style.icon} />
          地點：{region} / {city}
        </p>
        {duration && (
          <p>
            <FontAwesomeIcon icon={faStarOfLife} className={style.icon} />
            天數：約 {duration} 天
          </p>
        )}
        <p>
          <FontAwesomeIcon icon={faStar} className={style.icon} />
          {Number(score).toFixed(1)} | {count} 則評論
        </p>
      </div>
    </Link>
  )
}
