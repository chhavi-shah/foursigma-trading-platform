package com.example.trading.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Entity
@Table(name = "orders")
public class Order {
  @Setter
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Setter
  @Column(name = "stock_ticker", nullable = false, length = 8)
  private String stockTicker;

  @Setter
  @Column(nullable = false, precision = 10, scale = 2)
  private java.math.BigDecimal price;

  @Setter
  @Column(nullable = false)
  private Integer volume;

  @Setter
  @Enumerated(EnumType.STRING)
  @Column(name = "buy_or_sell", nullable = false, length = 4)
  private Side side;

  @Setter
  @Column(name = "status_code", nullable = false)
  private Integer statusCode;

  @Column(name = "created_at", updatable = false, insertable = false)
  private Instant createdAt;

  @Column(name = "updated_at", insertable = false)
  private Instant updatedAt;

  public Order(Long id, String stockTicker, BigDecimal price, Integer volume, Side buyOrSell, Integer statusCode,
      Instant createdAt, Instant updatedAt) {
    this.id = id;
    this.stockTicker = stockTicker;
    this.price = price;
    this.volume = volume;
    this.buyOrSell = buyOrSell;
    this.statusCode = statusCode;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  public Order() {
    
  }
}

  @PreUpdate
  protected void onUpdate() {
    this.updatedAt = Instant.now();
  }
}