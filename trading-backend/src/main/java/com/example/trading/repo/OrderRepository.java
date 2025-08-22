package com.example.trading.repo;

import com.example.trading.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByStockTicker(String stockTicker);

    @Query("SELECT DISTINCT o.stockTicker FROM Order o")
    List<String> findUniqueStockTickers();
}
