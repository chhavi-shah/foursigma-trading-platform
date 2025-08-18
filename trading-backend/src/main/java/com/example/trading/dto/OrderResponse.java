package com.example.trading.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class OrderResponse {
  public Long id;
  public String stockTicker;
  public BigDecimal price;
  public Integer volume;
  public String side;
  public Integer statusCode;
  public Instant createdAt;
  public Instant updatedAt;

  public OrderResponse(Long id, String stockTicker, BigDecimal price, Integer volume, String side, Integer statusCode, Instant createdAt, Instant updatedAt) {
    this.id = id; this.stockTicker = stockTicker; this.price = price; this.volume = volume;
    this.side = side; this.statusCode = statusCode; this.createdAt = createdAt; this.updatedAt = updatedAt;
  }
}
