/**
 * Error Tracking Service - Frontend Error Monitoring
 * Tracks and reports errors for AI model performance
 */

export interface ErrorLog {
  id: string;
  type: 'error' | 'warning' | 'info';
  category: 'api' | 'model' | 'validation' | 'network' | 'ui';
  message: string;
  stack?: string;
  metadata?: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp: number;
  // AI-specific fields
  modelType?: 'textExtraction' | 'pricePrediction' | 'riskAssessment';
  accuracy?: number;
  responseTime?: number;
  retryCount?: number;
}

export interface ErrorRateStats {
  total: number;
  byCategory: Record<string, number>;
  byModel: Record<string, { total: number; rate: number }>;
  recentErrors: ErrorLog[];
}

export interface ErrorTrackingConfig {
  enableAutoReport: boolean;
  reportEndpoint: string;
  maxQueueSize: number;
  sampleRate: number;
  ignoredPatterns: RegExp[];
}

const defaultConfig: ErrorTrackingConfig = {
  enableAutoReport: true,
  reportEndpoint: '/api/monitoring/errors',
  maxQueueSize: 50,
  sampleRate: 1.0,
  ignoredPatterns: [
    /ResizeObserver/i,
    /Network Error/i, // Ignore generic network errors
  ],
};

class ErrorTracker {
  private config: ErrorTrackingConfig;
  private errorQueue: ErrorLog[] = [];
  private sessionId: string;
  private errorCounts: Map<string, number> = new Map();
  private modelErrorRates: Map<string, { total: number; errors: number }> = new Map();
  
  constructor(config: Partial<ErrorTrackingConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.sessionId = this.generateSessionId();
  }
  
  /**
   * Initialize error tracking
   */
  init(): void {
    // Set up global error handlers
    this.setupGlobalErrorHandlers();
    
    // Track unhandled promise rejections
    this.setupUnhandledRejections();
    
    console.log('[ErrorTracker] Initialized with session:', this.sessionId);
  }
  
  /**
   * Set up global error handlers
   */
  private setupGlobalErrorHandlers(): void {
    if (typeof window === 'undefined') return;
    
    window.onerror = (
      message,
      source,
      lineno,
      colno,
      error
    ) => {
      this.trackError({
        type: 'error',
        category: 'ui',
        message: String(message),
        stack: error?.stack,
        metadata: {
          source,
          lineno,
          colno,
        },
      });
      
      return false; // Don't prevent default
    };
    
    window.addEventListener('error', (event) => {
      if (this.shouldIgnore(event.message)) return;
      
      this.trackError({
        type: 'error',
        category: 'ui',
        message: event.message,
        stack: event.error?.stack,
        metadata: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });
  }
  
  /**
   * Set up unhandled promise rejection handler
   */
  private setupUnhandledRejections(): void {
    if (typeof window === 'undefined') return;
    
    window.addEventListener('unhandledrejection', (event) => {
      const error = event.reason;
      const message = error?.message || String(error);
      
      this.trackError({
        type: 'error',
        category: 'network',
        message,
        stack: error?.stack,
        metadata: {
          promise: error?.constructor?.name,
        },
      });
    });
  }
  
  /**
   * Track an error
   */
  trackError(log: Omit<ErrorLog, 'id' | 'timestamp' | 'sessionId'>): void {
    // Check if should ignore
    if (this.shouldIgnore(log.message)) return;
    
    const errorLog: ErrorLog = {
      ...log,
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
    };
    
    this.errorQueue.push(errorLog);
    this.updateErrorCounts(log);
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.group(`[ErrorTracker] ${log.type.toUpperCase()}`);
      console.log('Category:', log.category);
      console.log('Message:', log.message);
      if (log.stack) console.log('Stack:', log.stack);
      console.log('Metadata:', log.metadata);
      console.groupEnd();
    }
    
    // Flush if queue is full
    if (this.errorQueue.length >= this.config.maxQueueSize) {
      this.reportErrors();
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
      message: `API Error: ${message}`,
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
    const message = typeof error === 'string' ? error : error.message;
    const stack = typeof error === 'string' ? undefined : error.stack;
    
    this.trackError({
      type: 'error',
      category: 'model',
      message: `AI Model Error (${modelType}): ${message}`,
      stack,
      modelType,
      metadata,
    });
  }
  
  /**
   * Track AI model success for error rate calculation
   */
  trackModelSuccess(
    modelType: 'textExtraction' | 'pricePrediction' | 'riskAssessment',
    responseTime: number,
    accuracy?: number,
    errorRate?: number
  ): void {
    const key = modelType;
    const current = this.modelErrorRates.get(key) || { total: 0, errors: 0 };
    
    this.modelErrorRates.set(key, {
      total: current.total + 1,
      errors: current.errors,
    });
    
    // Check if error rate exceeds threshold
    const rate = current.total > 0 ? current.errors / current.total : 0;
    
    if (modelType === 'textExtraction' && accuracy !== undefined && accuracy < 0.95) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `Text extraction accuracy below threshold: ${(accuracy * 100).toFixed(1)}%`,
        modelType,
        accuracy,
        responseTime,
      });
    }
    
    if (modelType === 'pricePrediction' && errorRate !== undefined && errorRate > 0.10) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `Price prediction error rate above threshold: ${(errorRate * 100).toFixed(1)}%`,
        modelType,
        predictionError: errorRate,
        responseTime,
      });
    }
    
    if (responseTime > 10000) {
      this.trackError({
        type: 'warning',
        category: 'model',
        message: `Model response time exceeded 10s: ${responseTime}ms`,
        modelType,
        responseTime,
      });
    }
  }
  
  /**
   * Update error counts
   */
  private updateErrorCounts(log: Omit<ErrorLog, 'id' | 'timestamp' | 'sessionId'>): void {
    const categoryKey = `${log.category}`;
    this.errorCounts.set(categoryKey, (this.errorCounts.get(categoryKey) || 0) + 1);
    
    if (log.modelType) {
      const modelKey = log.modelType;
      const current = this.modelErrorRates.get(modelKey) || { total: 0, errors: 0 };
      this.modelErrorRates.set(modelKey, {
        total: current.total + 1,
        errors: current.errors + 1,
      });
    }
  }
  
  /**
   * Check if error should be ignored
   */
  private shouldIgnore(message: string): boolean {
    return this.config.ignoredPatterns.some((pattern) => pattern.test(message));
  }
  
  /**
   * Get error rate statistics
   */
  getErrorRateStats(): ErrorRateStats {
    const byCategory: Record<string, number> = {};
    const byModel: Record<string, { total: number; rate: number }> = {};
    
    this.errorCounts.forEach((count, category) => {
      byCategory[category] = count;
    });
    
    this.modelErrorRates.forEach((stats, model) => {
      byModel[model] = {
        total: stats.total,
        rate: stats.total > 0 ? stats.errors / stats.total : 0,
      };
    });
    
    return {
      total: this.errorQueue.length,
      byCategory,
      byModel,
      recentErrors: this.errorQueue.slice(-10),
    };
  }
  
  /**
   * Report errors to server
   */
  async reportErrors(): Promise<void> {
    if (this.errorQueue.length === 0) return;
    
    const errors = [...this.errorQueue];
    this.errorQueue = [];
    
    if (!this.config.enableAutoReport) return;
    
    try {
      await fetch(this.config.reportEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ errors, sessionId: this.sessionId }),
      });
    } catch (error) {
      console.error('[ErrorTracker] Failed to report errors:', error);
      // Re-queue on failure
      this.errorQueue.push(...errors);
    }
  }
  
  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Generate session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.reportErrors();
  }
}

// Export singleton instance
export const errorTracker = new ErrorTracker();

export default ErrorTracker;
