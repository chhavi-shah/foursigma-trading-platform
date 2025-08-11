package com.example.trading.dto;

import java.math.BigDecimal;

public class CreateOrderRequest {
  public String stockTicker;
  public BigDecimal price;
  public Integer volume;
  public String side; // BUY or SELL
}
