package com.fruitshop.controller;

import com.fruitshop.common.Result;
import com.fruitshop.dto.UserLoginDTO;
import com.fruitshop.dto.UserRegisterDTO;
import com.fruitshop.entity.User;
import com.fruitshop.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/user")
public class UserController {
    private static final Logger log = LoggerFactory.getLogger(UserController.class);
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/login")
    public Result<User> login(@Valid @RequestBody UserLoginDTO dto, BindingResult bindingResult, HttpSession session) {
        if (bindingResult.hasErrors()) {
            return Result.error(bindingResult.getFieldError().getDefaultMessage());
        }
        User user = userService.login(dto.getUsername(), dto.getPassword());
        if (user != null) {
            session.setAttribute("user", user);
            return Result.success(user);
        }
        return Result.error("用户名或密码错误");
    }
    
    @PostMapping("/register")
    public Result<Void> register(@Valid @RequestBody UserRegisterDTO dto, BindingResult bindingResult) {
        if (bindingResult.hasErrors()) {
            return Result.error(bindingResult.getFieldError().getDefaultMessage());
        }
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(dto.getPassword());
        user.setPhone(dto.getPhone());
        if (userService.register(user)) {
            return Result.success();
        }
        return Result.error("用户名已存在");
    }
    
    @PostMapping("/logout")
    public Result<Void> logout(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user != null) {
            log.info("用户退出登录: {}", user.getUsername());
        }
        session.removeAttribute("user");
        return Result.success();
    }
    
    @GetMapping("/info")
    public Result<User> info(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user != null) {
            return Result.success(userService.findById(user.getId()));
        }
        return Result.error(401, "未登录");
    }
    
    @PutMapping("/update")
    public Result<Void> update(@RequestBody User user, HttpSession session) {
        User sessionUser = (User) session.getAttribute("user");
        if (sessionUser == null) {
            return Result.error(401, "未登录");
        }
        user.setId(sessionUser.getId());
        if (userService.update(user)) {
            return Result.success();
        }
        return Result.error("更新失败");
    }
    
    @PutMapping("/password")
    public Result<Void> updatePassword(@RequestBody Map<String, String> params, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) {
            return Result.error(401, "未登录");
        }
        if (userService.updatePassword(user.getId(), params.get("oldPassword"), params.get("newPassword"))) {
            return Result.success();
        }
        return Result.error("原密码错误");
    }
}
