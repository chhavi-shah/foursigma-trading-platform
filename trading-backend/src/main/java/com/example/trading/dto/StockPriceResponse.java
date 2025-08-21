package com.example.trading.dto;

public class StockPriceResponse {
    private String companyName;
    private Integer periodNumber;
    private Double price;
    private String symbol;
    private String timeStamp;

    public StockPriceResponse() {}

    public StockPriceResponse(String companyName, Integer periodNumber, Double price, String symbol, String timeStamp) {
        this.companyName = companyName;
        this.periodNumber = periodNumber;
        this.price = price;
        this.symbol = symbol;
        this.timeStamp = timeStamp;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public Integer getPeriodNumber() {
        return periodNumber;
    }

    public void setPeriodNumber(Integer periodNumber) {
        this.periodNumber = periodNumber;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getSymbol() {
        return symbol;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public String getTimeStamp() {
        return timeStamp;
    }

    public void setTimeStamp(String timeStamp) {
        this.timeStamp = timeStamp;
    }
}

