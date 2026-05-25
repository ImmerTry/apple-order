"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 转换为 FastAPI 接收的 standard OAuth2 Form 表单格式
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData
      });

      if (!res.ok) throw new Error('用户名或密码错误');

      const data = await res.json();
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role);

      // 登录成功，跳转至后台
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || '登录失败，请检查后端服务');
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex flex-col justify-center items-center px-6">
      <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-[#e5e5e7]/60">
        <div className="text-center mb-8">
          <span className="text-4xl">🍎</span>
          <h2 className="text-2xl font-semibold tracking-tight mt-2">管理系统登录</h2>
          <p className="text-xs text-[#86868b] mt-1">请输入您的员工或管理员账号</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="账号 (admin 或 cashier)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-[#f5f5f7] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0071e3] transition-all"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="密码 (password123)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#f5f5f7] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0071e3] transition-all"
              required
            />
          </div>

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full bg-[#1d1d1f] hover:bg-black text-white py-3 rounded-xl font-medium text-sm tracking-wide transition-all active:scale-[0.98] mt-2"
          >
            登录
          </button>
        </form>
      </div>
    </div>
  );
}
