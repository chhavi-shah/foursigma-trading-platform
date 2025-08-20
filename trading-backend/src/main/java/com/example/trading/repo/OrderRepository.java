package com.example.trading.repo;

import com.example.trading.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByStockTicker(String stockTicker);
}
