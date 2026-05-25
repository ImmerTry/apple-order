"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Order {
  order_id: string;
  status: string;
  time: string;
  items: any[];
}

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [userRole, setUserRole] = useState<string>('');
  const router = useRouter();

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setOrders(data.orders);
      setUserRole(data.role);
    } catch (err) {
      console.error('获取订单失败');
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('订单核销成功！');
        fetchOrders(); // 刷新
      } else {
        const errData = await res.json();
        alert(errData.detail || '操作失败');
      }
    } catch (err) {
      alert('请求失败');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  useEffect(() => {
    fetchOrders();
    // 开启轮询模拟实时订单更新
    const timer = setInterval(fetchOrders, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] pb-12">
      {/* 顶部控制栏 */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-[#e5e5e7]/50 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">🍎 工作台</h1>
          <p className="text-xs text-[#86868b]">
            当前身份: <span className="font-bold text-[#0071e3] capitalize">{userRole === 'admin' ? '系统管理员' : '现场收银员'}</span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs bg-[#e8e8ed] active:bg-gray-300 px-3 py-1.5 rounded-full transition-colors"
        >
          退出
        </button>
      </header>

      {/* 订单列表看板 */}
      <main className="px-6 mt-6 max-w-lg mx-auto space-y-4">
        <h2 className="text-sm font-semibold text-[#86868b] uppercase tracking-wider">实时就餐订单 ({orders.length})</h2>

        {orders.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400">暂无新订单</div>
        ) : (
          orders.map((order) => (
            <div key={order.order_id} className="bg-white rounded-2xl p-5 border border-[#e5e5e7]/60 shadow-sm">
              <div className="flex justify-between items-start border-b border-[#f5f5f7] pb-3 mb-3">
                <div>
                  <span className="text-base font-bold tracking-tight block">{order.order_id}</span>
                  <span className="text-xs text-[#86868b]">{order.time} 下单</span>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {order.status === 'completed' ? '已完成' : '制作中/待配餐'}
                </span>
              </div>

              {/* 商品简述 */}
              <div className="text-sm space-y-1 text-gray-700 mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>菜品 ID: {item.dish_id}</span>
                    <span className="font-medium text-[#1d1d1f]">x {item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* 动作按钮：角色鉴权 */}
              {order.status !== 'completed' && (
                <div>
                  {userRole === 'admin' ? (
                    <button
                      onClick={() => handleCompleteOrder(order.order_id)}
                      className="w-full bg-[#0071e3] active:bg-[#005bb5] text-white text-xs py-2.5 rounded-xl font-medium tracking-wide transition-all"
                    >
                      出餐核销 (仅管理员可见)
                    </button>
                  ) : (
                    <p className="text-[11px] text-center text-gray-400 italic bg-gray-50 py-2 rounded-xl">
                      提示：您当前为收银员，请通知管理员核销此单
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}
