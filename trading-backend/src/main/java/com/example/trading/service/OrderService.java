package com.example.trading.service;

import com.example.trading.domain.Order;
import com.example.trading.domain.Side;
import com.example.trading.dto.CreateOrderRequest;
import com.example.trading.dto.StockPriceResponse;
import com.example.trading.repo.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {
  private final OrderRepository repo;
  private final MarketDataService marketDataService;

  public OrderService(OrderRepository repo, MarketDataService marketDataService) {
    this.repo = repo;
    this.marketDataService = marketDataService;
  }

  public List<Order> listAll() {
    return repo.findAll();
  }

  public Order get(Long id) {
    return repo.findById(id).orElseThrow(() -> new RuntimeException("Order not found: " + id));
  }

  @Transactional
  public Order create(CreateOrderRequest req) {
      // If it's a SELL order, check if a BUY order exists for this stock
      if ("SELL".equalsIgnoreCase(req.side)) {
          boolean hasBuyOrder = repo.existsByStockTicker(req.stockTicker);
          if (!hasBuyOrder) {
              throw new IllegalArgumentException("You cannot sell a stock you do not own.");
          }
      }

      try {
          // Fetch current market price for the stock
          StockPriceResponse priceData = marketDataService.getLatestPrice(req.stockTicker);

          // Create order with market price
          Order o = new Order();
          o.setStockTicker(req.stockTicker);
          o.setPrice(BigDecimal.valueOf(priceData.getPrice()));
          o.setVolume(req.volume);
          o.setSide(Side.valueOf(req.side.toUpperCase()));
          o.setStatusCode(0);
          return repo.save(o);
      } catch (IllegalArgumentException e) {
          throw new IllegalArgumentException("Could not create order: " + e.getMessage());
      }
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

  public List<String> getUniqueSymbols() {
    return repo.findUniqueStockTickers();
  }
}
