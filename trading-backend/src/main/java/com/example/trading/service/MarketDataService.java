package com.example.trading.service;

import com.example.trading.dto.MarketSymbolResponse;
import com.example.trading.dto.StockPriceResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.beans.factory.annotation.Value;
import java.util.Arrays;
import java.util.List;
import java.util.Collections;

@Service
public class MarketDataService {
    private final RestTemplate restTemplate;
    private final String baseUrl;

    public MarketDataService(@Value("${market.data.url:https://marketdata.neueda.com/API/StockFeed}") String baseUrl) {
        this.restTemplate = new RestTemplate();
        this.baseUrl = baseUrl;
    }

    public List<MarketSymbolResponse> getSymbolList() {
        MarketSymbolResponse[] response = restTemplate.getForObject(
            baseUrl + "/GetSymbolList",
            MarketSymbolResponse[].class
        );
        return response != null ? Arrays.asList(response) : Collections.emptyList();
    }

    public List<MarketSymbolResponse> getSymbolDetails(String symbol) {
        MarketSymbolResponse[] response = restTemplate.getForObject(
            baseUrl + "/GetSymbolDetails/" + symbol,
            MarketSymbolResponse[].class
        );
        return response != null ? Arrays.asList(response) : Collections.emptyList();
    }

    /**
     * Gets the latest price for a given stock symbol.
     * @param symbol The stock symbol to get the price for
     * @return The latest stock price response
     * @throws IllegalArgumentException if the symbol doesn't exist
     */
    public StockPriceResponse getLatestPrice(String symbol) {
        try {
            StockPriceResponse[] response = restTemplate.getForObject(
                baseUrl + "/GetStockPricesForSymbol/" + symbol,
                StockPriceResponse[].class
            );
            if (response == null || response.length == 0) {
                throw new IllegalArgumentException("No price data available for symbol: " + symbol);
            }
            return response[0];
        } catch (HttpClientErrorException.NotFound e) {
            throw new IllegalArgumentException("Invalid symbol: " + symbol);
        }
    }

    /**
     * Gets historical prices for a given stock symbol.
     * @param symbol The stock symbol
     * @param howManyValues Number of historical values to retrieve
     * @param whatTime Specific time to get the prices for
     * @return List of stock price responses
     * @throws IllegalArgumentException if the symbol doesn't exist
     */
    public List<StockPriceResponse> getHistoricalPrices(String symbol, Integer howManyValues, String whatTime) {
        try {
            String url = baseUrl + "/GetStockPricesForSymbol/" + symbol
                + "?HowManyValues=" + howManyValues;
            if (whatTime != null) {
                url += "&WhatTime=" + whatTime;
            }

            StockPriceResponse[] response = restTemplate.getForObject(url, StockPriceResponse[].class);
            return response != null ? Arrays.asList(response) : Collections.emptyList();
        } catch (HttpClientErrorException.NotFound e) {
            throw new IllegalArgumentException("Invalid symbol: " + symbol);
        }
    }
}
