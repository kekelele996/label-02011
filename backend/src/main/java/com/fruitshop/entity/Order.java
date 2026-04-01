package com.fruitshop.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

@Data
public class Order {
    private Integer id;
    private String orderNo;
    private Integer userId;
    private BigDecimal totalAmount;
    private Integer status;
    private String address;
    private String phone;
    private String receiver;
    private String remark;
    private Date createTime;
    private Date payTime;
    private Date deliveryTime;
    private Date finishTime;
    private List<OrderItem> items;
}
