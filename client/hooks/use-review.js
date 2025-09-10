'use client'

import { useContext, createContext, useState } from 'react'

const ReviewContext = createContext(null)
ReviewContext.displayName = 'ReviewContext'

export function ReviewProvider({ children }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addReview = async (formData) => {
    const API = `http://localhost:3005/api/reviews`
    const appKey = 'reactLoginToken'
    const token = localStorage.getItem(appKey)
    console.log('送出的 token:', token)

    setLoading(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const result = await res.json()
      return result

      // if (result.status === 'success') {
      //   return { success: true, data: result }
      // } else {
      //   throw new Error(result.message || '新增評論失敗')
      // }
    } catch (error) {
      console.log(`新增評論失敗: ${error.message}`)

      setError(error)
      return { success: false, message: error.message }
    } finally {
      setLoading(false)
    }
  }

  const updateReview = async (reviewId, formData) => {
    const API = `http://localhost:3005/api/reviews/${reviewId}`
    const appKey = 'reactLoginToken'
    const token = localStorage.getItem(appKey)
    console.log('送出的 token:', token)

    setLoading(true)
    try {
      const res = await fetch(API, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      console.log('updateReview 收到:', reviewId, formData instanceof FormData)
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1])
      }

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const result = await res.json()
      return result
    } catch (error) {
      console.log(`更新評論失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    } finally {
      setLoading(false)
    }
  }

  return (
    <ReviewContext.Provider
      value={{
        addReview,
        updateReview,
        loading,
        error,
      }}
    >
      {children}
    </ReviewContext.Provider>
  )
}

export const useReview = () => useContext(ReviewContext)
