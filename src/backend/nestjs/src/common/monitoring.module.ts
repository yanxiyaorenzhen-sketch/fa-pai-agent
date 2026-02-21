/**
 * Monitoring Module - Performance and Error Tracking
 */

import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { CacheService } from './cache.service';
import { ErrorTrackingService } from './error-tracking.service';
import { PerformanceMonitorMiddleware } from './performance.middleware';

@Module({
  providers: [
    CacheService,
    ErrorTrackingService,
  ],
  exports: [
    CacheService,
    ErrorTrackingService,
  ],
})
export class MonitoringModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(PerformanceMonitorMiddleware)
      .forRoutes('*');
  }
}
