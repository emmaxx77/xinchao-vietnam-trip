// 客服聊天系統 WebSocket 服務器
import { Server } from "socket.io";
import http from "http";

// 自動回覆規則
const autoReplies = {
  // 問候語
  你好: "您好！歡迎來到越南旅遊，我是客服小助手。請問有什麼可以為您服務的嗎？",
  您好: "您好！歡迎來到越南旅遊，我是客服小助手。請問有什麼可以為您服務的嗎？",
  hi: "您好！歡迎來到越南旅遊，我是客服小助手。請問有什麼可以為您服務的嗎？",
  hello: "您好！歡迎來到越南旅遊，我是客服小助手。請問有什麼可以為您服務的嗎？",

  // 常見問題
  價格: "我們的行程價格都會在商品頁面詳細說明。您可以瀏覽我們的旅遊行程或門票票券頁面查看具體價格。如需進一步了解，請告訴我您感興趣的商品！",
  費用: "我們的行程價格都會在商品頁面詳細說明。您可以瀏覽我們的旅遊行程或門票票券頁面查看具體價格。如需進一步了解，請告訴我您感興趣的商品！",
  多少錢:
    "我們的行程價格都會在商品頁面詳細說明。您可以瀏覽我們的旅遊行程或門票票券頁面查看具體價格。如需進一步了解，請告訴我您感興趣的商品！",

  訂單: "關於訂單問題，您可以登入會員中心查看訂單狀態。如果有具體問題，請告訴我您的訂單編號，我會為您查詢！",
  預訂: "預訂非常簡單！選擇您喜歡的行程→加入購物車→選擇日期→填寫聯絡資訊→完成付款。整個流程大約3分鐘就能完成！",
  怎麼訂:
    "預訂非常簡單！選擇您喜歡的行程→加入購物車→選擇日期→填寫聯絡資訊→完成付款。整個流程大約3分鐘就能完成！",

  退款: "關於退款政策，請查看我們的服務條款。一般情況下，出發前7天可申請全額退款，3-7天收取20%手續費。具體情況請提供您的訂單資訊！",
  取消: "關於退款政策，請查看我們的服務條款。一般情況下，出發前7天可申請全額退款，3-7天收取20%手續費。具體情況請提供您的訂單資訊！",

  優惠券:
    "我們提供多種優惠券：新會員註冊券、心理測驗獎勵券、促銷活動券。您可以在會員中心查看您的專屬優惠券！",
  折扣: "我們提供多種優惠券：新會員註冊券、心理測驗獎勵券、促銷活動券。您可以在會員中心查看您的專屬優惠券！",

  行程: "我們提供豐富的越南旅遊行程：河內文化之旅、下龍灣遊船、胡志明市美食探索、富國島海島度假等。您可以瀏覽行程頁面查看詳細資訊！",
  景點: "越南有很多美麗的景點：下龍灣、河內老城區、胡志明市統一宮、美奈沙丘、會安古鎮等。我們的行程都包含熱門景點，您可以查看具體行程安排！",

  天氣: "越南四季如春，但建議您出發前查看當地天氣預報。我們網站首頁也提供主要城市的一週天氣預報供您參考！",
  氣候: "越南四季如春，但建議您出發前查看當地天氣預報。我們網站首頁也提供主要城市的一週天氣預報供您參考！",

  // 技術問題
  登入: "如果遇到登入問題，請確認您的email和密碼是否正確。如果忘記密碼，可以使用忘記密碼功能重設。需要進一步協助請告訴我！",
  註冊: "註冊很簡單！只需要提供email、密碼和暱稱就可以完成。註冊後就能享受會員專屬優惠和便利的訂單管理功能！",
  密碼: "如果忘記密碼，請在登入頁面點擊「忘記密碼」，系統會發送重設密碼的驗證信到您的信箱。如果沒收到信件，請檢查垃圾信件夾！",

  購物車:
    "購物車問題：商品加入後會保存在您的瀏覽器中，換頁面也不會消失。如果購物車異常，請嘗試重新整理頁面或清除瀏覽器暫存！",
  結帳: "結帳時需要填寫聯絡資訊：姓名、電話、email。我們是服務型商品，不需要填寫地址。完成資訊填寫後就可以進行付款！",

  // 感謝語
  謝謝: "不客氣！很高興能為您服務。如果還有其他問題，歡迎隨時詢問！",
  感謝: "不客氣！很高興能為您服務。如果還有其他問題，歡迎隨時詢問！",

  // 預設回覆
  default:
    "感謝您的詢問！我是自動客服助手，可能無法完全理解您的問題。請您詳細說明需要協助的內容，或者您可以嘗試詢問：行程、價格、訂單、預訂、優惠券、登入註冊等問題。",
};

function createChatServer(server) {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  // 儲存連線用戶和管理員
  const connectedUsers = new Map();
  const connectedAdmins = new Map();
  const chatHistory = new Map(); // 儲存聊天記錄
  const lastReadByAdmin = new Map(); // 儲存管理員最後讀取的訊息時間戳

  io.on("connection", (socket) => {
    console.log(`用戶連線: ${socket.id}`);

    // 用戶加入聊天
    socket.on("join_chat", (userData) => {
      const userInfo = {
        id: socket.id,
        nickname: userData.nickname || "訪客",
        email: userData.email || "",
        role: userData.role || "user",
        joinTime: new Date(),
      };

      if (userData.role === "admin") {
        // 管理員連線
        connectedAdmins.set(socket.id, userInfo);
        socket.join("admins"); // 加入管理員房間

        // 發送當前所有用戶列表給管理員
        const userList = Array.from(connectedUsers.values()).map((user) => {
          const userChatHistory = chatHistory.get(user.id) || [];
          const lastReadTime = lastReadByAdmin.get(user.id) || 0;

          // 檢查是否有未讀訊息（用戶訊息時間戳大於管理員最後讀取時間）
          const hasUnreadMessages = userChatHistory.some(
            (message) =>
              message.type === "user" && message.timestamp > lastReadTime
          );

          return {
            id: user.id,
            nickname: user.nickname,
            email: user.email,
            joinTime: user.joinTime,
            hasMessages: hasUnreadMessages,
          };
        });

        socket.emit("admin_user_list", userList);
        socket.emit("message", {
          id: Date.now(),
          type: "system",
          content: "歡迎客服管理員！您現在可以查看和回覆用戶訊息。",
          timestamp: new Date(),
          sender: "system",
        });

        console.log(`管理員 ${userData.nickname || "管理員"} 加入客服系統`);
      } else {
        // 一般用戶連線
        connectedUsers.set(socket.id, userInfo);

        // 通知所有管理員有新用戶加入，新用戶沒有未讀訊息
        socket.to("admins").emit("new_user_joined", {
          ...userInfo,
          hasMessages: false,
        });

        // 發送歡迎訊息給用戶
        socket.emit("message", {
          id: Date.now(),
          type: "system",
          content: `歡迎 ${
            userData.nickname || "訪客"
          }！我是客服助手，有什麼可以為您服務的嗎？真人客服將盡快回覆您。`,
          timestamp: new Date(),
          sender: "system",
        });

        console.log(`${userData.nickname || "訪客"} 加入聊天`);
      }
    });

    // 處理用戶訊息
    socket.on("send_message", (messageData) => {
      const user = connectedUsers.get(socket.id);
      const admin = connectedAdmins.get(socket.id);

      if (!user && !admin) return;

      if (user) {
        // 用戶發送訊息
        const userMessage = {
          id: Date.now(),
          type: "user",
          content: messageData.content,
          timestamp: new Date(),
          sender: user.nickname,
          userId: user.id,
        };

        // 儲存聊天記錄
        if (!chatHistory.has(user.id)) {
          chatHistory.set(user.id, []);
        }
        chatHistory.get(user.id).push(userMessage);

        // 回傳給用戶本人
        socket.emit("message", userMessage);

        // 轉發給所有管理員，這是新的用戶訊息
        socket.to("admins").emit("user_message", {
          ...userMessage,
          userInfo: {
            id: user.id,
            nickname: user.nickname,
            email: user.email,
            hasMessages: true, // 標記為有新訊息
          },
        });

        console.log(`用戶 ${user.nickname}: ${messageData.content}`);

        // 如果沒有管理員在線，發送自動回覆
        if (connectedAdmins.size === 0) {
          const autoReply = findAutoReply(messageData.content);

          // 先發送機器人正在打字的狀態
          socket.emit("bot_typing");
          console.log("🤖 機器人開始打字");

          setTimeout(() => {
            // 停止打字狀態
            socket.emit("bot_stopped_typing");
            console.log("🤖 機器人停止打字");

            const botMessage = {
              id: Date.now() + 1,
              type: "bot",
              content: autoReply,
              timestamp: new Date(),
              sender: "客服小助手",
            };

            // 儲存機器人回覆
            chatHistory.get(user.id).push(botMessage);
            socket.emit("message", botMessage);
          }, 1000 + Math.random() * 2000);
        }
      } else if (admin) {
        // 管理員回覆訊息
        const targetUserId = messageData.targetUserId;
        const targetUser = Array.from(connectedUsers.values()).find(
          (u) => u.id === targetUserId
        );

        if (targetUser) {
          const adminMessage = {
            id: Date.now(),
            type: "admin",
            content: messageData.content,
            timestamp: new Date(),
            sender: `客服 ${admin.nickname}`,
            adminId: admin.id,
          };

          // 儲存管理員回覆
          if (!chatHistory.has(targetUserId)) {
            chatHistory.set(targetUserId, []);
          }
          chatHistory.get(targetUserId).push(adminMessage);

          // 發送給目標用戶
          io.to(targetUserId).emit("message", adminMessage);

          // 回傳給管理員確認
          socket.emit("admin_message_sent", {
            ...adminMessage,
            targetUserId: targetUserId,
            targetUser: targetUser.nickname,
          });

          console.log(
            `管理員 ${admin.nickname} 回覆用戶 ${targetUser.nickname}: ${messageData.content}`
          );
        }
      }
    });

    // 處理 typing 事件
    socket.on("typing_start", () => {
      const user = connectedUsers.get(socket.id);
      const admin = connectedAdmins.get(socket.id);

      if (user) {
        // 用戶開始打字，通知所有管理員
        console.log(`用戶 ${user.nickname} 開始打字`);
        socket.to("admins").emit("user_typing", {
          userId: user.id,
          nickname: user.nickname,
        });
      } else if (admin) {
        console.log(`管理員 ${admin.nickname} 開始打字（舊事件）`);
      }
    });

    socket.on("typing_stop", () => {
      const user = connectedUsers.get(socket.id);
      const admin = connectedAdmins.get(socket.id);

      if (user) {
        // 用戶停止打字，通知所有管理員
        console.log(`用戶 ${user.nickname} 停止打字`);
        socket.to("admins").emit("user_stopped_typing", {
          userId: user.id,
          nickname: user.nickname,
        });
      } else if (admin) {
        console.log(`管理員 ${admin.nickname} 停止打字（舊事件）`);
      }
    });

    // 管理員向特定用戶發送 typing 狀態
    socket.on("admin_typing_start", (data) => {
      const admin = connectedAdmins.get(socket.id);
      if (!admin || !data.targetUserId) return;

      console.log(
        `管理員 ${admin.nickname} 向用戶 ${data.targetUserId} 發送開始打字通知`
      );

      // 向指定用戶發送管理員打字狀態
      io.to(data.targetUserId).emit("admin_typing");
    });

    socket.on("admin_typing_stop", (data) => {
      const admin = connectedAdmins.get(socket.id);
      if (!admin || !data.targetUserId) return;

      console.log(
        `管理員 ${admin.nickname} 向用戶 ${data.targetUserId} 發送停止打字通知`
      );

      // 向指定用戶發送管理員停止打字狀態
      io.to(data.targetUserId).emit("admin_stopped_typing");
    });

    // 管理員獲取特定用戶的聊天記錄
    socket.on("get_chat_history", (userId) => {
      const admin = connectedAdmins.get(socket.id);
      if (!admin) return;

      console.log(`管理員 ${admin.nickname} 請求用戶 ${userId} 的聊天記錄`);

      const history = chatHistory.get(userId) || [];
      const targetUser = Array.from(connectedUsers.values()).find(
        (u) => u.id === userId
      );

      // 標記管理員已讀取此用戶的訊息（使用當前時間戳）
      lastReadByAdmin.set(userId, new Date());

      console.log("找到的用戶資料:", targetUser);
      console.log("聊天記錄數量:", history.length);
      console.log(`標記管理員已讀取用戶 ${userId} 的訊息`);

      socket.emit("chat_history", {
        userId: userId,
        userInfo: targetUser || null, // 確保至少傳送 null
        messages: history,
      });
    });

    // 用戶斷線
    socket.on("disconnect", () => {
      const user = connectedUsers.get(socket.id);
      const admin = connectedAdmins.get(socket.id);

      if (user) {
        console.log(`用戶 ${user.nickname} 離開聊天`);
        connectedUsers.delete(socket.id);

        // 通知所有管理員用戶離線
        socket.to("admins").emit("user_left", {
          id: user.id,
          nickname: user.nickname,
        });
      }

      if (admin) {
        console.log(`管理員 ${admin.nickname} 離開客服系統`);
        connectedAdmins.delete(socket.id);
        socket.leave("admins");
      }
    });
  });

  return io;
}

// 智能回覆匹配
function findAutoReply(message) {
  const msg = message.toLowerCase().trim();

  // 完全匹配
  for (const [key, reply] of Object.entries(autoReplies)) {
    if (key === "default") continue;
    if (msg.includes(key)) {
      return reply;
    }
  }

  // 關鍵字匹配
  if (
    msg.includes("河內") ||
    msg.includes("胡志明") ||
    msg.includes("下龍灣")
  ) {
    return "您詢問的城市我們都有提供相關行程！請到我們的行程頁面查看詳細資訊，或告訴我您想了解哪個具體行程？";
  }

  if (msg.includes("推薦")) {
    return "我為您推薦幾個熱門行程：河內一日遊、下龍灣遊船、胡志明市美食探索。您可以到首頁查看更多推薦行程！";
  }

  if (msg.includes("幾天") || msg.includes("時間")) {
    return "我們提供1-7天不等的行程選擇。一日遊適合時間較短的旅客，多日遊可以深度探索越南文化。您預計停留幾天呢？";
  }

  // 預設回覆
  return autoReplies.default;
}

export { createChatServer };
