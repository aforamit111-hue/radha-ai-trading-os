import { generateBasket } from "./basket/basket.service";
import {
  getBasketData,
  getDashboardData,
  getScannerData,
} from "./dashboard/dashboard.service";
import {
  getHoldings,
  getPerformance,
  getPortfolio,
} from "./portfolio/portfolio.service";
import {
  exportPortfolioCsv,
  exportPortfolioExcel,
  exportPortfolioPdf,
} from "./portfolio/portfolio-export.service";
import {
  getBacktestHistory,
  getBacktestOverview,
  runBacktest,
} from "./backtest/backtest.service";
import { explainStock, getDailyAiReport, getMarketIntelligence, reviewPortfolio } from "./ai/intelligence.service";
import { getBroker, getBrokerStatus } from "./broker/broker.service";
import { getPaymentStatus, getPlans, getSession, listUsers, loginUser, logout, registerUser, useFeature } from "./platform/platform.service";
import { getNotificationStatus, sendNotification } from "./notifications/notification.service";

export const Engine = {
  generateBasket,
  scanMarket: getScannerData,
  getDashboard: getDashboardData,
  getMarketHealth() {
    const dashboard = getDashboardData();
    return {
      generatedAt: dashboard.generatedAt,
      score: dashboard.marketHealth,
      breadth: dashboard.breadth,
      totalStocks: dashboard.totalStocks,
    };
  },
  getSectorRotation() {
    const dashboard = getDashboardData();
    return {
      generatedAt: dashboard.generatedAt,
      sectors: dashboard.sectors,
    };
  },
  getTodaysBasket: getBasketData,
  getPortfolio,
  getHoldings,
  getPerformance,
  exportPortfolioCsv,
  exportPortfolioExcel,
  exportPortfolioPdf,
  runBacktest,
  getBacktest: getBacktestOverview,
  getBacktestHistory,
  getMarketIntelligence,
  explainStock,
  reviewPortfolio,
  getDailyAiReport,
  getBroker,
  getBrokerStatus,
  registerUser,
  loginUser,
  getSession,
  logout,
  listUsers,
  getPlans,
  getPaymentStatus,
  useFeature,
  getNotificationStatus,
  sendNotification,
} as const;

export type RadhaEngine = typeof Engine;
