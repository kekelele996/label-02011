package com.fruitshop.mapper;

import com.fruitshop.entity.Order;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface OrderMapper {
    List<Order> findByUserId(@Param("userId") Integer userId, @Param("status") Integer status);
    Order findById(Integer id);
    Order findByOrderNo(String orderNo);
    int insert(Order order);
    int updateStatus(@Param("id") Integer id, @Param("status") Integer status);
    int updateStatusByIdAndUserId(@Param("id") Integer id, @Param("userId") Integer userId, @Param("status") Integer status);
}
