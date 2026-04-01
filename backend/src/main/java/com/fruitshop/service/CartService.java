package com.fruitshop.service;

import com.fruitshop.entity.Cart;
import com.fruitshop.mapper.CartMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CartService {
    @Autowired
    private CartMapper cartMapper;
    
    public List<Cart> findByUserId(Integer userId) { return cartMapper.findByUserId(userId); }
    
    public boolean add(Integer userId, Integer fruitId, Integer quantity) {
        Cart cart = cartMapper.findByUserIdAndFruitId(userId, fruitId);
        if (cart != null) return cartMapper.updateQuantity(cart.getId(), cart.getQuantity() + quantity) > 0;
        cart = new Cart();
        cart.setUserId(userId);
        cart.setFruitId(fruitId);
        cart.setQuantity(quantity);
        return cartMapper.insert(cart) > 0;
    }
    
    public boolean updateQuantity(Integer id, Integer userId, Integer quantity) { 
        return cartMapper.updateQuantityByIdAndUserId(id, userId, quantity) > 0; 
    }
    public boolean delete(Integer id, Integer userId) { 
        return cartMapper.deleteByIdAndUserId(id, userId) > 0; 
    }
    public boolean deleteByIds(List<Integer> ids, Integer userId) { 
        return cartMapper.deleteByIdsAndUserId(ids, userId) > 0; 
    }
    public boolean clear(Integer userId) { return cartMapper.deleteByUserId(userId) > 0; }
    public int count(Integer userId) { return cartMapper.countByUserId(userId); }
}
