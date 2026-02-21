/**
 * NestJS Error Tracking Service
 * Tracks and reports errors for AI model performance
 */

import { Injectable, Logger } from '@nestjs/common';

export interface ErrorLog {
  id: string;
  type: 'error' | 'warning' | 'info';
  category: 'api' | 'model' | 'validation' | 'network' | 'database';
  message: string;
  stack?: string;
  metadata?: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp: number;
  
  // AI-specific fields
  modelType?: 'textExtraction' | 'pricePrediction' | 'riskAssessment';
  modelName?: string;
  accuracy?: number;
  responseTime?: number;
  retryCount?: number;
}

export interface ErrorRateStats {
  total: number;
  byCategory: Record<string, number>;
  byModel: Record<string, { total: number; errors: number; rate: number }>;
  recentErrors: ErrorLog[];
}

@Injectable()
export class ErrorTrackingService {
  private readonly logger = new Logger(ErrorTrackingService.name);
  private errorLogs: ErrorLog[] = [];
  private maxLogsSize = 1000;
  
  // Error rate tracking
  private errorCounts: Map<string, number> = new Map();
  private modelErrorRates: Map<string, { total: number; errors: number }> = new Map();
  
  /**
   * Track an error
   */
  trackError(log: Omit<ErrorLog, 'id' | 'timestamp'>): void {
    const errorLog: ErrorLog = {
      ...log,
      id: this.generateId(),
      timestamp: Date.now(),
    };
    
    this.errorLogs.push(errorLog);
    
    // Update counts
    this.updateErrorCounts(log);
    
    // Log to console
    this.logError(errorLog);
    
    // Keep only recent logs
    if (this.errorLogs.length > this.maxLogsSize) {
      this.errorLogs = this.errorLogs.slice(-this.maxLogsSize);
    }
  }
  
  /**
   * Track API error
   */
  trackApiError(
    endpoint: string,
    status: number,
    message: string,
    metadata?: Record<string, any>
  ): void {
    this.trackError({
      type: status >= 500 ? 'error' : 'warning',
      category: 'api',
      message: `API Error: ${endpoint} - ${message}`,
      metadata: {
        endpoint,
        status,
        ...metadata,
      },
    });
  }
  
  /**
   * Track AI model error
   */
  trackModelError(
    modelType: 'textExtraction' | 'pricePrediction' | 'riskAssessment',
    error: Error | string,
    metadata?: Record<string, any>
  ): void {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    
    this.trackError({
      type: 'error',
      category: 'model',
      message: `AI Model Error (${modelType}): ${message}`,
      stack,
      modelType,
      metadata,
    });
    
    // Update model error rate
    this.updateModelErrorRate(modelType);
  }
  
  /**
   * Track AI model success
   */
  trackModelSuccess(
    modelType: 'textExtraction' | 'pricePrediction' | 'riskAssessment',
    responseTime: number,
    accuracy?: number,
    errorRate?: number
  ): void {
    // Update model stats
    const key = modelType;
    const current = this.modelErrorRates.get(key) || { total: 0, errors: 0 };
    this.modelErrorRates.set(key, {
      total: current.total + 1,
      errors: current.errors,
    });
    
    // Check against PRD targets
    this.checkPRDTargets(modelType, responseTime, accuracy, errorRate);
  }
  
  /**
   * Check PRD performance targets
   */
  private checkPRDTargets(
    modelType: string,
    responseTime: number,
    accuracy?: number,
    errorRate?: number
  ): void {
    const targets = {
      textExtraction: { maxTime: 10000, minAccuracy: 0.95 },
      pricePrediction: { maxTime: 10000, maxError: 0.10 },
      riskAssessment: { maxTime: 10000 },
    };
    
    const target = targets[modelType as keyof typeof targets];
    if (!target) return;
    
    // Check response time
    if (responseTime > target.maxTime) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `${modelType} response time (${responseTime}ms) exceeds target (${target.maxTime}ms)`,
        modelType: modelType as any,
        responseTime,
      });
    }
    
    // Check text extraction accuracy
    if (modelType === 'textExtraction' && accuracy !== undefined && accuracy < 0.95) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `Text extraction accuracy (${(accuracy * 100).toFixed(1)}%) below target (95%)`,
        modelType: modelType as any,
        accuracy,
        responseTime,
      });
    }
    
    // Check price prediction error rate
    if (modelType === 'pricePrediction' && errorRate !== undefined && errorRate > 0.10) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `Price prediction error (${(errorRate * 100).toFixed(1)}%) exceeds target (10%)`,
        modelType: modelType as any,
        modelName: 'gpt-4o-mini',
        responseTime,
      });
    }
  }
  
  /**
   * Update error counts
   */
  private updateErrorCounts(log: Omit<ErrorLog, 'id' | 'timestamp'>): void {
    const categoryKey = `${log.category}`;
    this.errorCounts.set(categoryKey, (this.errorCounts.get(categoryKey) || 0) + 1);
  }
  
  /**
   * Update model error rate
   */
  private updateModelErrorRate(modelType: string): void {
    const key = modelType;
    const current = this.modelErrorRates.get(key) || { total: 0, errors: 0 };
    this.modelErrorRates.set(key, {
      total: current.total + 1,
      errors: current.errors + 1,
    });
  }
  
  /**
   * Log error to console
   */
  private logError(log: ErrorLog): void {
    const prefix = `[ErrorTracker] ${log.type.toUpperCase()}`;
    
    switch (log.type) {
      case 'error':
        this.logger.error(`${prefix} [${log.category}] ${log.message}`, log.stack);
        break;
      case 'warning':
        this.logger.warn(`${prefix} [${log.category}] ${log.message}`);
        break;
      default:
        this.logger.log(`${prefix} [${log.category}] ${log.message}`);
    }
  }
  
  /**
   * Get error rate statistics
   */
  getErrorRateStats(periodMs?: number): ErrorRateStats {
    const now = Date.now();
    const cutoff = periodMs ? now - periodMs : 0;
    
    const recentLogs = this.errorLogs.filter(log => log.timestamp > cutoff);
    
    // Group by category
    const byCategory: Record<string, number> = {};
    for (const log of recentLogs) {
      byCategory[log.category] = (byCategory[log.category] || 0) + 1;
    }
    
    // Group by model
    const byModel: Record<string, { total: number; errors: number; rate: number }> = {};
    for (const [model, stats] of this.modelErrorRates) {
      byModel[model] = {
        total: stats.total,
        errors: stats.errors,
        rate: stats.total > 0 ? stats.errors / stats.total : 0,
      };
    }
    
    return {
      total: recentLogs.length,
      byCategory,
      byModel,
      recentErrors: recentLogs.slice(-10),
    };
  }
  
  /**
   * Get recent errors
   */
  getRecentErrors(limit: number = 50): ErrorLog[] {
    return this.errorLogs.slice(-limit);
  }
  
  /**
   * Clear error logs
   */
  clearLogs(): void {
    this.errorLogs = [];
  }
  
  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default ErrorTrackingService;
