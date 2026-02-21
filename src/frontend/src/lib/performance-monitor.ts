/**
 * Performance Monitor - Frontend Performance Tracking
 * Tracks FCP, LCP, FID, CLS and custom metrics
 */

export interface PerformanceMetrics {
  // Core Web Vitals
  fcp?: number;        // First Contentful Paint
  lcp?: number;        // Largest Contentful Paint
  fid?: number;        // First Input Delay
  cls?: number;        // Cumulative Layout Shift
  
  // Custom metrics
  ttfb?: number;       // Time to First Byte
  domReady?: number;   // DOM Ready
  loadComplete?: number; // Page Load Complete
  
  // API metrics
  apiLatency?: Record<string, number>;
  apiErrors?: Record<string, number>;
  
  // AI Model metrics
  modelResponseTime?: number;
  modelErrorRate?: number;
  extractionAccuracy?: number;
  predictionError?: number;
  
  timestamp: number;
}

export interface PerformanceConfig {
  enableAutoReport: boolean;
  reportEndpoint: string;
  sampleRate: number;
  maxQueueSize: number;
}

const defaultConfig: PerformanceConfig = {
  enableAutoReport: true,
  reportEndpoint: '/api/monitoring/performance',
  sampleRate: 1.0,
  maxQueueSize: 50,
};

class PerformanceMonitor {
  private config: PerformanceConfig;
  private metricsQueue: PerformanceMetrics[] = [];
  private isMonitoring = false;
  
  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }
  
  /**
   * Initialize performance monitoring
   */
  init(): void {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    
    // Track Core Web Vitals
    this.trackWebVitals();
    
    // Track page load metrics
    this.trackPageLoad();
    
    // Track API calls
    this.trackApiCalls();
    
    console.log('[PerformanceMonitor] Initialized');
  }
  
  /**
   * Track Core Web Vitals using Performance Observer
   */
  private trackWebVitals(): void {
    // LCP - Largest Contentful Paint
    this.observePerformanceEntry('largest-contentful-paint', (entry) => {
      this.recordMetric('lcp', entry.startTime + entry.duration);
    });
    
    // FID - First Input Delay
    this.observePerformanceEntry('first-input', (entry) => {
      this.recordMetric('fid', entry.processingStart - entry.startTime);
    });
    
    // CLS - Cumulative Layout Shift
    this.observePerformanceEntry('layout-shift', (entry) => {
      if (!entry.hadRecentInput) {
        this.recordMetric('cls', (this.getMetric('cls') || 0) + entry.value);
      }
    });
    
    // FCP - First Contentful Paint
    this.observePerformanceEntry('paint', (entry) => {
      if (entry.name === 'first-contentful-paint') {
        this.recordMetric('fcp', entry.startTime);
      }
    });
  }
  
  /**
   * Track page load metrics
   */
  private trackPageLoad(): void {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const timing = performance.timing;
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (navigation) {
          this.recordMetric('ttfb', navigation.responseStart);
          this.recordMetric('domReady', navigation.domContentLoadedEventEnd - navigation.fetchStart);
          this.recordMetric('loadComplete', navigation.loadEventEnd - navigation.fetchStart);
        }
      }, 0);
    });
  }
  
  /**
   * Track API calls
   */
  private trackApiCalls(): void {
    const originalFetch = window.fetch;
    
    window.fetch = async (...args) => {
      const startTime = performance.now();
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
      
      try {
        const response = await originalFetch(...args);
        const latency = performance.now() - startTime;
        
        this.recordApiMetric(url, latency, response.ok);
        
        return response;
      } catch (error) {
        this.recordApiMetric(url, performance.now() - startTime, false);
        throw error;
      }
    };
  }
  
  /**
   * Observe performance entries
   */
  private observePerformanceEntry(
    type: string,
    callback: (entry: PerformanceEntry) => void
  ): void {
    if (!('PerformanceObserver' in window)) return;
    
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          callback(entry);
        }
      });
      
      observer.observe({ type, buffered: true });
    } catch (e) {
      console.warn('[PerformanceMonitor] Observer not supported:', e);
    }
  }
  
  /**
   * Record a metric value
   */
  private recordMetric(name: keyof PerformanceMetrics, value: number): void {
    const metric: PerformanceMetrics = {
      [name]: value,
      timestamp: Date.now(),
    } as PerformanceMetrics;
    
    this.metricsQueue.push(metric);
    this.flushMetrics();
  }
  
  /**
   * Record API metric
   */
  private recordApiMetric(url: string, latency: number, success: boolean): void {
    const endpoint = this.extractEndpoint(url);
    
    const metric: PerformanceMetrics = {
      apiLatency: { [endpoint]: latency },
      apiErrors: success ? {} : { [endpoint]: 1 },
      timestamp: Date.now(),
    };
    
    this.metricsQueue.push(metric);
    this.flushMetrics();
  }
  
  /**
   * Extract endpoint from URL
   */
  private extractEndpoint(url: string): string {
    try {
      const parsed = new URL(url);
      return parsed.pathname;
    } catch {
      return url;
    }
  }
  
  /**
   * Get current metric value
   */
  private getMetric(name: string): number | undefined {
    const recent = this.metricsQueue.slice(-10);
    for (const metric of recent.reverse()) {
      if ((metric as any)[name] !== undefined) {
        return (metric as any)[name];
      }
    }
    return undefined;
  }
  
  /**
   * Record AI model performance
   */
  recordModelPerformance(
    modelType: 'textExtraction' | 'pricePrediction' | 'riskAssessment',
    responseTime: number,
    success: boolean,
    accuracy?: number,
    errorRate?: number
  ): void {
    const metric: PerformanceMetrics = {
      modelResponseTime: responseTime,
      modelErrorRate: success ? 0 : 1,
      extractionAccuracy: accuracy,
      predictionError: errorRate,
      timestamp: Date.now(),
    };
    
    this.metricsQueue.push(metric);
    this.flushMetrics();
    
    // Check against PRD targets
    this.checkPerformanceTargets(modelType, responseTime, accuracy, errorRate);
  }
  
  /**
   * Check if performance meets PRD targets
   */
  private checkPerformanceTargets(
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
    
    if (responseTime > target.maxTime) {
      console.warn(
        `[PerformanceMonitor] ${modelType} response time (${responseTime}ms) exceeds target (${target.maxTime}ms)`
      );
    }
    
    if (modelType === 'textExtraction' && accuracy !== undefined && accuracy < 0.95) {
      console.warn(
        `[PerformanceMonitor] Text extraction accuracy (${(accuracy * 100).toFixed(1)}%) below target (95%)`
      );
    }
    
    if (modelType === 'pricePrediction' && errorRate !== undefined && errorRate > 0.10) {
      console.warn(
        `[PerformanceMonitor] Price prediction error (${(errorRate * 100).toFixed(1)}%) exceeds target (10%)`
      );
    }
  }
  
  /**
   * Flush metrics to server
   */
  private flushMetrics(): void {
    if (this.metricsQueue.length >= this.config.maxQueueSize) {
      this.reportMetrics();
    }
  }
  
  /**
   * Report metrics to server
   */
  async reportMetrics(): Promise<void> {
    if (this.metricsQueue.length === 0) return;
    
    const metrics = [...this.metricsQueue];
    this.metricsQueue = [];
    
    if (!this.config.enableAutoReport) return;
    
    try {
      await fetch(this.config.reportEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metrics }),
      });
    } catch (error) {
      console.error('[PerformanceMonitor] Failed to report metrics:', error);
      // Re-queue on failure
      this.metricsQueue.push(...metrics);
    }
  }
  
  /**
   * Get current metrics summary
   */
  getMetricsSummary(): PerformanceMetrics {
    const summary: PerformanceMetrics = { timestamp: Date.now() };
    
    for (const metric of this.metricsQueue) {
      if (metric.lcp !== undefined) summary.lcp = metric.lcp;
      if (metric.fid !== undefined) summary.fid = metric.fid;
      if (metric.cls !== undefined) summary.cls = metric.cls;
      if (metric.fcp !== undefined) summary.fcp = metric.fcp;
      if (metric.modelResponseTime !== undefined) {
        summary.modelResponseTime = metric.modelResponseTime;
      }
    }
    
    return summary;
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.reportMetrics();
    this.isMonitoring = false;
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Export for manual use
export default PerformanceMonitor;
