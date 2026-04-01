package com.fruitshop.mapper;

import com.fruitshop.entity.OrderItem;
import java.util.List;

public interface OrderItemMapper {
    int insertBatch(List<OrderItem> items);
    List<OrderItem> findByOrderId(Integer orderId);
}
