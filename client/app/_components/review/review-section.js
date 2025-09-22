'use client'
import Reviews from './reviews-card.js'
import TotalReviews from './total-reviews.js'
import style from './review-section.module.scss'

import { Dropdown } from 'react-bootstrap'
import { useState, useMemo, useEffect } from 'react'
import { useRef } from 'react'
import ReviewModal from './review-modal.js'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons'

import { useReview } from '@/hooks/use-review.js'
import { useAuth } from '@/hooks/use-auth.js'
import {Alert} from '../alert.js'


export default function ReviewSection({
  mode = '',
  itemId = '',
  reviews = [],
  getOneTrip,
}) {
  const [sortType, setSortType] = useState('')
  const [page, setPage] = useState(1)
  const [show, setShow] = useState(false)

  const { addReview } = useReview()

  const perpage = 5
  const scroll2here = useRef(null)
  const isFirstRender = useRef(true)

  const { user } = useAuth()

  useEffect(() => {
    setPage(1)
  }, [sortType])

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return // 第一次跳過
    }

    if (scroll2here.current) {
      scroll2here.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [page])

  // 使用新增api
  const handleSubmitReview = async (reviewData) => {
    try {
      const formData = new FormData()

      if (mode === 'trip') {
        formData.append('trip_id', itemId)
      } else {
        formData.append('ticket_id', itemId)
      }

      if (reviewData) {
        if (reviewData.rating) formData.append('rating', reviewData.rating)
        if (reviewData.title) formData.append('title', reviewData.title)
        if (reviewData.content) formData.append('content', reviewData.content)
        // 判斷是否有圖片
        if (reviewData.images && reviewData.images.length > 0) {
          reviewData.images.forEach((file) => formData.append('images', file))
        }
      }

      const result = await addReview(formData)
      console.log('後端回應:', result)

      if (result.status === 'success') {
        Alert.success('評論新增成功！')
        await getOneTrip()
        setShow(false)
      } else {
        Alert.error(result.message || '新增評論失敗')
      }
    } catch (err) {
      console.error('新增失敗', err)
    }
  }

  // useMemo
  const sortedReviews = useMemo(() => {
    let sorted = [...reviews]
    if (sortType === 'rating_desc') {
      sorted.sort((a, b) => b.rating - a.rating)
    } else if (sortType === 'rating_asc') {
      sorted.sort((a, b) => a.rating - b.rating)
    } else if (sortType === 'newest') {
      sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }
    return sorted
  }, [reviews, sortType])

  // 新增評論判斷有沒有登入
  const handleOpenModal = () => {
    if (!user) {
      Alert.info('請先登入才能新增評論！')
      return
    }
    setShow(true)
  }

  // 每頁顯示五筆(0, 5)
  const paginatedReviews = sortedReviews.slice(
    (page - 1) * perpage,
    page * perpage
  )

  return (
    <>
      <div className={style.reviewSec}>
        <div className={style.title}>
          <TotalReviews reviews={reviews} />
          <div className={style.right}>
            <button
              variant="warning"
              className={style.newBtn}
              onClick={handleOpenModal}
            >
              我要評論
            </button>
            <Dropdown onSelect={(eventKey) => setSortType(eventKey)}>
              <Dropdown.Toggle id="sortDropdown" className={style.select}>
                {sortType === ''
                  ? '請選擇'
                  : sortType === 'rating_desc'
                    ? '評價由高到低'
                    : sortType === 'rating_asc'
                      ? '評價由低到高'
                      : '最新'}
              </Dropdown.Toggle>

              <Dropdown.Menu className={style.selectMenu}>
                <Dropdown.Item eventKey="rating_desc">
                  評價由高到低
                </Dropdown.Item>
                <Dropdown.Item eventKey="rating_asc">
                  評價由低到高
                </Dropdown.Item>
                <Dropdown.Item eventKey="newest">最新</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
        {/* 取排序過後的分頁來傳進products */}
        <div ref={scroll2here} className={style.scrollTarget}>
          {paginatedReviews.length > 0 ? (
            <Reviews
              products={paginatedReviews}
              review={reviews}
              getOneTrip={getOneTrip}
            />
          ) : (
            <p className={style.noReviews}>目前還沒有評論，快來發表吧！</p>
          )}
        </div>
        <div className={style.pagination}>
          <button
            disabled={page === 1}
            onClick={() => {
              setPage(page - 1)
            }}
          >
            <FontAwesomeIcon icon={faAngleLeft} />
          </button>
          <button
            disabled={page * perpage >= sortedReviews.length}
            onClick={() => {
              setPage(page + 1)
            }}
          >
            <FontAwesomeIcon icon={faAngleRight} />
          </button>
        </div>

        {/* 新增評論的modal */}
        <ReviewModal
          mode="create"
          review={reviews}
          show={show}
          handleClose={() => setShow(false)}
          onSubmit={handleSubmitReview}
        />
      </div>
    </>
  )
}
