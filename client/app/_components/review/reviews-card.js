'use client'
import React from 'react'
import Image from 'next/image'
import style from './reviews-card.module.scss'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar, faPenToSquare } from '@fortawesome/free-solid-svg-icons'
import { Modal, Carousel } from 'react-bootstrap'
import { useReview } from '@/hooks/use-review'
import ReviewModal from './review-modal.js'
import {Alert} from '../alert.js'


export default function Reviews({ products = [], getOneTrip }) {
  const [show, setShow] = useState(false)
  const [index, setIndex] = useState(0)
  const [currentImages, setCurrentImages] = useState([])
  const [showEdit, setShowEdit] = useState(false)
  const [editReview, setEditReview] = useState(null) // 目前正在編輯的評論
  const { updateReview } = useReview()
  const [myId, setMyId] = useState(null)

  useEffect(() => {
    const fetchMyId = async () => {
      const token = localStorage.getItem('reactLoginToken')
      if (!token) return

      const res = await fetch('http://localhost:3005/api/reviews/me/id', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await res.json()
      if (result.status === 'success') {
        setMyId(result.data.id)
      }
    }
    fetchMyId()
  }, [])

  const isOwner = (review) => myId && myId === review.user_id

  const handleShow = (i, images) => {
    setCurrentImages(images)
    setIndex(i)
    setShow(true)
  }

  const handleEditSubmit = async (reviewId, reviewData) => {
    const formData = new FormData()

    if (reviewData.rating) formData.append('rating', reviewData.rating)
    if (reviewData.title) formData.append('title', reviewData.title)
    if (reviewData.content) formData.append('content', reviewData.content)

    if (reviewData.images && reviewData.images.length > 0) {
      reviewData.images.forEach((file) => formData.append('images', file))
    }

    console.log('handleEditSubmit 收到:', reviewId, formData)

    const result = await updateReview(reviewId, formData)

    if (result.status === 'success') {
      Alert.success('評論已更新')
      await getOneTrip()
      setShowEdit(false)
    } else {
      Alert.error(result.message || '更新失敗')
    }
  }

  return (
    <div>
      {products.map((v) => (
        <div key={v.id} className={style.review}>
          <div className={style.userSec}>
            <div className={style.user}>
              <div className={style.userImage}>
                <Image
                  src={
                    v.avatar_url
                      ? v.avatar_url.startsWith('http') // 判斷是不是完整的 Google URL
                        ? v.avatar_url
                        : `http://localhost:3005/${v.avatar_url}` // 本地上傳的頭像
                      : '/user-img/avatar2.png' // 預設大頭貼
                  }
                  fill
                  alt="頭貼"
                />
              </div>
              <div className={style.userInfo}>
                <p>{v.nickname}</p>
                <div className={style.score}>
                  <div className={style.star}>
                    {/* 用分數決定要顯示(active)幾顆星星 */}
                    {[...Array(5)].map((_, i) => (
                      <FontAwesomeIcon
                        key={i}
                        icon={faStar}
                        className={`${style.starIcon} ${
                          i < v.rating ? style.active : ''
                        }`}
                      />
                    ))}
                  </div>
                  <p>{new Date(v.created_at).toLocaleDateString('zh-TW')}</p>
                </div>
              </div>
            </div>
            {isOwner(v) && (
              <button
                onClick={() => {
                  setEditReview(v)
                  setShowEdit(true)
                }}
              >
                <FontAwesomeIcon
                  icon={faPenToSquare}
                  className="mt-2"
                  style={{ color: 'var(--success-500)' }}
                />
              </button>
            )}
          </div>
          <div className={style.title}>{v.title}</div>
          <div className={style.content}>
            <p>{v.content}</p>
            {v.images.length > 0 && (
              <div className={style.reviewImages}>
                {v.images.map((img, i) => (
                  <div key={i} className={style.imgWrapper}>
                    <Image
                      src={
                        img.startsWith('/uploads')
                          ? `http://localhost:3005${img}` // 使用者上傳的
                          : `/review_img/${img}` // 前端假資料
                      }
                      alt={`評論照片 ${i + 1}`}
                      fill
                      onClick={() => handleShow(i, v.images)}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>
                ))}
              </div>
            )}
            <Modal show={show} onHide={() => setShow(false)} size="lg" centered>
              <Modal.Body className="p-0">
                <Carousel activeIndex={index} onSelect={(i) => setIndex(i)}>
                  {currentImages.map((img, i) => (
                    <Carousel.Item key={i}>
                      <Image
                        src={
                          img.startsWith('/uploads')
                            ? `http://localhost:3005${img}` // 使用者上傳的
                            : `/review_img/${img}` // 前端假資料
                        }
                        className="d-block w-100"
                        alt={`評論圖片 ${i + 1}`}
                        width={1280}
                        height={960}
                        style={{ objectFit: 'cover', maxHeight: '70vh' }}
                      />
                    </Carousel.Item>
                  ))}
                </Carousel>
              </Modal.Body>
            </Modal>
          </div>
        </div>
      ))}

      {showEdit && (
        <ReviewModal
          mode="edit"
          review={editReview}
          show={showEdit}
          handleClose={() => setShowEdit(false)}
          onSubmit={handleEditSubmit}
        />
      )}
    </div>
  )
}
