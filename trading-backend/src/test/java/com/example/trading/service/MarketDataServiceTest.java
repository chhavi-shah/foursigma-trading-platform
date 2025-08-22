package com.example.trading.service;

import com.example.trading.dto.MarketSymbolResponse;
import com.example.trading.dto.StockPriceResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MarketDataServiceTest {

    @Mock
    private RestTemplate restTemplate;

    private MarketDataService marketDataService;
    private static final String BASE_URL = "https://test-market-data.com/API/StockFeed";

    @BeforeEach
    void setUp() {
        marketDataService = new MarketDataService(BASE_URL);
        ReflectionTestUtils.setField(marketDataService, "restTemplate", restTemplate);
    }

    @Test
    void getSymbolList_Success() {
        // Arrange
        MarketSymbolResponse[] mockResponse = new MarketSymbolResponse[]{
            new MarketSymbolResponse("Apple Inc", "AAPL", 1L),
            new MarketSymbolResponse("Microsoft", "MSFT", 2L)
        };
        when(restTemplate.getForObject(BASE_URL + "/GetSymbolList", MarketSymbolResponse[].class))
            .thenReturn(mockResponse);

        // Act
        List<MarketSymbolResponse> result = marketDataService.getSymbolList();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("AAPL", result.get(0).getSymbol());
        assertEquals("MSFT", result.get(1).getSymbol());
    }

    @Test
    void getSymbolList_ReturnsEmptyList_WhenResponseIsNull() {
        // Arrange
        when(restTemplate.getForObject(BASE_URL + "/GetSymbolList", MarketSymbolResponse[].class))
            .thenReturn(null);

        // Act
        List<MarketSymbolResponse> result = marketDataService.getSymbolList();

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getSymbolDetails_Success() {
        // Arrange
        String symbol = "AAPL";
        MarketSymbolResponse[] mockResponse = new MarketSymbolResponse[]{
            new MarketSymbolResponse("Apple Inc", symbol, 1L)
        };
        when(restTemplate.getForObject(BASE_URL + "/GetSymbolDetails/" + symbol, MarketSymbolResponse[].class))
            .thenReturn(mockResponse);

        // Act
        List<MarketSymbolResponse> result = marketDataService.getSymbolDetails(symbol);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(symbol, result.get(0).getSymbol());
    }

    @Test
    void getLatestPrice_Success() {
        // Arrange
        String symbol = "AAPL";
        StockPriceResponse[] mockResponse = new StockPriceResponse[]{
            new StockPriceResponse("Apple Inc", 1, 150.0, symbol, "2025-08-22T10:00:00")
        };
        when(restTemplate.getForObject(BASE_URL + "/GetStockPricesForSymbol/" + symbol, StockPriceResponse[].class))
            .thenReturn(mockResponse);

        // Act
        StockPriceResponse result = marketDataService.getLatestPrice(symbol);

        // Assert
        assertNotNull(result);
        assertEquals(symbol, result.getSymbol());
        assertEquals(150.0, result.getPrice());
    }

    @Test
    void getLatestPrice_ThrowsException_WhenSymbolNotFound() {
        // Arrange
        String symbol = "INVALID";
        when(restTemplate.getForObject(BASE_URL + "/GetStockPricesForSymbol/" + symbol, StockPriceResponse[].class))
            .thenThrow(HttpClientErrorException.NotFound.class);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> marketDataService.getLatestPrice(symbol));
    }

    @Test
    void getHistoricalPrices_Success() {
        // Arrange
        String symbol = "AAPL";
        Integer howManyValues = 5;
        String whatTime = "2025-08-22T10:00:00";
        StockPriceResponse[] mockResponse = new StockPriceResponse[]{
            new StockPriceResponse("Apple Inc", 1, 150.0, symbol, "2025-08-22T10:00:00"),
            new StockPriceResponse("Apple Inc", 2, 151.0, symbol, "2025-08-22T09:00:00")
        };
        String expectedUrl = BASE_URL + "/GetStockPricesForSymbol/" + symbol + "?HowManyValues=" + howManyValues + "&WhatTime=" + whatTime;
        when(restTemplate.getForObject(expectedUrl, StockPriceResponse[].class))
            .thenReturn(mockResponse);

        // Act
        List<StockPriceResponse> result = marketDataService.getHistoricalPrices(symbol, howManyValues, whatTime);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals(150.0, result.get(0).getPrice());
        assertEquals(151.0, result.get(1).getPrice());
    }

    @Test
    void getHistoricalPrices_Success_WithoutWhatTime() {
        // Arrange
        String symbol = "AAPL";
        Integer howManyValues = 5;
        StockPriceResponse[] mockResponse = new StockPriceResponse[]{
            new StockPriceResponse("Apple Inc", 1, 150.0, symbol, "2025-08-22T10:00:00")
        };
        String expectedUrl = BASE_URL + "/GetStockPricesForSymbol/" + symbol + "?HowManyValues=" + howManyValues;
        when(restTemplate.getForObject(expectedUrl, StockPriceResponse[].class))
            .thenReturn(mockResponse);

        // Act
        List<StockPriceResponse> result = marketDataService.getHistoricalPrices(symbol, howManyValues, null);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(150.0, result.get(0).getPrice());
    }
}
