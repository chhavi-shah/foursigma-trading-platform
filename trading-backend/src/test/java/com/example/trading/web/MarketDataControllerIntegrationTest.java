package com.example.trading.web;

import com.example.trading.dto.MarketSymbolResponse;
import com.example.trading.dto.StockPriceResponse;
import com.example.trading.service.MarketDataService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MarketDataControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBeanc
    private MarketDataService marketDataService;

    @Test
    void getAllSymbols_Success() throws Exception {
        // Arrange
        List<MarketSymbolResponse> mockSymbols = List.of(
            new MarketSymbolResponse("Apple Inc", "AAPL", 1L),
            new MarketSymbolResponse("Microsoft", "MSFT", 2L)
        );
        when(marketDataService.getSymbolList()).thenReturn(mockSymbols);

        // Act & Assert
        mockMvc.perform(get("/api/market/symbols"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].symbol").value("AAPL"))
            .andExpect(jsonPath("$[1].symbol").value("MSFT"));
    }
}
