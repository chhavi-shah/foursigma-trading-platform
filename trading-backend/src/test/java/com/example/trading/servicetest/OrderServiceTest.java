package com.example.trading.servicetest;

import com.example.trading.domain.Order;
import com.example.trading.domain.Side;
import com.example.trading.dto.CreateOrderRequest;
import com.example.trading.dto.StockPriceResponse;
import com.example.trading.repo.OrderRepository;
import com.example.trading.service.MarketDataService;
import com.example.trading.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Optional;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceTest {

    private OrderRepository repo;
    private MarketDataService marketDataService;
    private OrderService service;

    @BeforeEach
    void setUp() {
        repo = mock(OrderRepository.class);
        marketDataService = mock(MarketDataService.class);
        service = new OrderService(repo, marketDataService);
    }

    @Test
    void testListAll() {
        List<Order> orders = Arrays.asList(new Order(), new Order());
        when(repo.findAll()).thenReturn(orders);

        List<Order> result = service.listAll();
        assertEquals(2, result.size());
        verify(repo).findAll();
    }

    @Test
    void testGetFound() {
        Order order = new Order();
        when(repo.findById(1L)).thenReturn(Optional.of(order));

        Order result = service.get(1L);
        assertSame(order, result);
        verify(repo).findById(1L);
    }

    @Test
    void testGetNotFound() {
        when(repo.findById(2L)).thenReturn(Optional.empty());
        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.get(2L));
        assertTrue(ex.getMessage().contains("Order not found"));
    }

    @Test
    void testCreate() {
        CreateOrderRequest req = new CreateOrderRequest();
        req.stockTicker = "AAPL";
        req.volume = 10;
        req.side = "BUY";

        // Mock the market data response
        StockPriceResponse priceResponse = new StockPriceResponse();
        priceResponse.setPrice(150.0);
        when(marketDataService.getLatestPrice("AAPL")).thenReturn(priceResponse);

        Order savedOrder = new Order();
        when(repo.save(any(Order.class))).thenReturn(savedOrder);

        Order result = service.create(req);

        ArgumentCaptor<Order> captor = ArgumentCaptor.forClass(Order.class);
        verify(repo).save(captor.capture());
        Order o = captor.getValue();
        assertEquals("AAPL", o.getStockTicker());
        assertEquals(BigDecimal.valueOf(150.0), o.getPrice());
        assertEquals(10, o.getVolume());
        assertEquals(Side.BUY, o.getSide());
        assertEquals(0, o.getStatusCode());
        assertSame(savedOrder, result);
    }

    @Test
    void testCreateWithInvalidSymbol() {
        CreateOrderRequest req = new CreateOrderRequest();
        req.stockTicker = "INVALID";
        req.volume = 10;
        req.side = "BUY";

        when(marketDataService.getLatestPrice("INVALID"))
            .thenThrow(new IllegalArgumentException("Invalid symbol: INVALID"));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> service.create(req));
        assertTrue(ex.getMessage().contains("Could not create order"));
        assertTrue(ex.getMessage().contains("Invalid symbol"));
        verify(repo, never()).save(any());
    }

    @Test
    void testUpdateStatus() {
        Order order = new Order();
        when(repo.findById(1L)).thenReturn(Optional.of(order));
        when(repo.save(order)).thenReturn(order);

        Order result = service.updateStatus(1L, 2);
        assertEquals(2, order.getStatusCode());
        assertSame(order, result);
        verify(repo).save(order);
    }

    @Test
    void testDelete() {
        service.delete(5L);
        verify(repo).deleteById(5L);
    }
}
