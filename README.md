# 鲜果优选 - 水果在线购物系统

## How to Run

### Docker 部署（推荐）

```bash
# 启动所有服务
docker-compose up --build -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 停止并清除数据卷
docker-compose down -v
```

### 本地开发环境部署

#### 1. 环境要求

- JDK 17+
- Maven 3.8+
- MySQL 8.0+
- Tomcat 10.1+ (Jakarta EE)
- Node.js 16+ (可选，用于前端开发服务器)

#### 2. 数据库配置

```bash
# 登录 MySQL
mysql -u root -p

# 执行初始化脚本
source sql/init.sql
```

#### 3. 后端配置

数据库配置文件 `backend/src/main/resources/db.properties` 默认使用 localhost，可直接用于本地开发：

```properties
jdbc.url=jdbc:mysql://localhost:3306/fruit_shop?...
jdbc.username=root
jdbc.password=你的数据库密码
```

> Docker 环境会自动通过环境变量覆盖数据库连接配置，无需修改。

#### 4. 构建后端

```bash
cd backend
mvn clean package -DskipTests
```

#### 5. 部署到 Tomcat

将 `backend/target/ROOT.war` 复制到 Tomcat 的 `webapps` 目录，启动 Tomcat。

#### 6. 启动前端

**方式 A：使用 Node.js http-server（推荐）**
```bash
npm install -g http-server
cd frontend-user
http-server -p 8081 --proxy http://localhost:8080
```

**方式 B：配置 Nginx 反向代理**

```nginx
server {
    listen 8081;
    root /path/to/frontend-user;
    index index.html;
    
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /images/ {
        alias /path/to/frontend-user/images/;
    }
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

> 注意：`python3 -m http.server` 不支持代理，前端 `/api` 请求无法转发到后端，不推荐用于本地开发。

## Services

| 服务 | 地址 | 说明 |
|------|------|------|
| frontend-user | http://localhost:8081 | 用户端前端 |
| backend | http://localhost:8080 | 后端 API |
| mysql | localhost:3306 | 数据库 |

## 测试账号

| 用户名 | 密码 |
|--------|------|
| test | 123456 |

## 题目内容

创建一个水果在线购物系统，要求：
1. 使用 SSM (Spring + Spring MVC + MyBatis) 框架开发后端
2. 使用 Vue.js 开发前端用户界面
3. 使用 MySQL 数据库存储数据
4. 实现用户注册、登录功能
5. 实现商品浏览、搜索、分类筛选功能
6. 实现购物车管理功能
7. 实现订单创建、支付、确认收货功能
8. 实现个人中心（收货地址管理、密码修改）功能

---

## 项目介绍

基于 SSM (Spring + Spring MVC + MyBatis) + Vue.js 3 的水果在线购物平台，采用前后端分离架构，支持 Docker 一键部署。

## 技术栈

**后端**
- Spring 6.1.3 + Spring MVC + MyBatis 3.5.15
- Tomcat 10.1.19 (Jakarta EE)
- MySQL 8.0
- BCrypt 密码加密
- SLF4J + Logback 日志
- Hibernate Validator 参数校验

**前端**
- Vue.js 3 (CDN)
- 组件化架构
- 原生 CSS (移动端优先响应式设计)

## 项目结构

```
├── backend/                 # 后端 Java 项目
│   ├── src/main/java/      # Java 源码
│   ├── src/main/resources/ # 配置文件和 MyBatis 映射
│   ├── Dockerfile          # 后端 Docker 构建文件
│   └── pom.xml
├── frontend-user/          # 前端用户端
│   ├── index.html          # 主页面
│   ├── css/style.css       # 样式文件
│   ├── js/
│   │   ├── app.js          # 主应用逻辑
│   │   └── components.js   # Vue 组件
│   ├── images/             # 水果图片资源
│   ├── nginx.conf          # Nginx 配置
│   └── Dockerfile          # 前端 Docker 构建文件
├── sql/
│   └── init.sql            # 数据库初始化脚本
├── docker-compose.yml      # Docker 编排配置
├── .gitignore
└── README.md
```

## 功能特性

- 用户注册/登录（手机号格式校验、BCrypt 密码加密）
- 商品浏览（分类筛选、关键词搜索）
- 购物车管理（添加、修改数量、删除）
- 订单管理（创建、支付、确认收货、取消）
- 个人中心（收货地址管理、密码修改）
- 完善的错误处理和用户提示

## 图片资源说明

项目中的水果图片来源于 [Unsplash](https://unsplash.com/)，遵循 Unsplash License 免费使用。

| 图片 | 来源 |
|------|------|
| apple.jpg | Photo by [Unsplash](https://unsplash.com/photos/1560806887-1e4cd0b6cbd6) |
| strawberry.jpg | Photo by [Unsplash](https://unsplash.com/photos/1464965911861-746a04b4bca6) |
| mango.jpg | Photo by [Unsplash](https://unsplash.com/photos/1553279768-865429fa0078) |
| orange.jpg | Photo by [Unsplash](https://unsplash.com/photos/1547514701-42782101795e) |
| cherry.jpg | Photo by [Unsplash](https://unsplash.com/photos/1528821128474-27f963b062bf) |
| peach.jpg | Photo by [Unsplash](https://unsplash.com/photos/1629828874514-c1e5103f2150) |
| watermelon.jpg | Photo by [Unsplash](https://unsplash.com/photos/1587049352846-4a222e784d38) |
| melon.jpg | Photo by [Unsplash](https://unsplash.com/photos/1571575173700-afb9492e6a50) |
| lemon.jpg | Photo by [Unsplash](https://unsplash.com/photos/1590502593747-42a996133562) |
| blueberry.jpg | Photo by [Unsplash](https://unsplash.com/photos/1498557850523-fd3d118b962e) |
| durian.jpg | Photo by [Unsplash](https://unsplash.com/photos/1588165171080-c89acfa5ee83) |
| pear.jpg | Photo by [Unsplash](https://unsplash.com/photos/1514756331096-242fdeb70d4a) |

## API 接口

| 模块 | 接口 | 方法 | 说明 |
|------|------|------|------|
| 用户 | /api/user/register | POST | 用户注册 |
| 用户 | /api/user/login | POST | 用户登录 |
| 用户 | /api/user/logout | POST | 退出登录 |
| 用户 | /api/user/info | GET | 获取用户信息 |
| 用户 | /api/user/update | PUT | 更新用户信息 |
| 分类 | /api/category/list | GET | 分类列表 |
| 商品 | /api/fruit/list | GET | 商品列表（分页） |
| 商品 | /api/fruit/hot | GET | 热销商品 |
| 商品 | /api/fruit/new | GET | 新品商品 |
| 商品 | /api/fruit/detail/{id} | GET | 商品详情 |
| 购物车 | /api/cart/list | GET | 购物车列表 |
| 购物车 | /api/cart/add | POST | 添加购物车 |
| 购物车 | /api/cart/update/{id} | PUT | 更新数量 |
| 购物车 | /api/cart/delete/{id} | DELETE | 删除商品 |
| 订单 | /api/order/list | GET | 订单列表 |
| 订单 | /api/order/create | POST | 创建订单 |
| 订单 | /api/order/pay/{id} | PUT | 支付订单 |
| 订单 | /api/order/confirm/{id} | PUT | 确认收货 |
| 订单 | /api/order/cancel/{id} | PUT | 取消订单 |
