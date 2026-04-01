package com.fruitshop.service;

import com.fruitshop.entity.User;
import com.fruitshop.mapper.UserMapper;
import org.mindrot.jbcrypt.BCrypt;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

@Service
public class UserService {
    private static final Logger log = LoggerFactory.getLogger(UserService.class);
    
    @Autowired
    private UserMapper userMapper;
    
    public User login(String username, String password) {
        log.info("用户登录尝试: {}", username);
        User user = userMapper.findByUsername(username);
        if (user != null && checkPassword(password, user.getPassword())) {
            log.info("用户登录成功: {}", username);
            user.setPassword(null);
            return user;
        }
        log.warn("用户登录失败: {}", username);
        return null;
    }
    
    public boolean register(User user) {
        log.info("用户注册: {}", user.getUsername());
        if (userMapper.findByUsername(user.getUsername()) != null) {
            log.warn("用户名已存在: {}", user.getUsername());
            return false;
        }
        user.setPassword(hashPassword(user.getPassword()));
        boolean result = userMapper.insert(user) > 0;
        if (result) {
            log.info("用户注册成功: {}", user.getUsername());
        }
        return result;
    }
    
    public User findById(Integer id) {
        User user = userMapper.findById(id);
        if (user != null) user.setPassword(null);
        return user;
    }
    
    public boolean update(User user) {
        log.info("更新用户信息: userId={}", user.getId());
        return userMapper.update(user) > 0;
    }
    
    public boolean updatePassword(Integer id, String oldPassword, String newPassword) {
        log.info("用户修改密码: userId={}", id);
        User user = userMapper.findById(id);
        if (user != null && checkPassword(oldPassword, user.getPassword())) {
            boolean result = userMapper.updatePassword(id, hashPassword(newPassword)) > 0;
            if (result) {
                log.info("密码修改成功: userId={}", id);
            }
            return result;
        }
        log.warn("密码修改失败，原密码错误: userId={}", id);
        return false;
    }
    
    /**
     * 使用 BCrypt 加密密码
     */
    private String hashPassword(String password) {
        return BCrypt.hashpw(password, BCrypt.gensalt(12));
    }
    
    /**
     * 验证密码 - 兼容旧的 MD5 和新的 BCrypt
     */
    private boolean checkPassword(String plainPassword, String hashedPassword) {
        // BCrypt 哈希以 $2a$ 或 $2b$ 开头
        if (hashedPassword.startsWith("$2a$") || hashedPassword.startsWith("$2b$")) {
            return BCrypt.checkpw(plainPassword, hashedPassword);
        }
        // 兼容旧的 MD5 密码
        return hashedPassword.equals(DigestUtils.md5DigestAsHex(plainPassword.getBytes()));
    }
}
