package com.fruitshop.controller;

import com.fruitshop.common.Result;
import com.fruitshop.entity.Order;
import com.fruitshop.entity.User;
import com.fruitshop.service.OrderService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/order")
public class OrderController {
    @Autowired
    private OrderService orderService;
    
    @GetMapping("/list")
    public Result<List<Order>> list(@RequestParam(required = false) Integer status, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        return Result.success(orderService.findByUserId(user.getId(), status));
    }
    
    @GetMapping("/detail/{id}")
    public Result<Order> detail(@PathVariable Integer id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        Order order = orderService.findById(id);
        if (order != null && order.getUserId().equals(user.getId())) return Result.success(order);
        return Result.error("订单不存在");
    }
    
    @PostMapping("/create")
    @SuppressWarnings("unchecked")
    public Result<Order> create(@RequestBody Map<String, Object> params, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        try {
            List<Integer> cartIds = (List<Integer>) params.get("cartIds");
            Order order = orderService.create(user.getId(), cartIds, 
                (String) params.get("address"), (String) params.get("phone"), 
                (String) params.get("receiver"), (String) params.get("remark"));
            if (order != null) return Result.success(order);
            return Result.error("创建订单失败");
        } catch (RuntimeException e) { return Result.error(e.getMessage()); }
    }
    
    @PostMapping("/createDirect")
    public Result<Order> createDirect(@RequestBody Map<String, Object> params, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        try {
            Integer fruitId = (Integer) params.get("fruitId");
            Integer quantity = (Integer) params.get("quantity");
            if (fruitId == null || quantity == null || quantity < 1) {
                return Result.error("参数错误");
            }
            Order order = orderService.createDirect(user.getId(), fruitId, quantity,
                (String) params.get("address"), (String) params.get("phone"), 
                (String) params.get("receiver"), (String) params.get("remark"));
            if (order != null) return Result.success(order);
            return Result.error("创建订单失败");
        } catch (RuntimeException e) { return Result.error(e.getMessage()); }
    }
    
    @PutMapping("/pay/{id}")
    public Result<Void> pay(@PathVariable Integer id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (orderService.updateStatus(id, user.getId(), 1)) return Result.success();
        return Result.error("支付失败");
    }
    
    @PutMapping("/confirm/{id}")
    public Result<Void> confirm(@PathVariable Integer id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (orderService.updateStatus(id, user.getId(), 3)) return Result.success();
        return Result.error("确认收货失败");
    }
    
    @PutMapping("/cancel/{id}")
    public Result<Void> cancel(@PathVariable Integer id, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) return Result.error(401, "未登录");
        if (orderService.updateStatus(id, user.getId(), 4)) return Result.success();
        return Result.error("取消订单失败");
    }
}
