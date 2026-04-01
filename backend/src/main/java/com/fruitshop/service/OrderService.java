package com.fruitshop.service;

import com.fruitshop.entity.*;
import com.fruitshop.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class OrderService {
    @Autowired private OrderMapper orderMapper;
    @Autowired private OrderItemMapper orderItemMapper;
    @Autowired private CartMapper cartMapper;
    @Autowired private FruitMapper fruitMapper;
    
    public List<Order> findByUserId(Integer userId, Integer status) {
        List<Order> orders = orderMapper.findByUserId(userId, status);
        for (Order order : orders) order.setItems(orderItemMapper.findByOrderId(order.getId()));
        return orders;
    }
    
    public Order findById(Integer id) {
        Order order = orderMapper.findById(id);
        if (order != null) order.setItems(orderItemMapper.findByOrderId(order.getId()));
        return order;
    }
    
    @Transactional
    public Order create(Integer userId, List<Integer> cartIds, String address, String phone, String receiver, String remark) {
        List<Cart> carts = cartMapper.findByUserId(userId);
        List<Cart> selectedCarts = new ArrayList<>();
        for (Cart cart : carts) if (cartIds.contains(cart.getId())) selectedCarts.add(cart);
        if (selectedCarts.isEmpty()) return null;
        
        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();
        
        for (Cart cart : selectedCarts) {
            Fruit fruit = fruitMapper.findById(cart.getFruitId());
            if (fruit == null || fruit.getStock() < cart.getQuantity()) 
                throw new RuntimeException("库存不足: " + cart.getFruitName());
            
            OrderItem item = new OrderItem();
            item.setFruitId(fruit.getId());
            item.setFruitName(fruit.getName());
            item.setFruitImage(fruit.getImage());
            item.setPrice(fruit.getPrice());
            item.setQuantity(cart.getQuantity());
            item.setSubtotal(fruit.getPrice().multiply(new BigDecimal(cart.getQuantity())));
            items.add(item);
            totalAmount = totalAmount.add(item.getSubtotal());
            fruitMapper.updateStock(fruit.getId(), cart.getQuantity());
            fruitMapper.updateSales(fruit.getId(), cart.getQuantity());
        }
        
        Order order = new Order();
        order.setOrderNo(UUID.randomUUID().toString().replace("-", "").substring(0, 20));
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(0);
        order.setAddress(address);
        order.setPhone(phone);
        order.setReceiver(receiver);
        order.setRemark(remark);
        orderMapper.insert(order);
        
        for (OrderItem item : items) item.setOrderId(order.getId());
        orderItemMapper.insertBatch(items);
        cartMapper.deleteByIdsAndUserId(cartIds, userId);
        order.setItems(items);
        return order;
    }
    
    public boolean updateStatus(Integer id, Integer userId, Integer status) { 
        return orderMapper.updateStatusByIdAndUserId(id, userId, status) > 0; 
    }
    
    @Transactional
    public Order createDirect(Integer userId, Integer fruitId, Integer quantity, String address, String phone, String receiver, String remark) {
        Fruit fruit = fruitMapper.findById(fruitId);
        if (fruit == null) throw new RuntimeException("商品不存在");
        if (fruit.getStock() < quantity) throw new RuntimeException("库存不足: " + fruit.getName());
        
        OrderItem item = new OrderItem();
        item.setFruitId(fruit.getId());
        item.setFruitName(fruit.getName());
        item.setFruitImage(fruit.getImage());
        item.setPrice(fruit.getPrice());
        item.setQuantity(quantity);
        item.setSubtotal(fruit.getPrice().multiply(new BigDecimal(quantity)));
        
        fruitMapper.updateStock(fruit.getId(), quantity);
        fruitMapper.updateSales(fruit.getId(), quantity);
        
        Order order = new Order();
        order.setOrderNo(UUID.randomUUID().toString().replace("-", "").substring(0, 20));
        order.setUserId(userId);
        order.setTotalAmount(item.getSubtotal());
        order.setStatus(0);
        order.setAddress(address);
        order.setPhone(phone);
        order.setReceiver(receiver);
        order.setRemark(remark);
        orderMapper.insert(order);
        
        item.setOrderId(order.getId());
        orderItemMapper.insertBatch(List.of(item));
        order.setItems(List.of(item));
        return order;
    }
}
