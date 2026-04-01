package com.fruitshop.mapper;

import com.fruitshop.entity.Fruit;
import org.apache.ibatis.annotations.Param;
import java.util.List;

public interface FruitMapper {
    List<Fruit> findAll(@Param("categoryId") Integer categoryId, @Param("keyword") String keyword, 
                        @Param("sortBy") String sortBy, @Param("offset") Integer offset, @Param("limit") Integer limit);
    Long count(@Param("categoryId") Integer categoryId, @Param("keyword") String keyword, @Param("sortBy") String sortBy);
    Fruit findById(Integer id);
    List<Fruit> findHot(Integer limit);
    List<Fruit> findNew(Integer limit);
    int updateStock(@Param("id") Integer id, @Param("quantity") Integer quantity);
    int updateSales(@Param("id") Integer id, @Param("quantity") Integer quantity);
}
