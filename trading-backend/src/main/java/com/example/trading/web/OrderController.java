package com.example.trading.web;

import com.example.trading.domain.Order;
import com.example.trading.dto.CreateOrderRequest;
import com.example.trading.dto.OrderResponse;
import com.example.trading.dto.UpdateStatusRequest;
import com.example.trading.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderService service;

  public OrderController(OrderService service) {
    this.service = service;
  }

  @GetMapping
  public List<OrderResponse> list() {
    return service.listAll().stream()
        .map(o -> new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
            o.getBuyOrSell().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt()))
        .toList();
  }

  @GetMapping("/{id}")
  public OrderResponse get(@PathVariable Long id) {
    Order o = service.get(id);
    return new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getBuyOrSell().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt());
  }

  @PostMapping
  public ResponseEntity<OrderResponse> create(@RequestBody CreateOrderRequest req) {
    Order o = service.create(req);
    return ResponseEntity.ok(new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getBuyOrSell().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt()));
  }

  @PatchMapping("/{id}/status")
  public OrderResponse updateStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest req) {
    Order o = service.updateStatus(id, req.statusCode);
    return new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getBuyOrSell().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt());
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(@PathVariable Long id) {
    service.delete(id);
    return ResponseEntity.noContent().build();
  }
}
