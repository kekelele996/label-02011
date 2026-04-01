package com.fruitshop.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class Fruit {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer stock;
    private Integer categoryId;
    private String image;
    private String images;
    private Integer sales;
    private Integer isHot;
    private Integer isNew;
    private Integer status;
    private Date createTime;
    private Date updateTime;
}
