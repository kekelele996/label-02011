package com.fruitshop.mapper;

import com.fruitshop.entity.Cart;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface CartMapper {
    List<Cart> findByUserId(Integer userId);
    Cart findByUserIdAndFruitId(@Param("userId") Integer userId, @Param("fruitId") Integer fruitId);
    int insert(Cart cart);
    int updateQuantity(@Param("id") Integer id, @Param("quantity") Integer quantity);
    int updateQuantityByIdAndUserId(@Param("id") Integer id, @Param("userId") Integer userId, @Param("quantity") Integer quantity);
    int deleteById(Integer id);
    int deleteByIdAndUserId(@Param("id") Integer id, @Param("userId") Integer userId);
    int deleteByUserId(Integer userId);
    int deleteByIds(@Param("ids") List<Integer> ids);
    int deleteByIdsAndUserId(@Param("ids") List<Integer> ids, @Param("userId") Integer userId);
    int countByUserId(Integer userId);
}
