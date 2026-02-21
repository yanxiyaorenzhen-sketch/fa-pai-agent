/**
 * NestJS Performance Monitoring Middleware
 * Tracks request performance and AI model metrics
 */

import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

export interface PerformanceMetric {
  method: string;
  url: string;
  statusCode: number;
  responseTime: number;
  timestamp: number;
  userAgent?: string;
  ip?: string;
  
  // AI-specific metrics
  aiModel?: string;
  aiModelType?: 'textExtraction' | 'pricePrediction' | 'riskAssessment';
  aiResponseTime?: number;
  aiErrorRate?: number;
}

export interface PerformanceStats {
  totalRequests: number;
  avgResponseTime: number;
  p50ResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  errorRate: number;
  byEndpoint: Record<string, { count: number; avgTime: number }>;
}

@Injectable()
export class PerformanceMonitorMiddleware implements NestMiddleware {
  private readonly logger = new Logger(PerformanceMonitorMiddleware.name);
  private metrics: PerformanceMetric[] = [];
  private maxMetricsSize = 1000;
  
  use(req: Request, res: Response, next: NextFunction) {
    const startTime = performance.now();
    const url = req.originalUrl || req.url;
    
    // Capture response finish event
    res.on('finish', () => {
      const responseTime = performance.now() - startTime;
      
      const metric: PerformanceMetric = {
        method: req.method,
        url,
        statusCode: res.statusCode,
        responseTime,
        timestamp: Date.now(),
        userAgent: req.get('user-agent'),
        ip: req.ip,
      };
      
      this.recordMetric(metric);
      
      // Log slow requests
      if (responseTime > 5000) {
        this.logger.warn(
          `Slow request: ${req.method} ${url} took ${responseTime.toFixed(2)}ms`
        );
      }
      
      // Log errors
      if (res.statusCode >= 500) {
        this.logger.error(
          `Error response: ${req.method} ${url} returned ${res.statusCode}`
        );
      }
    });
    
    next();
  }
  
  /**
   * Record a performance metric
   */
  private recordMetric(metric: PerformanceMetric): void {
    this.metrics.push(metric);
    
    // Keep only recent metrics
    if (this.metrics.length > this.maxMetricsSize) {
      this.metrics = this.metrics.slice(-this.maxMetricsSize);
    }
  }
  
  /**
   * Record AI model performance
   */
  recordAIModelPerformance(
    modelType: 'textExtraction' | 'pricePrediction' | 'riskAssessment',
    responseTime: number,
    error: boolean,
    modelName?: string
  ): void {
    const metric: PerformanceMetric = {
      method: 'AI_MODEL',
      url: `/ai/${modelType}`,
      statusCode: error ? 500 : 200,
      responseTime,
      timestamp: Date.now(),
      aiModel: modelName,
      aiModelType: modelType,
      aiResponseTime: responseTime,
      aiErrorRate: error ? 1 : 0,
    };
    
    this.recordMetric(metric);
    
    // Check against PRD targets
    this.checkPRDTargets(modelType, responseTime);
  }
  
  /**
   * Check if performance meets PRD targets
   */
  private checkPRDTargets(
    modelType: string,
    responseTime: number
  ): void {
    const maxResponseTime = 10000; // 10s
    
    if (responseTime > maxResponseTime) {
      this.logger.warn(
        `AI Model ${modelType} response time (${responseTime}ms) exceeds PRD target (${maxResponseTime}ms)`
      );
    }
  }
  
  /**
   * Get performance statistics
   */
  getStats(periodMs?: number): PerformanceStats {
    const now = Date.now();
    const cutoff = periodMs ? now - periodMs : 0;
    
    const recentMetrics = this.metrics.filter(m => m.timestamp > cutoff);
    
    if (recentMetrics.length === 0) {
      return {
        totalRequests: 0,
        avgResponseTime: 0,
        p50ResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
        errorRate: 0,
        byEndpoint: {},
      };
    }
    
    // Calculate response times
    const responseTimes = recentMetrics
      .map(m => m.responseTime)
      .sort((a, b) => a - b);
    
    const totalResponseTime = responseTimes.reduce((a, b) => a + b, 0);
    const avgResponseTime = totalResponseTime / responseTimes.length;
    
    const p50Index = Math.floor(responseTimes.length * 0.5);
    const p95Index = Math.floor(responseTimes.length * 0.95);
    const p99Index = Math.floor(responseTimes.length * 0.99);
    
    // Calculate error rate
    const errorCount = recentMetrics.filter(m => m.statusCode >= 500).length;
    const errorRate = errorCount / recentMetrics.length;
    
    // Group by endpoint
    const byEndpoint: Record<string, { count: number; avgTime: number }> = {};
    
    for (const metric of recentMetrics) {
      const endpoint = metric.url.split('?')[0]; // Remove query params
      
      if (!byEndpoint[endpoint]) {
        byEndpoint[endpoint] = { count: 0, totalTime: 0 };
      }
      
      byEndpoint[endpoint].count++;
      byEndpoint[endpoint].totalTime += metric.responseTime;
    }
    
    // Calculate averages
    for (const endpoint of Object.keys(byEndpoint)) {
      byEndpoint[endpoint].avgTime = 
        byEndpoint[endpoint].totalTime / byEndpoint[endpoint].count;
      delete (byEndpoint[endpoint] as any).totalTime;
    }
    
    return {
      totalRequests: recentMetrics.length,
      avgResponseTime,
      p50ResponseTime: responseTimes[p50Index] || 0,
      p95ResponseTime: responseTimes[p95Index] || 0,
      p99ResponseTime: responseTimes[p99Index] || 0,
      errorRate,
      byEndpoint,
    };
  }
  
  /**
   * Get recent metrics
   */
  getRecentMetrics(limit: number = 100): PerformanceMetric[] {
    return this.metrics.slice(-limit);
  }
  
  /**
   * Clear metrics
   */
  clearMetrics(): void {
    this.metrics = [];
  }
}

export default PerformanceMonitorMiddleware;
