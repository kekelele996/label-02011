package com.fruitshop.entity;

import lombok.Data;

@Data
public class Category {
    private Integer id;
    private String name;
    private String icon;
    private Integer sort;
}
