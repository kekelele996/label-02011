package com.fruitshop.controller;

import com.fruitshop.common.PageResult;
import com.fruitshop.common.Result;
import com.fruitshop.entity.Fruit;
import com.fruitshop.service.FruitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/fruit")
public class FruitController {
    @Autowired
    private FruitService fruitService;
    
    @GetMapping("/list")
    public Result<PageResult<Fruit>> list(
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String sortBy,
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "12") Integer pageSize) {
        return Result.success(fruitService.findAll(categoryId, keyword, sortBy, pageNum, pageSize));
    }
    
    @GetMapping("/detail/{id}")
    public Result<Fruit> detail(@PathVariable Integer id) {
        Fruit fruit = fruitService.findById(id);
        if (fruit != null) return Result.success(fruit);
        return Result.error("商品不存在");
    }
    
    @GetMapping("/hot")
    public Result<List<Fruit>> hot(@RequestParam(defaultValue = "8") Integer limit) {
        return Result.success(fruitService.findHot(limit));
    }
    
    @GetMapping("/new")
    public Result<List<Fruit>> newFruits(@RequestParam(defaultValue = "8") Integer limit) {
        return Result.success(fruitService.findNew(limit));
    }
}
