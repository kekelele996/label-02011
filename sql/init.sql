-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 创建数据库
CREATE DATABASE IF NOT EXISTS fruit_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fruit_shop;

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 用户表
CREATE TABLE IF NOT EXISTS `user` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20),
    `email` VARCHAR(100),
    `avatar` VARCHAR(255),
    `address` VARCHAR(255),
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 分类表
CREATE TABLE IF NOT EXISTS `category` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `icon` VARCHAR(50),
    `sort` INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 水果表
CREATE TABLE IF NOT EXISTS `fruit` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `price` DECIMAL(10,2) NOT NULL,
    `original_price` DECIMAL(10,2),
    `stock` INT DEFAULT 0,
    `category_id` INT,
    `image` VARCHAR(255),
    `images` TEXT,
    `sales` INT DEFAULT 0,
    `is_hot` TINYINT DEFAULT 0 COMMENT '是否热销 0否 1是',
    `is_new` TINYINT DEFAULT 0 COMMENT '是否新品 0否 1是',
    `status` TINYINT DEFAULT 1,
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`category_id`) REFERENCES `category`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 购物车表
CREATE TABLE IF NOT EXISTS `cart` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `fruit_id` INT NOT NULL,
    `quantity` INT DEFAULT 1,
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`),
    FOREIGN KEY (`fruit_id`) REFERENCES `fruit`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 订单表
CREATE TABLE IF NOT EXISTS `order` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `order_no` VARCHAR(32) NOT NULL UNIQUE,
    `user_id` INT NOT NULL,
    `total_amount` DECIMAL(10,2) NOT NULL,
    `status` TINYINT DEFAULT 0 COMMENT '0待付款 1待发货 2待收货 3已完成 4已取消',
    `address` VARCHAR(255),
    `phone` VARCHAR(20),
    `receiver` VARCHAR(50),
    `remark` VARCHAR(255),
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `pay_time` DATETIME,
    `delivery_time` DATETIME,
    `finish_time` DATETIME,
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 订单项表
CREATE TABLE IF NOT EXISTS `order_item` (
    `id` INT PRIMARY KEY AUTO_INCREMENT,
    `order_id` INT NOT NULL,
    `fruit_id` INT NOT NULL,
    `fruit_name` VARCHAR(100),
    `fruit_image` VARCHAR(255),
    `price` DECIMAL(10,2),
    `quantity` INT,
    `subtotal` DECIMAL(10,2),
    FOREIGN KEY (`order_id`) REFERENCES `order`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入分类数据
INSERT INTO `category` (`name`, `icon`, `sort`) VALUES
('热带水果', NULL, 1),
('浆果类', NULL, 2),
('柑橘类', NULL, 3),
('瓜果类', NULL, 4),
('核果类', NULL, 5),
('仁果类', NULL, 6);

-- 插入水果数据（使用本地真实图片）
INSERT INTO `fruit` (`name`, `description`, `price`, `original_price`, `stock`, `category_id`, `image`, `sales`, `is_hot`, `is_new`) VALUES
('新鲜芒果', '来自海南的新鲜芒果，果肉细腻，香甜可口，富含维生素C和膳食纤维', 29.90, 39.90, 100, 1, '/images/mango.jpg', 520, 1, 0),
('进口榴莲', '马来西亚猫山王榴莲，果肉饱满，口感绵密，榴莲爱好者的首选', 199.00, 259.00, 50, 1, '/images/durian.jpg', 380, 1, 1),
('新鲜草莓', '丹东99草莓，个大饱满，酸甜适中，新鲜采摘当日发货', 35.00, 45.00, 200, 2, '/images/strawberry.jpg', 890, 1, 0),
('智利蓝莓', '进口蓝莓，颗粒饱满，富含花青素，护眼佳品', 49.90, 59.90, 150, 2, '/images/blueberry.jpg', 650, 0, 1),
('赣南脐橙', '江西赣南脐橙，皮薄多汁，甜度高，维C之王', 25.00, 35.00, 300, 3, '/images/orange.jpg', 1200, 1, 0),
('四川柠檬', '安岳黄柠檬，果香浓郁，酸爽可口，泡水首选', 15.00, 20.00, 500, 3, '/images/lemon.jpg', 780, 0, 0),
('麒麟西瓜', '8424麒麟瓜，皮薄肉甜，沙瓤多汁，夏日解暑必备', 39.90, 49.90, 80, 4, '/images/watermelon.jpg', 560, 1, 1),
('网纹哈密瓜', '新疆哈密瓜，果肉橙黄，香甜脆爽，瓜中之王', 45.00, 55.00, 100, 4, '/images/melon.jpg', 420, 0, 0),
('水蜜桃', '无锡阳山水蜜桃，果肉细嫩，汁水丰富，入口即化', 55.00, 68.00, 120, 5, '/images/peach.jpg', 340, 0, 1),
('新鲜樱桃', '山东大樱桃，色泽红润，果肉紧实，酸甜可口', 89.00, 109.00, 80, 5, '/images/cherry.jpg', 290, 0, 1),
('红富士苹果', '烟台红富士，脆甜多汁，果香浓郁，老少皆宜', 19.90, 25.00, 400, 6, '/images/apple.jpg', 1500, 1, 0),
('香梨', '新疆库尔勒香梨，皮薄肉细，清甜爽口，梨中极品', 32.00, 42.00, 200, 6, '/images/pear.jpg', 680, 0, 0);

-- 插入测试用户 (密码: 123456，BCrypt加密)
INSERT INTO `user` (`username`, `password`, `phone`, `email`, `address`) VALUES
('test', '$2a$12$s5B3Qf.2Y3QmBW/bv24E/uNyWdG.V3ntfqm1uBTA9fSnlc93EJ7J6', '13800138000', 'test@example.com', '北京市朝阳区xxx街道xxx号');
