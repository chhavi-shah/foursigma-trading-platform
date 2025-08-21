package com.example.trading.dto;

public class MarketSymbolResponse {
    private String companyName;
    private String symbol;
    private Long symbolID;

    public MarketSymbolResponse() {}

    public MarketSymbolResponse(String companyName, String symbol, Long symbolID) {
        this.companyName = companyName;
        this.symbol = symbol;
        this.symbolID = symbolID;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getSymbol() {
        return symbol;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public Long getSymbolID() {
        return symbolID;
    }

    public void setSymbolID(Long symbolID) {
        this.symbolID = symbolID;
    }
}
