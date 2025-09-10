'use client'

import { useState, useEffect, useRef } from 'react'
import { Button, Modal, Form, Badge } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPaperPlane,
  faHeadset,
  faComments,
} from '@fortawesome/free-solid-svg-icons'
import { io } from 'socket.io-client'
import { useAuth } from '@/hooks/use-auth'
import styles from './chat-widget.module.scss'
import { usePathname } from 'next/navigation'

export default function ChatWidget() {
  const { user, getDisplayName, isAdmin, isLoading } = useAuth()
  const [show, setShow] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [otherUserTyping, setOtherUserTyping] = useState(false) // 其他人（管理員/機器人）是否在打字
  const typingTimeoutRef = useRef(null)

  // useRef：數值更新 不會觸發重新渲染，適合保存「純粹的可變值」
  const socketRef = useRef(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // debug增加用戶狀態追蹤
  const [currentUserState, setCurrentUserState] = useState(null)
  const [shouldConnect, setShouldConnect] = useState(false)

  // 取得用戶資訊（如果有登入的話）
  const getUserInfo = () => {
    if (isLoading) {
      return { nickname: '載入中...', email: '', role: 'user' }
    }

    if (user && Object.keys(user).length > 0) {
      const userInfo = {
        nickname: getDisplayName(user),
        email: user.email || '',
        role: user.role || 'user',
      }
      console.log('✅ 取得登入用戶資料:', userInfo)
      return userInfo
    }

    const guestInfo = { nickname: '訪客', email: '', role: 'user' }
    console.log('👤 取得訪客資料:', guestInfo)
    return guestInfo
  }

  // 檢查用戶狀態，決定是否應該建立連線
  useEffect(() => {
    // debug用
    console.log('🔄 認證狀態檢查:', {
      user: user ? '已登入' : '未登入',
      isLoading,
      isAdminUser: user ? isAdmin() : false,
    })

    //如果還在載入，什麼都不做
    if (isLoading) {
      console.log('載入中，等待認證完成...')
      return
    }

    // // 如果 user 還在載入中，等待
    // if (user === undefined) {
    //   return
    // }

    // 如果用戶是管理員，不建立客服聊天連線
    if (isAdmin()) {
      console.log('用戶是管理員，不建立客服聊天連線')
      setShouldConnect(false)
      setCurrentUserState(null)
      // 關閉聊天窗口（如果開著）
      setShow(false)
      setMessages([])
      return
    }

    // 🔧 建立用戶狀態標識
    const userKey = user
      ? `${user.email}-${user.nickname}-${user.role}`
      : 'guest'

    console.log('🔍 用戶狀態檢查:', {
      previous: currentUserState,
      current: userKey,
      changed: currentUserState !== userKey,
    })

    // 🔧 關鍵：只有狀態真的改變時才更新
    if (currentUserState !== userKey) {
      console.log('🔄 用戶狀態已變化，準備重新連接')

      // 清空舊訊息（切換用戶時）
      if (currentUserState && currentUserState !== userKey) {
        console.log('🧹 清空舊聊天記錄')
        setMessages([])
        setUnreadCount(0)
      }

      setCurrentUserState(userKey)
    }

    // 一般用戶或訪客，可以建立連線
    console.log('用戶不是管理員，準備建立客服聊天連線')
    setShouldConnect(true)
  }, [user, isAdmin, currentUserState, isLoading])

  // 根據 shouldConnect 狀態建立連線 - WebSocket 連接管理
  useEffect(() => {
    // debug用
    console.log('WebSocket 連接檢查:', {
      shouldConnect,
      currentUserState,
      isLoading,
      hasSocket: !!socketRef.current,
    })

    if (!shouldConnect || isLoading || !currentUserState) {
      console.log('🚫 不建立連接，清理現有連接')

      if (socketRef.current) {
        console.log('🔌 斷開現有 WebSocket 連接')
        socketRef.current.disconnect()
        socketRef.current = null
        setIsConnected(false)
      }

      return
    }

    console.log('開始建立客服聊天連線')

    // 🔧 建立新的 Socket 連接
    socketRef.current = io('http://localhost:3005', {
      forceNew: true, // 強制建立新連接
      timeout: 5000,
    })

    socketRef.current.on('connect', () => {
      setIsConnected(true)
      console.log('✅ WebSocket 已連接，Socket ID:', socketRef.current.id)

      // 🔧 立即發送最新的用戶資訊
      const userInfo = getUserInfo()
      console.log('📤 發送最新用戶資訊:', userInfo)
      socketRef.current.emit('join_chat', userInfo)
    })

    socketRef.current.on('connect_error', (error) => {
      console.error('❌ WebSocket 連線錯誤:', error)
      setIsConnected(false)
    })

    socketRef.current.on('disconnect', (reason) => {
      setIsConnected(false)
      console.log('📴 WebSocket 已斷線，原因:', reason)
    })

    socketRef.current.on('message', (message) => {
      console.log('📨 收到訊息:', message)
      setMessages((prev) => [...prev, message])

      // 收到任何訊息都取消 typing 狀態
      setOtherUserTyping(false)
    })

    // 監聽管理員的 typing 狀態
    socketRef.current.on('admin_typing', () => {
      console.log('👤 管理員正在打字')
      setOtherUserTyping(true)
    })

    socketRef.current.on('admin_stopped_typing', () => {
      console.log('👤 管理員停止打字')
      setOtherUserTyping(false)
    })

    // 監聽機器人 typing 狀態（用於自動回覆前的延遲效果）
    socketRef.current.on('bot_typing', () => {
      console.log('🤖 機器人正在打字')
      setOtherUserTyping(true)
    })

    socketRef.current.on('bot_stopped_typing', () => {
      console.log('🤖 機器人停止打字')
      setOtherUserTyping(false)
    })

    // 🔧 清理函數
    return () => {
      console.log('🧹 清理 WebSocket 連線')
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      setIsConnected(false)
    }
  }, [shouldConnect, currentUserState, isLoading])

  // 登入/登出狀態變化處理
  useEffect(() => {
    if (isLoading) return

    // 用戶登出時的清理工作
    if (!user) {
      console.log('👋 用戶已登出，清理聊天狀態')
      setShow(false)
      setUnreadCount(0)
      // 不清空 messages，讓訪客模式能看到之前的對話
    }

    // 切換為管理員時的清理工作
    if (user && isAdmin()) {
      console.log('👨‍💼 切換為管理員，關閉客服聊天')
      setShow(false)
      setMessages([])
      setUnreadCount(0)
    }
  }, [user, isAdmin, isLoading])

  // 單獨處理未讀訊息邏輯
  useEffect(() => {
    if (!socketRef.current) return

    const handleMessage = (message) => {
      // 如果聊天視窗沒打開，且不是自己發送的訊息，增加未讀訊息數
      if (!show && message.type !== 'user') {
        setUnreadCount((prev) => prev + 1)
      }
    }

    socketRef.current.on('message', handleMessage)
    return () => {
      if (socketRef.current) {
        socketRef.current.off('message', handleMessage)
      }
    }
  }, [show])

  // 自動滾動到最新訊息
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 當聊天視窗打開時，也要滾動到底部
  useEffect(() => {
    if (show && messages.length > 0) {
      setTimeout(() => {
        scrollToBottom()
      }, 200) // 給 Modal 動畫一些時間
    }
  }, [show])

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      // 使用多種方式確保滾動到底部
      messagesEndRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
        inline: 'nearest',
      })

      // 備用方案：直接設置父容器滾動位置
      setTimeout(() => {
        const messagesContainer = messagesEndRef.current?.parentElement
        if (messagesContainer) {
          messagesContainer.scrollTop = messagesContainer.scrollHeight
        }
      }, 100)
    }
  }

  const handleShow = () => {
    setShow(true)
    setUnreadCount(0) // 打開聊天視窗時清除未讀數
    setTimeout(() => {
      inputRef.current?.focus()
      // 確保聊天視窗打開後滾動到最新訊息
      scrollToBottom()
    }, 100)
  }

  const handleClose = () => {
    setShow(false)
  }

  // 處理用戶打字狀態
  const handleInputChange = (e) => {
    const value = e.target.value
    setInputMessage(value)

    if (!socketRef.current) return

    // 如果用戶開始打字且之前沒有打字
    if (value.trim() && !isTyping) {
      setIsTyping(true)
      socketRef.current.emit('typing_start')
      console.log('🔤 用戶開始打字')
    }

    // 清除之前的計時器
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // 設置新的計時器，1.5秒後停止打字狀態
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false)
        if (socketRef.current) {
          socketRef.current.emit('typing_stop')
          console.log('⏹️ 用戶停止打字')
        }
      }
    }, 1500)
  }

  const handleSendMessage = (e) => {
    e.preventDefault()

    if (!inputMessage.trim() || !socketRef.current) return

    // 停止 typing 狀態
    if (isTyping) {
      setIsTyping(false)
      socketRef.current.emit('typing_stop')
    }

    // 清除 typing 計時器
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // 發送訊息
    socketRef.current.emit('send_message', {
      content: inputMessage.trim(),
    })

    // 清空輸入框
    setInputMessage('')
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  const pathname = usePathname()
  const isQuiz = pathname === '/quiz'

  if (isQuiz) {
    return null
  }

  // 載入中狀態顯示
  if (isLoading) {
    return (
      <div className={styles.chatButton}>
        <Button className={styles.floatingButton} disabled>
          <FontAwesomeIcon icon={faComments} />
          <span className="d-none d-md-inline ms-2">載入中...</span>
          <div className="spinner-border spinner-border-sm ms-2" role="status">
            <span className="visually-hidden">載入中...</span>
          </div>
        </Button>
      </div>
    )
  }

  // 如果沒有建立連線（管理員或其他原因），不顯示客服聊天按鈕
  if (!shouldConnect) {
    return null
  }

  return (
    <>
      {/* 聊天按鈕 */}
      <div className={styles.chatButton}>
        <Button
          className={`${styles.floatingButton} position-relative`}
          onClick={handleShow}
        >
          <FontAwesomeIcon icon={faComments} />
          <span className="d-none d-md-inline ms-2">客服</span>

          {/* 未讀訊息徽章 */}
          {unreadCount > 0 && (
            <Badge
              bg="danger"
              className={`${styles.unreadBadge} position-absolute`}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}

          {/* 連線狀態指示燈 */}
          <span
            className={`${styles.statusDot} ${isConnected ? styles.connected : styles.disconnected}`}
          ></span>
        </Button>
      </div>

      {/* 聊天視窗 */}
      <Modal
        show={show}
        onHide={handleClose}
        className={styles.chatModal}
        size="lg"
        dialogClassName="custom-modal-dialog"
      >
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center">
            <FontAwesomeIcon icon={faHeadset} />
            客服小助手
            <span
              className={`ms-2 ${styles.statusIndicator} ${isConnected ? 'text-success' : 'text-danger'}`}
            >
              ● {isConnected ? '線上' : '離線'}
            </span>
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className={styles.messagesContainer}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.messageWrapper} ${styles[message.type]}`}
              >
                <div className={styles.message}>
                  <div className={styles.messageContent}>{message.content}</div>
                  <div className={styles.messageTime}>
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {/* 打字效果區塊 - 只有其他人正在打字時才顯示 */}
            {otherUserTyping && (
              <div className={`${styles.messageWrapper} ${styles.bot}`}>
                <div className={styles.message}>
                  <div className={styles.typingIndicator}>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </Modal.Body>

        <Modal.Footer className="modal-footer custom-chat-footer">
          <Form onSubmit={handleSendMessage} className="w-100">
            <div className="input-group">
              <Form.Control
                ref={inputRef}
                type="text"
                placeholder="輸入訊息..."
                value={inputMessage}
                onChange={handleInputChange}
                disabled={!isConnected}
              />
              <Button
                className={styles.sendButton}
                type="submit"
                disabled={!isConnected || !inputMessage.trim()}
              >
                <FontAwesomeIcon icon={faPaperPlane} />
              </Button>
            </div>
          </Form>
        </Modal.Footer>
      </Modal>
    </>
  )
}
