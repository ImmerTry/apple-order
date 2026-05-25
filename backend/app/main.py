from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import List
import jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
import uuid

app = FastAPI(title="Apple Style Ordering & Management API")

# 跨域配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 安全配置
SECRET_KEY = "SUPER_SECRET_APPLE_KEY_DO_NOT_SHARE"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

# 模拟用户数据库 (内置一个管理员和收银员)
# 密码都是: password123
USERS_DB = {
    "admin": {
        "username": "admin",
        "hashed_password": pwd_context.hash("password123"),
        "role": "admin"  # 管理员：可查看、可处理订单
    },
    "cashier": {
        "username": "cashier",
        "hashed_password": pwd_context.hash("password123"),
        "role": "cashier"  # 收银员：仅能查看和接收订单
    }
}

# 内存订单数据库
orders_db = [
    {"order_id": "APL-E839B2", "status": "pending", "items": [{"dish_id": 1, "quantity": 1}], "time": "12:00"}
]

# --- 辅助函数 ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=2)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="无效的登录凭证",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        if username is None or role is None:
            raise credentials_exception
        return {"username": username, "role": role}
    except jwt.PyJWTError:
        raise credentials_exception

# --- API 接口 ---

# 1. 登录认证
@app.post("/api/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = USERS_DB.get(form_data.username)
    if not user or not pwd_context.verify(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=400, detail="用户名或密码错误")
    
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"]})
    return {"access_token": access_token, "token_type": "bearer", "role": user["role"]}

# 2. 顾客下单 (无需登录)
class OrderItem(BaseModel):
    dish_id: int
    quantity: int

class OrderCreate(BaseModel):
    items: List[OrderItem]

@app.post("/api/orders")
async def create_order(order: OrderCreate):
    order_id = f"APL-{str(uuid.uuid4())[:6].upper()}"
    new_order = {
        "order_id": order_id,
        "status": "pending",
        "items": [item.dict() for item in order.items],
        "time": datetime.now().strftime("%H:%M")
    }
    orders_db.append(new_order)
    return {"success": True, "order_id": order_id}

# 3. 查看订单 (收银员和管理员通用)
@app.get("/api/admin/orders")
async def get_admin_orders(current_user: dict = Depends(get_current_user)):
    return {"role": current_user["role"], "orders": orders_db}

# 4. 修改订单状态 / 删除订单 (仅限管理员 admin 角色)
@app.post("/api/admin/orders/{order_id}/complete")
async def complete_order(order_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="权限不足：只有管理员可以核销订单")
    
    for order in orders_db:
        if order["order_id"] == order_id:
            order["status"] = "completed"
            return {"success": True, "message": "订单已完成"}
    
    raise HTTPException(status_code=444, detail="找不到该订单")
