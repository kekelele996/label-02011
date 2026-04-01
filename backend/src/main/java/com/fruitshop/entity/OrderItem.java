package com.fruitshop.entity;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderItem {
    private Integer id;
    private Integer orderId;
    private Integer fruitId;
    private String fruitName;
    private String fruitImage;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
}
