package com.fruitshop.controller;

import com.fruitshop.common.Result;
import com.fruitshop.entity.Cart;
import com.fruitshop.entity.User;
import com.fruitshop.service.CartService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/cart")
public class CartController {
    @Autowired
    private CartService cartService;
    
    @GetMapping("/list")
    public Result<List<Cart>> list(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        return Result.success(cartService.findByUserId(user.getId()));
    }
    
    @PostMapping("/add")
    public Result<Void> add(@RequestBody Map<String, Integer> params, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (cartService.add(user.getId(), params.get("fruitId"), params.getOrDefault("quantity", 1))) return Result.success();
        return Result.error("添加失败");
    }
    
    @PutMapping("/update/{id}")
    public Result<Void> update(@PathVariable Integer id, @RequestBody Map<String, Integer> params, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (cartService.updateQuantity(id, user.getId(), params.get("quantity"))) return Result.success();
        return Result.error("更新失败");
    }
    
    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Integer id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (cartService.delete(id, user.getId())) return Result.success();
        return Result.error("删除失败");
    }
    
    @DeleteMapping("/clear")
    public Result<Void> clear(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (cartService.clear(user.getId())) return Result.success();
        return Result.error("清空失败");
    }
    
    @GetMapping("/count")
    public Result<Integer> count(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.success(0);
        return Result.success(cartService.count(user.getId()));
    }
}
