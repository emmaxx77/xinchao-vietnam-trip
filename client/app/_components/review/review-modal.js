'use client'

import style from './review-modal.module.scss'

import { useEffect, useState } from 'react'
import Image from 'next/image.js'
import { usePathname } from 'next/navigation'

import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Modal from 'react-bootstrap/Modal'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import {Alert} from '../alert.js'

export default function ReviewModal({
  mode = '', //選新增或編輯
  show,
  review = {},
  handleClose,
  onSubmit,
  getOneTrip,
}) {
  const isEdit = mode === 'edit'

  const [rating, setRating] = useState(0) // 目前選幾顆星
  const [hover, setHover] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [files, setFiles] = useState([])

  // 帶上原本評論的值
  useEffect(() => {
    if (isEdit && review && review.id) {
      setRating(review.rating ?? 0)
      setTitle(review.title ?? '')
      setContent(review.content ?? '')
      setFiles(review.images ?? [])
    } else if (!isEdit) {
      setRating(0)
      setTitle('')
      setContent('')
      setFiles([])
    }
  }, [isEdit, review, show])

  // 上傳圖片
  const handleFileChange = (e) => {
    setFiles([...e.target.files])
  }

  const handleSubmit = () => {
    if (!rating || !content) {
      Alert.info('請填寫評分與內容')
      return
    }

    // 把資料交回父層(review-section)
    if (isEdit) {
      onSubmit(review.id, {
        rating,
        title,
        content,
        images: files,
      })
    } else {
      // 新增的時候review.id是null
      onSubmit({
        rating,
        title,
        content,
        images: files,
      })
    }

    console.log('要上傳的檔案：', [...files])

    setRating(0)
    setTitle('')
    setContent('')
    setFiles([])
  }

  return (
    <>
      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header>
          <Modal.Title className="text-primary">
            {isEdit ? '編輯評論' : '新增評論'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Label className="mb-3 ms-1">評分</Form.Label>
          <div className={style.star}>
            {[...Array(5)].map((star, i) => {
              const currentRating = i + 1
              return (
                <FontAwesomeIcon
                  key={i}
                  icon={faStar}
                  className={style.starIcon}
                  color={
                    currentRating <= (hover || rating)
                      ? 'var(--warning-500)'
                      : '#c2c2c2'
                  }
                  onClick={() => {
                    setRating(currentRating)
                  }}
                  onMouseEnter={() => setHover(currentRating)}
                  onMouseLeave={() => setHover(null)}
                />
              )
            })}
          </div>
          <Form>
            <Form.Group
              className="mb-3 ms-1"
              controlId="exampleForm.ControlInput1"
            >
              <Form.Label>
                標題<span style={{ fontSize: '12px' }}> (非必填)</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Form.Group>
            <Form.Group
              className="mb-3 ms-1"
              controlId="exampleForm.ControlTextarea1"
            >
              <Form.Label>內容</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </Form.Group>

            {/* 上傳圖片欄位 */}
            <Form.Group controlId="formFile" className="mb-3">
              <Form.Label>上傳圖片</Form.Label>
              <Form.Control
                type="file"
                name="images"
                accept="image/*"
                onChange={handleFileChange}
                multiple
              />
            </Form.Group>

            {/* 圖片預覽區塊 */}
            {files && files.length > 0 && (
              <div className="mt-2 d-flex gap-4 justify-content-center flex-wrap">
                {files.map((file, i) => {
                  if (!file) return null
                  // 如果是 File 物件 → 預覽本地新上傳的
                  if (file instanceof File) {
                    return (
                      <Image
                        key={i}
                        src={URL.createObjectURL(file)}
                        alt={`預覽-${i}`}
                        width={200}
                        height={150}
                        style={{ objectFit: 'cover', borderRadius: '4px' }}
                      />
                    )
                  }

                  // 如果是字串 → 預覽後端存的舊圖片
                  return (
                    <Image
                      key={i}
                      src={
                        file.startsWith('/uploads')
                          ? `http://localhost:3005${file}` // 真實上傳過的圖
                          : `/review_img/${file}` // 假資料
                      }
                      alt={`評論圖片-${i}`}
                      width={200}
                      height={150}
                      style={{ objectFit: 'cover', borderRadius: '4px' }}
                    />
                  )
                })}
              </div>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            取消
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {!isEdit ? '送出評論' : '編輯評論'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
