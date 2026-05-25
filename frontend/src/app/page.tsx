"use client";
import { useState } from 'react';

const DISHES = [
  { id: 1, name: 'Apple Latte (热)', price: 32, category: '饮品', image: '☕', desc: '融入新鲜青苹果风味的拿铁，口感清甜。' },
  { id: 2, name: '经典青提挞', price: 45, category: '甜点', image: '🍏', desc: '致敬经典的酥脆挞底与清新果肉。' },
  { id: 3, name: '牛油果熏鸡沙拉', price: 68, category: '主食', image: '🥗', desc: '低脂高蛋白，严选新鲜食材。' },
  { id: 4, name: '冰摇桃桃乌龙', price: 28, category: '饮品', image: '🍹', desc: '手捣新鲜白桃肉，搭配特调乌龙茶底。' },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('全部');
  const [cart, setCart] = useState<{ [key: number]: number }>({});
  const [loading, setLoading] = useState(false);

  const totalPrice = Object.keys(cart).reduce((sum, id) => {
    const dish = DISHES.find(d => d.id === Number(id));
    return sum + (dish ? dish.price * cart[Number(id)] : 0);
  }, 0);

  const addToCart = (id: number) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleCheckout = async () => {
    if (totalPrice === 0 || loading) return;
    setLoading(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: Object.keys(cart).map(id => ({
            dish_id: Number(id),
            quantity: cart[Number(id)]
          }))
        })
      });
      const data = await response.json();
      if (data.success) {
        alert(`🍎 订单支付成功!\n单号: ${data.order_id}\n请在座位上稍等片刻。`);
        setCart({});
      }
    } catch (error) {
      alert('网络连接失败，请确认后端服务已启动');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] font-sans pb-36 antialiased select-none">
      {/* 苹果标志性：高级毛玻璃半透明顶栏 */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-[#e5e5e7]/50 px-6 py-4 flex justify-between items-center">
        <div>
          <span className="text-xs text-[#86868b] font-medium tracking-tight block">WELCOME</span>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-1">
            <span>🍎</span> Apple Order
          </h1>
        </div>
        <div className="bg-[#e8e8ed] text-[#1d1d1f] text-xs font-medium px-3 py-1.5 rounded-full">
          桌号 A08
        </div>
      </header>

      {/* 横向滚动分类条 (iOS 选项卡质感) */}
      <div className="flex gap-2.5 px-6 py-4 overflow-x-auto scrollbar-none">
        {['全部', '饮品', '甜点', '主食'].map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap ${
              activeCategory === category
                ? 'bg-[#0071e3] text-white shadow-sm shadow-[#0071e3]/30'
                : 'bg-white text-[#1d1d1f] border border-[#e5e5e7]/60 active:bg-[#e8e8ed]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* 菜品列表：模块化圆角卡片 */}
      <main className="px-6 space-y-4">
        {DISHES.filter(d => activeCategory === '全部' || d.category === activeCategory).map((dish) => (
          <div key={dish.id} className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#e5e5e7]/40 transition-all duration-200 active:scale-[0.98]">
            <div className="flex items-center gap-4 flex-1 mr-2">
              <div className="w-20 h-20 bg-[#f5f5f7] rounded-2xl flex items-center justify-center text-4xl shadow-inner">
                {dish.image}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-base tracking-tight">{dish.name}</h3>
                <p className="text-xs text-[#86868b] mt-0.5 line-clamp-2 leading-relaxed">{dish.desc}</p>
                <div className="flex items-baseline gap-0.5 mt-2">
                  <span className="text-xs font-semibold text-[#1d1d1f]">¥</span>
                  <span className="text-base font-bold text-[#1d1d1f]">{dish.price}</span>
                </div>
              </div>
            </div>

            {/* iOS 风格加号按钮 */}
            <button
              onClick={() => addToCart(dish.id)}
              className="w-9 h-9 bg-[#f5f5f7] active:bg-[#e8e8ed] text-[#0071e3] rounded-full flex items-center justify-center font-semibold text-xl transition-colors"
            >
              +
            </button>
          </div>
        ))}
      </main>

      {/* 底部悬浮式 Apple Pay 风格结算模态框 */}
      {totalPrice > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-50 backdrop-blur-xl bg-white/85 border border-[#e5e5e7]/80 rounded-2xl p-4 shadow-[0_12px_30px_rgba(0,0,0,0.08)] flex items-center justify-between">
          <div>
            <p className="text-[10px] text-[#86868b] uppercase tracking-widest font-bold">TOTAL PRICE</p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-sm font-bold text-[#1d1d1f]">¥</span>
              <span className="text-2xl font-black text-[#1d1d1f] tracking-tight">{totalPrice}</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="bg-[#0071e3] active:bg-[#005bb5] disabled:bg-gray-400 text-white px-7 py-3 rounded-xl font-medium tracking-wide shadow-md shadow-[#0071e3]/20 transition-all active:scale-[0.96] flex items-center gap-1.5"
          >
            {loading ? '处理中...' : '🍎 选好了'}
          </button>
        </div>
      )}
    </div>
  );
}
