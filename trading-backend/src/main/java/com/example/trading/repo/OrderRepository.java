package com.example.trading.repo;

import com.example.trading.domain.Order;
import com.example.trading.domain.Side;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByStockTickerAndBuyOrSell(String stockTicker, Side buyOrSell);
}
