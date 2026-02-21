/**
 * AI Model Configuration
 * Based on PRD requirements:
 * - 文本提取准确率目标 ≥95%
 * - 成交价预测误差 ≤10%
 * - 响应时间 ≤10s
 */

export interface ModelConfig {
  // Text Extraction (PDF/文档解析)
  textExtraction: {
    modelName: string;
    minAccuracy: number;  // 95%
    timeout: number;      // 10s
    retryAttempts: number;
    confidenceThreshold: number;
  };
  
  // Price Prediction (成交价预测)
  pricePrediction: {
    modelName: string;
    maxErrorRate: number; // 10%
    timeout: number;     // 10s
    features: string[];
    confidenceThreshold: number;
  };
  
  // Risk Assessment (风险评估)
  riskAssessment: {
    modelName: string;
    timeout: number;
    riskCategories: string[];
  };
  
  // General AI settings
  general: {
    maxResponseTime: number;  // 10s
    enableWarmUp: boolean;
    cacheEnabled: boolean;
    maxRetries: number;
  };
}

export const modelConfig: ModelConfig = {
  textExtraction: {
    modelName: 'gpt-4o-mini',
    minAccuracy: 0.95,
    timeout: 10000,
    retryAttempts: 3,
    confidenceThreshold: 0.95,
  },
  
  pricePrediction: {
    modelName: 'gpt-4o-mini',
    maxErrorRate: 0.10,
    timeout: 10000,
    features: [
      'location',
      'area',
      'floor',
      'buildingAge',
      'propertyType',
      'marketPrice',
      'auctionPrice',
      'competitionLevel',
    ],
    confidenceThreshold: 0.90,
  },
  
  riskAssessment: {
    modelName: 'gpt-4o-mini',
    timeout: 8000,
    riskCategories: [
      'legal_risk',
      'financial_risk',
      'property_risk',
      'market_risk',
    ],
  },
  
  general: {
    maxResponseTime: 10000,
    enableWarmUp: true,
    cacheEnabled: true,
    maxRetries: 3,
  },
};

export default modelConfig;
