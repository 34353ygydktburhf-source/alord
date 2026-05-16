import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useNotifications, NotificationType } from "./NotificationContext";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc } from "firebase/firestore";

export type OrderStatus = "pending" | "processing" | "done" | "rejected";

export interface OrderMessage {
  id: string;
  sender: 'user' | 'admin' | 'system';
  text: string;
  timestamp: string;
  attachment?: string;
  type?: 'text' | 'link' | 'action' | 'quick_reply' | 'video';
  metadata?: any;
  quickReplies?: string[];
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userContact: string;
  gameId: string;
  gameName: string;
  packageName: string;
  packagePrice: number;
  quantity: number;
  totalPrice: number;
  fields: Record<string, string>;
  paymentMethod: string;
  senderInfo?: string;
  status: OrderStatus;
  timestamp: string;
  screenshot?: string;
  adminNote?: string;
  type: 'standard' | 'service';
  messages?: OrderMessage[];
  lastReadByAdmin?: string;
  lastReadByUser?: string;
  couponCode?: string;
  couponDiscount?: number;
  proofScreenshot?: string;
}

interface OrderContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "status" | "timestamp" | "messages">) => string;
  updateOrderStatus: (id: string, status: OrderStatus, adminNote?: string, proofImage?: string) => void;
  deleteOrder: (id: string) => void;
  addChatMessage: (orderId: string, sender: 'user' | 'admin' | 'system', text: string, type?: 'text' | 'link' | 'action' | 'quick_reply' | 'video', metadata?: any, quickReplies?: string[]) => void;
  markAsRead: (orderId: string, role: 'user' | 'admin') => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const { addNotification } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const isInitialized = React.useRef(false);

  // Load Data
  useEffect(() => {
    if (isFirebaseConfigured && db) {
      const q = collection(db, "orders");
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const ordersData = snapshot.docs.map(doc => doc.data() as Order);
        setOrders(ordersData);
        isInitialized.current = true;
      });
      return () => unsubscribe();
    } else {
      // Fallback to LocalStorage
      const saved = localStorage.getItem("al_lord_orders");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setOrders(parsed);
          }
        } catch (e) {
          console.error("Failed to parse orders", e);
        }
      }
      isInitialized.current = true;
    }
  }, []);

  // Save Data (LocalStorage fallback only)
  useEffect(() => {
    if (isInitialized.current && (!isFirebaseConfigured || !db)) {
      localStorage.setItem("al_lord_orders", JSON.stringify(orders));
    }
  }, [orders]);

  // Auto-delete chat 30 mins after shipped sticker
  useEffect(() => {
    const checkTimers = setInterval(() => {
      setOrders(prev => {
        let changed = false;
        const newOrders = prev.map(order => {
          if (!order.messages || order.messages.length === 0) return order;
          const shippedMsg = [...order.messages].reverse().find(m => m.metadata?.sticker === 'shipped');
          if (shippedMsg) {
            const timePassed = Date.now() - new Date(shippedMsg.timestamp).getTime();
            if (timePassed > 30 * 60 * 1000) { // 30 minutes
              changed = true;
              return { ...order, messages: [] };
            }
          }
          return order;
        });
        return changed ? newOrders : prev;
      });
    }, 60000); // Check every minute
    return () => clearInterval(checkTimers);
  }, []);

  const addOrder = (orderData: Omit<Order, "id" | "status" | "timestamp" | "messages">): string => {
    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const newOrder: Order = {
      ...orderData,
      id: orderId,
      status: "pending",
      timestamp: new Date().toISOString(),
      messages: []
    };
    setOrders(prev => [newOrder, ...prev]);

    // Initial notification for user
    const isService = orderData.type === 'service';
    addNotification(
      isService ? "تم فتح تذكرة طلب خدمة! 💬" : "تم استلام طلبك! 🎮", 
      isService 
        ? `طلبك رقم ${orderId} قيد الانتظار. سيقوم المسؤول بالرد عليك قريباً في الدردشة.`
        : `طلبك رقم ${orderId} قيد المراجعة الآن. سنقوم بإبلاغك فور تحديث الحالة.`,
      "info",
      isService ? `/profile?chat=${orderId}` : undefined
    );

    // Seed initial interactive messages for services
    if (isService) {
       setTimeout(() => {
         addChatMessage(orderId, 'system', "مرحباً بك في نظام الطلبات المباشرة! كيف يمكننا مساعدتك اليوم؟", 'quick_reply', {}, 
           ["أريد معرفة الأسعار", "متى يتم التسليم؟", "هل يوجد خصومات حالياً؟", "تحدث مع المسؤول"]);
       }, 1000);
    }

    return orderId;
  };

  const addChatMessage = (orderId: string, sender: 'user' | 'admin' | 'system', text: string, type: 'text' | 'link' | 'action' | 'quick_reply' | 'video' = 'text', metadata?: any, quickReplies?: string[]) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const newMessage: OrderMessage = {
          id: "MSG-" + Math.random().toString(36).substring(2, 9),
          sender,
          text,
          timestamp: new Date().toISOString(),
          type,
          metadata,
          quickReplies
        };
        const updatedMessages = [...(order.messages || []), newMessage];
        
        // If admin sends message, notify user
        if (sender === 'admin') {
          addNotification(
            "رسالة جديدة من المسؤول 💬",
            `لديك رد جديد على طلبك رقم ${orderId}: ${text.substring(0, 30)}...`,
            "info",
            `/profile?chat=${orderId}`
          );
        }

        return { 
          ...order, 
          messages: updatedMessages,
          lastReadByAdmin: sender === 'admin' ? new Date().toISOString() : order.lastReadByAdmin,
          lastReadByUser: sender === 'user' ? new Date().toISOString() : order.lastReadByUser
        };
      }
      return order;
    }));
  };

  const markAsRead = (orderId: string, role: 'user' | 'admin') => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          [role === 'user' ? 'lastReadByUser' : 'lastReadByAdmin']: new Date().toISOString()
        };
      }
      return order;
    }));
  };

  const updateOrderStatus = (id: string, status: OrderStatus, note?: string, proofImage?: string) => {
    setOrders(prev => prev.map(order => {
      if (order.id === id) {
        const oldStatus = order.status;
        if (oldStatus !== status) {
          // Trigger notification for the user
          let title = "تحديث حالة الطلب 📦";
          let message = `تم تغيير حالة طلبك رقم ${id} إلى: ${getStatusText(status)}`;
          let type: NotificationType = "info";

          if (status === "done") {
            title = "تم اكتمال طلبك! 🎉";
            message = `مبروك! تم شحن طلبك رقم ${id} بنجاح. ${note || "استمتع بلعبتك!"}`;
            type = "success";
          } else if (status === "rejected") {
            title = "تعذر تنفيذ الطلب ❌";
            message = `نأسف، تم رفض طلبك رقم ${id}. ${note || "يرجى التواصل مع الدعم للمزيد من التفاصيل."}`;
            type = "error";
          } else if (status === "processing") {
            message = `طلبك رقم ${id} قيد التنفيذ الآن. يرجى الانتظار قليلاً.`;
          }

          const targetPage = `/profile?order=${order.id}`;
          addNotification(title, message, type, targetPage, proofImage);
        }
        return { ...order, status, adminNote: note || order.adminNote, proofScreenshot: proofImage || order.proofScreenshot };
      }
      return order;
    }));
  };

  const deleteOrder = (id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case "pending": return "قيد الانتظار";
      case "processing": return "قيد التنفيذ";
      case "done": return "تم الاكتمال";
      case "rejected": return "مرفوض";
      default: return status;
    }
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus, deleteOrder, addChatMessage, markAsRead }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrders must be used within an OrderProvider");
  }
  return context;
}
