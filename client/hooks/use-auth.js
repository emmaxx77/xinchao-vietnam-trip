'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useContext, createContext, useState, useEffect } from 'react'
import { signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'

const AuthContext = createContext(null)
AuthContext.displayName = 'AuthContext'
const appKey = 'reactLoginToken'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const router = useRouter()
  const pathname = usePathname()
  const loginRoute = '/'
  const protectedRoutes = ['/member']
  const adminRoutes = ['/admin'] // 管理員專用路由

  // 判斷是否為管理員
  const isAdmin = (checkUser = user) => {
    return checkUser && checkUser.role === 'admin'
  }

  // 根據角色導向不同頁面
  const redirectAfterLogin = async (loginUser) => {
    if (isAdmin(loginUser)) {
      router.push('/admin') // 管理員去後台
    } else {
      router.push('/member') // 一般會員去會員中心
    }
  }

  // ========== Google 登入功能 ==========
  const loginWithGoogle = async () => {
    console.log('開始 Google 登入流程')

    try {
      // 使用 Firebase 進行 Google 登入
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user
      console.log('Firebase Google 登入成功:', user)

      // 取得 Firebase ID Token
      const idToken = await user.getIdToken()
      console.log('取得 Firebase ID Token')

      // 發送到後端 API 進行驗證和整合
      const API = 'http://localhost:3005/api/users/google-login'
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Firebase-Token': idToken,
        },
        body: JSON.stringify({
          firebaseUid: user.uid,
          email: user.email,
          name: user.displayName,
          photoURL: user.photoURL,
        }),
      })

      const backendResult = await res.json()
      console.log('後端 Google 登入回應:', backendResult)

      if (backendResult.status === 'success') {
        // 儲存後端 JWT Token
        localStorage.setItem(appKey, backendResult.data.token)

        // 立即更新用戶狀態
        // 找到你了 臭bug
        // setUser(backendResult.data.user)

        return {
          success: true,
          message: 'Google 登入成功！',
          user: backendResult.data.user,
        }
      } else {
        // 如果後端失敗，登出 Firebase
        await firebaseSignOut(auth)
        return {
          success: false,
          message: backendResult.message || 'Google 登入失敗',
        }
      }
    } catch (error) {
      console.error('Google 登入錯誤:', error)

      // 處理用戶取消登入的情況
      if (error.code === 'auth/popup-closed-by-user') {
        return { success: false, message: '登入已取消' }
      }

      return { success: false, message: '登入過程中發生錯誤，請稍後再試' }
    }
  }

  // ========== 登入功能 ==========
  const login = async (email, password) => {
    console.log(`在 use-auth 中登入, ${email}`)

    const API = 'http://localhost:3005/api/users/login'
    const formData = new FormData()

    formData.append('email', email)
    formData.append('password', password)

    try {
      const res = await fetch(API, {
        method: 'POST',
        body: formData,
      })
      const result = await res.json()
      console.log('登入回應:', result)

      if (result.status === 'success') {
        const token = result.data.token

        // setUser(result.data.user)
        localStorage.setItem(appKey, token)

        // redirectAfterLogin 拉出去 給子元件處理 bug-fixed
        // 登入成功後根據user角色導向
        // bug for modal issue
        // setTimeout(() => {
        //   redirectAfterLogin(result.data.user)
        // }, 1000)

        return { success: true, message: '登入成功！', user: result.data.user }
      } else {
        return { success: false, message: result.message || '登入失敗' }
      }
    } catch (error) {
      console.log('登入錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 註冊功能 ==========
  const register = async (registerData) => {
    console.log('在 use-auth 中註冊:', registerData)

    const API = 'http://localhost:3005/api/users'

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: registerData.name,
          email: registerData.email,
          password: registerData.password,
          nickname: registerData.nickname || null, // 選填
        }),
      })

      const result = await res.json()
      console.log('註冊回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          message: '註冊成功！請使用您的帳號登入',
          user: result.data.user,
        }
      } else {
        return { success: false, message: result.message || '註冊失敗' }
      }
    } catch (error) {
      console.log('註冊錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 忘記密碼功能 ==========
  const forgotPassword = async (email) => {
    console.log('在 use-auth 中忘記密碼:', email)

    const API = 'http://localhost:3005/api/users/forgot-password'

    try {
      // 基本驗證
      if (!email) {
        return { success: false, message: '請輸入Email地址' }
      }

      // Email格式驗證
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return { success: false, message: 'Email格式不正確' }
      }

      // 發送請求到後端API
      const formData = new FormData()
      formData.append('email', email)

      const res = await fetch(API, {
        method: 'POST',
        body: formData,
      })

      const result = await res.json()
      console.log('忘記密碼回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          message: result.message || '重設密碼連結已發送至您的信箱！',
        }
      } else {
        return {
          success: false,
          message: result.message || '發送失敗，請稍後再試',
        }
      }
    } catch (error) {
      console.log('忘記密碼錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 新增重設密碼功能 ==========
  const resetPassword = async (token, newPassword) => {
    console.log('在 use-auth 中重設密碼')

    const API = 'http://localhost:3005/api/users/reset-password'

    try {
      // 基本驗證
      if (!token || !newPassword) {
        return { success: false, message: '缺少必要參數' }
      }

      if (newPassword.length < 6) {
        return { success: false, message: '密碼至少需要6個字元' }
      }

      // 發送請求到後端API
      const formData = new FormData()
      formData.append('token', token)
      formData.append('newPassword', newPassword)

      const res = await fetch(API, {
        method: 'POST',
        body: formData,
      })

      const result = await res.json()
      console.log('重設密碼回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          message: result.message || '密碼重設成功！',
        }
      } else {
        return {
          success: false,
          message: result.message || '重設失敗，請稍後再試',
        }
      }
    } catch (error) {
      console.log('重設密碼錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    }
  }

  // ========== 首次設定密碼功能（Google 用戶專用）==========
  const setPassword = async (password, confirmPassword) => {
    console.log('在 use-auth 中首次設定密碼')

    const API = 'http://localhost:3005/api/users/set-password'
    const token = localStorage.getItem(appKey)

    try {
      if (!token) throw new Error('請先登入')

      // 基本驗證
      if (!password || !confirmPassword) {
        return { success: false, message: '請填寫完整的密碼資訊' }
      }

      if (password.length < 6) {
        return { success: false, message: '密碼至少需要 6 個字元' }
      }

      if (password !== confirmPassword) {
        return { success: false, message: '密碼與確認密碼不一致' }
      }

      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          password,
          confirmPassword,
        }),
      })

      const result = await res.json()
      console.log('設定密碼回應:', result)

      if (result.status === 'success') {
        // 讓用戶重新登入
        setTimeout(() => {
          setUser(null)
          localStorage.removeItem(appKey)
        }, 1500)

        return {
          success: true,
          message: result.message || '密碼設定成功！請重新登入',
          requireRelogin: true, // 標記需要重新登入
        }
      } else {
        return { success: false, message: result.message || '設定密碼失敗' }
      }
    } catch (error) {
      console.log('設定密碼錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 判斷用戶是否為 Google 專用帳號 ==========
  const isGoogleOnlyUser = () => {
    // 有 Firebase UID 但沒有設定傳統密碼的用戶（後端返回 null）
    // password 為 '****' 表示有真正的傳統密碼，不是 Google 專用用戶
    return user && user.firebase_uid && !user.password
  }

  // ========== 修改密碼功能 ==========
  const changePassword = async (currentPassword, newPassword) => {
    console.log('在 use-auth 中修改密碼')

    const API = 'http://localhost:3005/api/users/change-password'
    const token = localStorage.getItem(appKey)

    try {
      if (!token) throw new Error('請先登入')

      // 基本驗證
      if (!currentPassword || !newPassword) {
        return { success: false, message: '請填寫完整的密碼資訊' }
      }

      if (newPassword.length < 6) {
        return { success: false, message: '新密碼至少需要 6 個字元' }
      }

      if (currentPassword === newPassword) {
        return { success: false, message: '新密碼不能與目前密碼相同' }
      }

      // 使用 FormData
      const formData = new FormData()
      formData.append('currentPassword', currentPassword)
      formData.append('newPassword', newPassword)

      const res = await fetch(API, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const result = await res.json()
      console.log('修改密碼回應:', result)

      if (result.status === 'success') {
        // 密碼修改成功，為了安全起見清除本地登入狀態
        // 讓用戶重新登入
        setTimeout(() => {
          setUser(null)
          localStorage.removeItem(appKey)
        }, 1500)

        return {
          success: true,
          message: result.message || '密碼修改成功！請重新登入',
          requireRelogin: true, // 標記需要重新登入
        }
      } else {
        return { success: false, message: result.message || '修改密碼失敗' }
      }
    } catch (error) {
      console.log('修改密碼錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // 測試用函數（開發階段用）
  const testForgotPassword = async () => {
    console.log('🧪 測試忘記密碼功能...')

    // 測試一個存在的Email（你資料庫中的）
    const testEmail = 'ex556615@gmail.com' // 用你測試用的Email
    const result = await forgotPassword(testEmail)

    console.log('測試結果:', result)
    return result
  }

  // ========== 登出功能 ==========
  const logout = async () => {
    const API = 'http://localhost:3005/api/users/logout'
    const token = localStorage.getItem(appKey)

    try {
      if (!token) throw new Error('Token 不存在')

      const res = await fetch(API, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const result = await res.json()

      if (result.status === 'success') {
        setUser(null)
        localStorage.removeItem(appKey)
        router.push('/') // 登出後回首頁

        return { success: true, message: '登出成功' }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`登出失敗: ${error.message}`)
      setUser(null)
      localStorage.removeItem(appKey)
      return { success: false, message: error.message }
    }
  }

  // ========== 更新個人資料功能 ==========
  const updateProfile = async (profileData) => {
    console.log('更新個人資料:', profileData)

    const API = 'http://localhost:3005/api/users/profile'
    const token = localStorage.getItem(appKey)

    try {
      if (!token) throw new Error('請先登入')

      const res = await fetch(API, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      })

      const result = await res.json()
      console.log('更新個人資料回應:', result)

      if (result.status === 'success') {
        setUser(result.data.user) // 更新本地用戶資料
        return {
          success: true,
          message: '個人資料更新成功！',
          user: result.data.user,
        }
      } else {
        return { success: false, message: result.message || '更新失敗' }
      }
    } catch (error) {
      console.log('更新個人資料錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 上傳頭像功能 ==========
  const uploadAvatar = async (file) => {
    console.log('上傳頭像:', file)

    const API = 'http://localhost:3005/api/users/avatar'
    const token = localStorage.getItem(appKey)

    try {
      if (!token) throw new Error('請先登入')

      const formData = new FormData()
      formData.append('avatar', file)

      const res = await fetch(API, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const result = await res.json()
      console.log('上傳頭像回應:', result)

      if (result.status === 'success') {
        setUser(result.data.user) // 更新本地用戶資料
        return {
          success: true,
          message: '頭像更新成功！',
          user: result.data.user,
          avatarUrl: result.data.avatar_url,
        }
      } else {
        return { success: false, message: result.message || '上傳失敗' }
      }
    } catch (error) {
      console.log('上傳頭像錯誤:', error)
      return { success: false, message: '網路錯誤，請稍後再試' }
    }
  }

  // ========== 獲取用戶頭像URL ==========
  const getAvatarUrl = (user) => {
    if (!user) return '/user-img/avatar2.png'

    // 如果有自定義頭像，指向後端伺服器
    if (user.avatar_url && user.avatar_url.startsWith('/uploads/')) {
      return `http://localhost:3005${user.avatar_url}`
    }

    // Google 頭像 URL 處理 - 避免 429 錯誤 (429 Too Many Requests)
    if (user.avatar_url && user.avatar_url.includes('googleusercontent.com')) {
      // 添加緩存參數，並設定較小的圖片尺寸
      const url = new URL(user.avatar_url)
      url.searchParams.set('sz', '96') // 設定圖片大小為 96x96
      return url.toString()
    }

    // 預設頭像或其他情況
    return user.avatar_url || '/user-img/avatar2.png'
  }

  // ========== 獲取顯示名稱 ==========
  const getDisplayName = (user) => {
    if (!user) return '訪客'
    return user.nickname || user.name || '會員'
  }

  // ========== 用戶列表功能（保持原有）==========
  const list = async () => {
    const API = 'http://localhost:3005/api/users'
    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        setUsers(result.data)
        return { success: true, data: result.data }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`用戶列表取得失敗: ${error.message}`)
      setUsers([])
      return { success: false, message: error.message }
    }
  }

  // 整段停用 ESLint
  /* eslint-disable react-hooks/exhaustive-deps */
  // ========== 路由保護 for 一般會員 ==========
  useEffect(() => {
    if (!isLoading && !user && protectedRoutes.includes(pathname)) {
      router.replace(loginRoute) // 未登入回首頁
    }
  }, [isLoading, user, pathname])
  /* eslint-enable react-hooks/exhaustive-deps */

  /* eslint-disable react-hooks/exhaustive-deps */
  // ========== 路由保護 for 管理員 ==========
  useEffect(() => {
    if (!isLoading && adminRoutes.includes(pathname)) {
      if (!user) {
        router.replace(loginRoute) // 未登入回首頁
      } else if (!isAdmin()) {
        router.replace('/member') // 非管理員去會員中心
      }
    }
  }, [isLoading, user, pathname])
  /* eslint-enable react-hooks/exhaustive-deps */

  // ========== 檢查登入狀態 ==========
  useEffect(() => {
    const API = 'http://localhost:3005/api/users/status'
    const token = localStorage.getItem(appKey)

    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }

    const checkToken = async () => {
      try {
        const res = await fetch(API, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const result = await res.json()

        if (result.status === 'success') {
          // 檢查API返回的birthday格式
          console.log('API返回的用戶資料:', result.data.user)
          console.log('birthday原始值:', result.data.user.birthday)
          console.log('birthday類型:', typeof result.data.user.birthday)

          setUser(result.data.user)

          // 如果後端返回新的 token，更新它
          if (result.data.token) {
            localStorage.setItem(appKey, result.data.token)
          }

          setIsLoading(false)
        } else {
          setUser(null)
          localStorage.removeItem(appKey)
          setIsLoading(false)
        }
      } catch (error) {
        console.log(`檢查 token 失敗: ${error.message}`)
        setUser(null)
        localStorage.removeItem(appKey)
        setIsLoading(false)
      }
    }

    checkToken()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        // 用戶狀態
        user,
        users,
        isLoading,
        setUser,

        // 認證功能
        login,
        loginWithGoogle,
        register,
        logout,
        forgotPassword,
        resetPassword,

        // 個人資料功能
        updateProfile,
        uploadAvatar,
        changePassword,
        setPassword,

        // 用戶狀態檢查
        isGoogleOnlyUser,

        // 輔助功能
        isAdmin,
        redirectAfterLogin,
        getAvatarUrl,
        getDisplayName,
        list,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
