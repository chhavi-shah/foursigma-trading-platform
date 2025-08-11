package com.example.trading.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "orders")
public class Order {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "stock_ticker", nullable = false, length = 8)
  private String stockTicker;

  @Column(nullable = false, precision = 10, scale = 2)
  private java.math.BigDecimal price;

  @Column(nullable = false)
  private Integer volume;

  @Enumerated(EnumType.STRING)
  @Column(name = "buy_or_sell", nullable = false, length = 4)
  private Side buyOrSell;

  @Column(name = "status_code", nullable = false)
  private Integer statusCode;

  @Column(name = "created_at", updatable = false, insertable = false)
  private Instant createdAt;

  @Column(name = "updated_at", insertable = false)
  private Instant updatedAt;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getStockTicker() { return stockTicker; }
  public void setStockTicker(String stockTicker) { this.stockTicker = stockTicker; }
  public java.math.BigDecimal getPrice() { return price; }
  public void setPrice(java.math.BigDecimal price) { this.price = price; }
  public Integer getVolume() { return volume; }
  public void setVolume(Integer volume) { this.volume = volume; }
  public Side getBuyOrSell() { return buyOrSell; }
  public void setBuyOrSell(Side buyOrSell) { this.buyOrSell = buyOrSell; }
  public Integer getStatusCode() { return statusCode; }
  public void setStatusCode(Integer statusCode) { this.statusCode = statusCode; }
  public Instant getCreatedAt() { return createdAt; }
  public Instant getUpdatedAt() { return updatedAt; }
}
