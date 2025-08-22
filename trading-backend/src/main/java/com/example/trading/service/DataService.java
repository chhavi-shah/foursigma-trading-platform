package com.example.trading.service;

import java.math.BigDecimal;
import java.time.Instant;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.trading.domain.Side;
import com.example.trading.repo.OrderRepository;

import jakarta.annotation.PostConstruct;

import com.example.trading.domain.Order;

@Service
public class DataService {
    @Autowired
    private OrderRepository orderRepository;

//    @PostConstruct
    public void bootstrap() {
        orderRepository.deleteAll();
        orderRepository.save(new Order(null, "C", new BigDecimal("200"), 20, Side.BUY, 0,
      Instant.now(), Instant.now()));
    }
}
