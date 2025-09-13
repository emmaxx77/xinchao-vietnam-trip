'use client'

import { Carousel } from 'react-bootstrap'
import Image from 'next/image'

export default function ImgCarousel({
  images = [],
  product = {},
  imgPath = '/ticket_img', // 預設值，父元素沒傳imgPath才會用
}) {
  if (!images.length) return <div>無圖片</div>

  // 判斷圖片是存後端還是前端
  const getImageUrl = (path) => {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      `http://localhost:3005/uploads/${imgPath}/`

    if (!path) {
      return '/ticket_img/default.png' // 提供一個前端的預設圖片
    }

    // 如果檔名長度超過25，表示是後端上傳的新圖片
    if (path.length > 25) {
      return `${backendUrl}${path}`
    }

    // 否則，視為舊的假資料圖片(票券)或行程圖片，使用父元素傳入的 imgPath
    return `${imgPath}/${path}`
  }

  return (
    <Carousel>
      {images.map((img, index) => (
        <Carousel.Item key={img.id || index}>
          <div style={{ width: '100%', height: '585px', position: 'relative' }}>
            <Image
              src={getImageUrl(img.path)}
              alt={img.text || product.name || '越南風光'}
              className="d-block w-100"
              fill
              style={{ objectFit: 'cover' }}
              priority={index === 0} // 只優先加載第一張
              //不會浪費資源去優先加載輪播中的其他圖片，改善 Largest Contentful Paint (LCP) 分數，對 SEO 和頁面性能有幫助
              sizes="(max-width: 768px) 100vw, 50vw" // RWD 載入最佳化
            />
          </div>
        </Carousel.Item>
      ))}
    </Carousel>
  )
}
