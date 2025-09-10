'use client'

import { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '@/hooks/use-auth'
import {
  Card,
  Container,
  Row,
  Col,
  ListGroup,
  Form,
  Button,
  Badge,
} from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPaperPlane,
  faUser,
  faCircle,
} from '@fortawesome/free-solid-svg-icons'

export default function CustomerServicePage() {
  const { user, isAdmin, isLoading } = useAuth()
  const [socket, setSocket] = useState(null)
  const [connectedUsers, setConnectedUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('connecting')
  const [typingUsers, setTypingUsers] = useState(new Set()) // 正在打字的用戶ID集合
  const [adminTyping, setAdminTyping] = useState(false) // 管理員是否正在打字
  const adminTypingTimeoutRef = useRef(null)
  const messagesEndRef = useRef(null) // 聊天記錄末端參照

  // 建立 WebSocket 連線 - 移除 selectedUser 依賴，避免重複連線
  useEffect(() => {
    if (!user || !isAdmin()) return

    const newSocket = io('http://localhost:3005')
    setSocket(newSocket)

    // 連線成功
    newSocket.on('connect', () => {
      console.log('客服系統連線成功')
      setConnectionStatus('connected')

      // 以管理員身分加入聊天
      newSocket.emit('join_chat', {
        nickname: user.nickname || user.name,
        email: user.email,
        role: 'admin',
      })
    })

    // 接收用戶列表
    newSocket.on('admin_user_list', (userList) => {
      console.log('收到用戶列表:', userList)
      setConnectedUsers(userList)
    })

    // 新用戶加入
    newSocket.on('new_user_joined', (userInfo) => {
      console.log('新用戶加入:', userInfo)
      setConnectedUsers((prev) => [
        ...prev,
        {
          ...userInfo,
          hasMessages: false,
        },
      ])
    })

    // 用戶離開
    newSocket.on('user_left', (userInfo) => {
      console.log('用戶離開:', userInfo)
      setConnectedUsers((prev) => prev.filter((u) => u.id !== userInfo.id))

      // 如果離開的是當前選中的用戶，清空選擇
      setSelectedUser((currentSelected) => {
        if (currentSelected && currentSelected.id === userInfo.id) {
          setChatHistory([])
          return null
        }
        return currentSelected
      })
    })

    // 收到用戶訊息
    newSocket.on('user_message', (messageData) => {
      console.log('收到用戶訊息:', messageData)

      // 更新用戶列表（標記有新訊息）
      setConnectedUsers((prev) =>
        prev.map((user) => {
          if (user.id === messageData.userId) {
            return {
              ...user,
              hasMessages: true, // 總是標記為有新訊息，由選擇用戶時清除
            }
          }
          return user
        })
      )

      // 如果正在查看該用戶的聊天，更新聊天記錄並清除新訊息標記
      setSelectedUser((currentSelected) => {
        if (currentSelected && currentSelected.id === messageData.userId) {
          setChatHistory((prev) => [...prev, messageData])

          // 立即清除該用戶的新訊息標記
          setConnectedUsers((prev) =>
            prev.map((user) =>
              user.id === messageData.userId
                ? { ...user, hasMessages: false }
                : user
            )
          )
        }
        return currentSelected
      })
    })

    // 收到聊天記錄
    newSocket.on('chat_history', (data) => {
      console.log('收到聊天記錄:', data)
      setChatHistory(data.messages)

      // 更新選中用戶資訊（可能用戶已離線但有聊天記錄）
      if (data.userInfo) {
        setSelectedUser(data.userInfo)
      }
    })

    // 監聽用戶 typing 狀態
    newSocket.on('user_typing', (data) => {
      console.log('用戶開始打字:', data)
      setTypingUsers((prev) => new Set(prev).add(data.userId))
    })

    newSocket.on('user_stopped_typing', (data) => {
      console.log('用戶停止打字:', data)
      setTypingUsers((prev) => {
        const newSet = new Set(prev)
        newSet.delete(data.userId)
        return newSet
      })
    })

    // 訊息發送確認
    newSocket.on('admin_message_sent', (data) => {
      console.log('訊息發送成功:', data)
      setChatHistory((prev) => [...prev, data])
    })

    // 連線錯誤
    newSocket.on('disconnect', () => {
      console.log('客服系統連線斷開')
      setConnectionStatus('disconnected')
    })

    return () => {
      newSocket.close()
    }
  }, [user, isAdmin]) // 移除 selectedUser 依賴

  // 自動滾動到最新訊息
  useEffect(() => {
    scrollToBottom()
  }, [chatHistory])

  // 當選擇用戶時，也要滾動到底部
  useEffect(() => {
    if (selectedUser && chatHistory.length > 0) {
      setTimeout(() => {
        scrollToBottom()
      }, 100) // 給聊天記錄載入一些時間
    }
  }, [selectedUser])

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

  // 選擇用戶查看聊天記錄
  const selectUser = (userInfo) => {
    if (!socket) return

    console.log('選擇用戶:', userInfo)

    // 立即清除新訊息標記
    setConnectedUsers((prev) =>
      prev.map((user) =>
        user.id === userInfo.id ? { ...user, hasMessages: false } : user
      )
    )

    // 設置選中用戶並獲取聊天記錄
    setSelectedUser(userInfo)
    socket.emit('get_chat_history', userInfo.id)

    // 延遲滾動，確保聊天記錄已載入
    setTimeout(() => {
      scrollToBottom()
    }, 200)
  }

  // 處理管理員打字狀態
  const handleAdminInputChange = (e) => {
    const value = e.target.value
    setNewMessage(value)

    if (!socket || !selectedUser) return

    // 如果管理員開始打字且之前沒有打字
    if (value.trim() && !adminTyping) {
      setAdminTyping(true)
      socket.emit('admin_typing_start', { targetUserId: selectedUser.id })
      console.log('📝 管理員開始打字，通知用戶:', selectedUser.nickname)
    }

    // 清除之前的計時器
    if (adminTypingTimeoutRef.current) {
      clearTimeout(adminTypingTimeoutRef.current)
    }

    // 設置新的計時器，1.5秒後停止打字狀態
    adminTypingTimeoutRef.current = setTimeout(() => {
      if (adminTyping) {
        setAdminTyping(false)
        if (socket && selectedUser) {
          socket.emit('admin_typing_stop', { targetUserId: selectedUser.id })
          console.log('⏹️ 管理員停止打字，通知用戶:', selectedUser.nickname)
        }
      }
    }, 1500)
  }

  // 發送訊息給用戶
  const sendMessage = (e) => {
    e.preventDefault()
    if (!socket || !selectedUser || !newMessage.trim()) return

    // 停止 typing 狀態
    if (adminTyping) {
      setAdminTyping(false)
      socket.emit('admin_typing_stop', { targetUserId: selectedUser.id })
    }

    // 清除 typing 計時器
    if (adminTypingTimeoutRef.current) {
      clearTimeout(adminTypingTimeoutRef.current)
    }

    console.log('發送訊息給:', selectedUser.nickname, '內容:', newMessage)

    socket.emit('send_message', {
      content: newMessage.trim(),
      targetUserId: selectedUser.id,
    })

    setNewMessage('')
  }

  // 格式化時間
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // 🔧 新增：獲取用戶狀態顯示
  const getUserStatusText = (user) => {
    if (user.hasMessages) {
      return '有新訊息'
    }
    return '在線'
  }

  if (isLoading) {
    return <div className="text-center p-4">Loading...</div>
  }

  // 權限檢查
  if (!user) {
    return (
      <div className="text-center p-4">
        <div className="alert alert-warning">請先登入</div>
      </div>
    )
  }

  if (!isAdmin()) {
    return <div className="text-center p-4">此頁面僅限管理員使用</div>
  }

  return (
    <Container fluid className="py-4">
      <Row>
        <Col md={4}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">在線用戶</h5>
              <Badge
                bg={connectionStatus === 'connected' ? 'success' : 'danger'}
                className="ms-2"
              >
                <FontAwesomeIcon icon={faCircle} className="me-1" />
                {connectionStatus === 'connected' ? '已連線' : '未連線'}
              </Badge>
            </Card.Header>
            <ListGroup
              variant="flush"
              style={{ maxHeight: '600px', overflowY: 'auto' }}
            >
              {connectedUsers.length === 0 ? (
                <ListGroup.Item className="text-center text-muted">
                  目前沒有用戶在線
                </ListGroup.Item>
              ) : (
                connectedUsers.map((userInfo) => (
                  <ListGroup.Item
                    key={userInfo.id}
                    action
                    active={selectedUser?.id === userInfo.id}
                    onClick={() => selectUser(userInfo)}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <FontAwesomeIcon icon={faUser} className="me-2" />
                      <strong>{userInfo.nickname}</strong>
                      {typingUsers.has(userInfo.id) && (
                        <small className="text-primary ms-2">正在打字...</small>
                      )}
                      <br />
                      <small className="text-muted">
                        {formatTime(userInfo.joinTime)}
                      </small>
                    </div>
                    {userInfo.hasMessages && !typingUsers.has(userInfo.id) && (
                      <Badge bg="primary" pill>
                        新訊息
                      </Badge>
                    )}
                    {typingUsers.has(userInfo.id) && (
                      <Badge bg="success" pill>
                        打字中
                      </Badge>
                    )}
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>

        <Col md={8}>
          {selectedUser ? (
            <Card>
              <Card.Header>
                <h5 className="mb-0">
                  與 {selectedUser.nickname} 的對話
                  <Badge bg="secondary" className="ms-2">
                    {selectedUser.email}
                  </Badge>
                </h5>
              </Card.Header>

              <Card.Body style={{ height: '500px', overflowY: 'auto' }}>
                {chatHistory.length === 0 ? (
                  <div className="text-center text-muted">尚無對話記錄</div>
                ) : (
                  <>
                    {chatHistory.map((message) => (
                      <div
                        key={message.id}
                        className={`mb-3 d-flex ${
                          message.type === 'admin'
                            ? 'justify-content-end'
                            : 'justify-content-start'
                        }`}
                      >
                        <div
                          className={`p-3 rounded-3 ${
                            message.type === 'admin'
                              ? 'bg-primary text-white'
                              : message.type === 'user'
                                ? 'bg-light'
                                : 'bg-warning text-dark'
                          }`}
                          style={{ maxWidth: '70%' }}
                        >
                          <div className="mb-1">{message.content}</div>
                          <small className="opacity-75">
                            {message.sender} • {formatTime(message.timestamp)}
                          </small>
                        </div>
                      </div>
                    ))}

                    {/* 顯示選中用戶的 typing 狀態 */}
                    {selectedUser && typingUsers.has(selectedUser.id) && (
                      <div className="mb-3 d-flex justify-content-start">
                        <div
                          className="p-3 rounded-3 bg-light"
                          style={{ maxWidth: '70%' }}
                        >
                          <div className="text-primary">
                            {selectedUser.nickname} 正在打字
                            <span className="typing-dots">
                              <span>.</span>
                              <span>.</span>
                              <span>.</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* 滾動到最新訊息的參照點 */}
                <div ref={messagesEndRef} />
              </Card.Body>

              <Card.Footer>
                <Form onSubmit={sendMessage}>
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="text"
                      placeholder="輸入回覆訊息..."
                      value={newMessage}
                      onChange={handleAdminInputChange}
                      disabled={connectionStatus !== 'connected'}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={
                        connectionStatus !== 'connected' || !newMessage.trim()
                      }
                    >
                      <FontAwesomeIcon icon={faPaperPlane} />
                    </Button>
                  </div>
                </Form>
              </Card.Footer>
            </Card>
          ) : (
            <Card>
              <Card.Body className="text-center text-muted">
                請從左側選擇一個用戶開始對話
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  )
}
