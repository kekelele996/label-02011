package com.fruitshop.entity;

import lombok.Data;
import java.util.Date;

@Data
public class User {
    private Integer id;
    private String username;
    private String password;
    private String phone;
    private String email;
    private String avatar;
    private String address;
    private Date createTime;
    private Date updateTime;
}
