package com.fruitshop.service;

import com.fruitshop.common.PageResult;
import com.fruitshop.entity.Fruit;
import com.fruitshop.mapper.FruitMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class FruitService {
    @Autowired
    private FruitMapper fruitMapper;
    
    public PageResult<Fruit> findAll(Integer categoryId, String keyword, String sortBy, Integer pageNum, Integer pageSize) {
        int offset = (pageNum - 1) * pageSize;
        List<Fruit> list = fruitMapper.findAll(categoryId, keyword, sortBy, offset, pageSize);
        Long total = fruitMapper.count(categoryId, keyword, sortBy);
        return new PageResult<>(list, total, pageNum, pageSize);
    }
    
    public Fruit findById(Integer id) { return fruitMapper.findById(id); }
    public List<Fruit> findHot(Integer limit) { return fruitMapper.findHot(limit); }
    public List<Fruit> findNew(Integer limit) { return fruitMapper.findNew(limit); }
}
