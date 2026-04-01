package com.fruitshop.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class Cart {
    private Integer id;
    private Integer userId;
    private Integer fruitId;
    private Integer quantity;
    private Date createTime;
    private String fruitName;
    private String fruitImage;
    private BigDecimal fruitPrice;
    private Integer fruitStock;
}
