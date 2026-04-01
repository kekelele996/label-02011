package com.fruitshop.service;

import com.fruitshop.entity.Category;
import com.fruitshop.mapper.CategoryMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryService {
    @Autowired
    private CategoryMapper categoryMapper;
    
    public List<Category> findAll() { return categoryMapper.findAll(); }
    public Category findById(Integer id) { return categoryMapper.findById(id); }
}
