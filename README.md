# 🍎 Apple Order System

一个苹果风格的在线点餐管理系统，支持顾客点餐、员工登录、角色权限管理。

![Next.js](https://img.shields.io/badge/Next.js-14.2-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-cyan)

## ✨ 功能特点

- 🎨 **苹果风格 UI** - 毛玻璃效果、圆角卡片、流畅动画
- 📱 **移动端适配** - 完美支持手机浏览器访问
- 🔐 **JWT 认证** - 安全的用户登录系统
- 👥 **角色权限** - 管理员/收银员分级权限控制
- 📦 **Docker 部署** - 一键启动，开箱即用
- 🔄 **实时刷新** - 订单自动更新

## 🚀 快速部署

### 前置要求
- Docker
- Docker Compose

### 一键启动

```bash
# 克隆仓库
git clone https://github.com/ImmerTry/apple-order.git
cd apple-order

# 启动服务
docker-compose up --build -d
```

### 访问地址

| 页面 | 地址 |
|------|------|
| 顾客点餐 | http://localhost:3002 |
| 员工登录 | http://localhost:3002/login |
| 管理后台 | http://localhost:3002/dashboard |

## 🔐 测试账号

| 角色 | 账号 | 密码 | 权限 |
|------|------|------|------|
| 管理员 | `admin` | `password123` | 查看订单 + 核销订单 |
| 收银员 | `cashier` | `password123` | 仅查看订单 |

## 📁 项目结构

```
apple-order/
├── backend/                 # 后端服务
│   ├── app/
│   │   └── main.py         # FastAPI 主程序
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                # 前端服务
│   ├── src/
│   │   └── app/
│   │       ├── page.tsx           # 点餐首页
│   │       ├── login/page.tsx     # 登录页面
│   │       └── dashboard/page.tsx # 管理后台
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml       # 容器编排
```

## 🛠️ 技术栈

### 后端
- **FastAPI** - 高性能 Python Web 框架
- **PyJWT** - JWT Token 认证
- **Passlib + bcrypt** - 密码加密
- **Uvicorn** - ASGI 服务器

### 前端
- **Next.js 14** - React 框架
- **Tailwind CSS** - 样式框架
- **TypeScript** - 类型安全

## 🌐 生产环境部署

### 配置 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name order.yourdomain.com;
    
    location / {
        proxy_pass http://127.0.0.1:3002;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api/ {
        proxy_pass http://127.0.0.1:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 📝 API 接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/login` | 用户登录 | ❌ |
| POST | `/api/orders` | 顾客下单 | ❌ |
| GET | `/api/admin/orders` | 获取订单列表 | ✅ |
| POST | `/api/admin/orders/{id}/complete` | 核销订单 | ✅ 管理员 |

## 📄 License

MIT License

## 👨‍💻 作者

ImmerTry

---

**如果觉得不错，给个 ⭐ Star 吧！**
