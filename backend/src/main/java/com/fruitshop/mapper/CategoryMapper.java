package com.fruitshop.mapper;

import com.fruitshop.entity.Category;
import java.util.List;

public interface CategoryMapper {
    List<Category> findAll();
    Category findById(Integer id);
}
