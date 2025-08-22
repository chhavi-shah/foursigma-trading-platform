package com.example.trading.web;

import com.example.trading.domain.Order;
import com.example.trading.dto.*;
import com.example.trading.service.OrderService;
import com.example.trading.service.MarketDataService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Collections;
import java.util.ArrayList;

@RestController
@CrossOrigin
@RequestMapping("/api")
public class OrderController {
  private final OrderService service;
  private final MarketDataService marketDataService;

  public OrderController(OrderService service, MarketDataService marketDataService) {
    this.service = service;
    this.marketDataService = marketDataService;
  }

  @GetMapping("/orders")
  public List<OrderResponse> list() {
    return service.listAll().stream()
        .map(o -> new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
            o.getSide().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt()))
        .toList();
  }

  @GetMapping("/orders/{id}")
  public OrderResponse get(@PathVariable Long id) {
    Order o = service.get(id);
    return new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getSide().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt());
  }

  @PostMapping("/orders")
  public ResponseEntity<OrderResponse> create(@RequestBody CreateOrderRequest req) {
    req.stockTicker = req.stockTicker.toLowerCase();
    Order o = service.create(req);
    return ResponseEntity.ok(new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getSide().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt()));
  }

  @PatchMapping("/orders/{id}/status")
  public OrderResponse updateStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest req) {
    Order o = service.updateStatus(id, req.statusCode);
    return new OrderResponse(o.getId(), o.getStockTicker(), o.getPrice(), o.getVolume(),
        o.getSide().name(), o.getStatusCode(), o.getCreatedAt(), o.getUpdatedAt());
  }

  @DeleteMapping("/orders/{id}")
  public ResponseEntity<Void> delete(@PathVariable Long id) {
    service.delete(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/market/symbols")
  public List<MarketSymbolResponse> getSymbols() {
    return marketDataService.getSymbolList();
  }

  @GetMapping("/market/symbols/{symbol}")
  public List<MarketSymbolResponse> getSymbolDetails(@PathVariable String symbol) {
    return marketDataService.getSymbolDetails(symbol.toLowerCase());
  }

  @GetMapping("/market/prices/{symbol}")
  public List<StockPriceResponse> getStockPrices(
      @PathVariable String symbol,
      @RequestParam(required = false) Integer howManyValues,
      @RequestParam(required = false) String whatTime) {
    String lowercaseSymbol = symbol.toLowerCase();
    if (howManyValues == null) {
      return Collections.singletonList(marketDataService.getLatestPrice(lowercaseSymbol));
    } else {
      return marketDataService.getHistoricalPrices(lowercaseSymbol, howManyValues, whatTime);
    }
  }

  @GetMapping("/market/historical-data")
  public List<StockPriceResponse> getHistoricalDataForAllSymbols() {
    List<String> uniqueSymbols = service.getUniqueSymbols();
    List<StockPriceResponse> allHistoricalData = new ArrayList<>();

    for (String symbol : uniqueSymbols) {
      allHistoricalData.addAll(marketDataService.getHistoricalPrices(symbol, 300, null));
    }

    return allHistoricalData;
  }
}
