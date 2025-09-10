import style from './ranking-item.module.scss'
import Image from 'next/image'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'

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
        <h5>{name}</h5>
        <p>{text.substring(0, 30)} ...</p>
        <div className={style.other}>
          <div className={style.score}>
            <FontAwesomeIcon icon={faStar} className={style.starIcon} />
            {Number(score).toFixed(1)}({count})
          </div>
          <div className={style.price}>{price}</div>
        </div>
      </div>
    </Link>
  )
}
