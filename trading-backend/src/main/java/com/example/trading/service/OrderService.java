package com.example.trading.service;

import com.example.trading.domain.Order;
import com.example.trading.domain.Side;
import com.example.trading.dto.CreateOrderRequest;
import com.example.trading.repo.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {
  private final OrderRepository repo;

  public OrderService(OrderRepository repo) {
    this.repo = repo;
  }

  public List<Order> listAll() {
    return repo.findAll();
  }

  public Order get(Long id) {
    return repo.findById(id).orElseThrow(() -> new RuntimeException("Order not found: " + id));
  }

  @Transactional
  public Order create(CreateOrderRequest req) {
    Order o = new Order();
    o.setStockTicker(req.stockTicker);
    o.setPrice(req.price);
    o.setVolume(req.volume);
    o.setBuyOrSell(Side.valueOf(req.side.toUpperCase()));
    o.setStatusCode(0);
    return repo.save(o);
  }

  @Transactional
  public Order updateStatus(Long id, Integer statusCode) {
    Order o = get(id);
    o.setStatusCode(statusCode);
    return repo.save(o);
  }

  @Transactional
  public void delete(Long id) {
    repo.deleteById(id);
  }
}
