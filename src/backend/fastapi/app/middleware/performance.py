"""
FastAPI Performance Monitoring Middleware
Tracks request performance and AI model metrics
"""

import time
import uuid
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp


class PerformanceMonitorMiddleware(BaseHTTPMiddleware):
    """Middleware for monitoring API performance"""
    
    def __init__(self, app: ASGIApp):
        super().__init__(app)
        self.metrics: list[dict] = []
        self.max_metrics_size = 1000
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Generate request ID
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        # Start timing
        start_time = time.perf_counter()
        
        # Process request
        response = None
        error = None
        
        try:
            response = await call_next(request)
        except Exception as e:
            error = e
            raise
        
        finally:
            # Calculate response time
            response_time = (time.perf_counter() - start_time) * 1000  # ms
            
            # Record metric
            metric = {
                'request_id': request_id,
                'method': request.method,
                'url': str(request.url.path),
                'status_code': response.status_code if response else 500,
                'response_time': response_time,
                'timestamp': int(time.time() * 1000),
                'error': str(error) if error else None,
            }
            
            self.record_metric(metric)
            
            # Log slow requests
            if response_time > 5000:
                print(f"[Performance] Slow request: {request.method} {request.url.path} took {response_time:.2f}ms")
        
        return response
    
    def record_metric(self, metric: dict) -> None:
        """Record a performance metric"""
        self.metrics.append(metric)
        
        # Keep only recent metrics
        if len(self.metrics) > self.max_metrics_size:
            self.metrics = self.metrics[-self.max_metrics_size:]
    
    def get_metrics(self, limit: int = 100) -> list[dict]:
        """Get recent metrics"""
        return self.metrics[-limit:]
    
    def get_stats(self, period_ms: int = None) -> dict:
        """Get performance statistics"""
        metrics = self.metrics
        
        if period_ms:
            cutoff = int(time.time() * 1000) - period_ms
            metrics = [m for m in metrics if m['timestamp'] > cutoff]
        
        if not metrics:
            return {
                'total_requests': 0,
                'avg_response_time': 0,
                'p50_response_time': 0,
                'p95_response_time': 0,
                'p99_response_time': 0,
                'error_rate': 0,
            }
        
        # Calculate response times
        response_times = sorted([m['response_time'] for m in metrics])
        total_time = sum(response_times)
        
        p50_idx = int(len(response_times) * 0.5)
        p95_idx = int(len(response_times) * 0.95)
        p99_idx = int(len(response_times) * 0.99)
        
        # Calculate error rate
        error_count = sum(1 for m in metrics if m['status_code'] >= 500)
        
        return {
            'total_requests': len(metrics),
            'avg_response_time': total_time / len(metrics),
            'p50_response_time': response_times[p50_idx] if response_times else 0,
            'p95_response_time': response_times[p95_idx] if response_times else 0,
            'p99_response_time': response_times[p99_idx] if response_times else 0,
            'error_rate': error_count / len(metrics),
        }
    
    def clear_metrics(self) -> None:
        """Clear all metrics"""
        self.metrics = []


class AIModelPerformanceMiddleware(BaseHTTPMiddleware):
    """Middleware specifically for tracking AI model performance"""
    
    def __init__(self, app: ASGIApp):
        super().__init__(app)
        self.model_metrics: list[dict] = []
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Only track AI model endpoints
        if '/ai/' in request.url.path:
            start_time = time.perf_counter()
            
            try:
                response = await call_next(request)
                response_time = (time.perf_counter() - start_time) * 1000
                
                # Record model performance
                self.record_model_metric(
                    model_type=self._extract_model_type(request.url.path),
                    response_time=response_time,
                    success=response.status_code < 400,
                    status_code=response.status_code
                )
                
                # Check PRD targets
                self._check_prd_targets(
                    request.url.path,
                    response_time,
                    response.status_code
                )
                
                return response
                
            except Exception as e:
                response_time = (time.perf_counter() - start_time) * 1000
                
                self.record_model_metric(
                    model_type=self._extract_model_type(request.url.path),
                    response_time=response_time,
                    success=False,
                    error=str(e)
                )
                
                raise
        
        return await call_next(request)
    
    def _extract_model_type(self, path: str) -> str:
        """Extract model type from URL path"""
        if 'text-extraction' in path or 'pdf' in path:
            return 'textExtraction'
        elif 'price' in path or 'valuation' in path:
            return 'pricePrediction'
        elif 'risk' in path:
            return 'riskAssessment'
        return 'unknown'
    
    def record_model_metric(
        self,
        model_type: str,
        response_time: float,
        success: bool,
        status_code: int = None,
        error: str = None
    ) -> None:
        """Record AI model performance metric"""
        metric = {
            'model_type': model_type,
            'response_time': response_time,
            'success': success,
            'status_code': status_code,
            'error': error,
            'timestamp': int(time.time() * 1000),
        }
        
        self.model_metrics.append(metric)
        
        # Keep only recent metrics
        if len(self.model_metrics) > 500:
            self.model_metrics = self.model_metrics[-500:]
    
    def _check_prd_targets(self, path: str, response_time: float, status_code: int) -> None:
        """Check if performance meets PRD targets"""
        max_response_time = 10000  # 10s
        
        if response_time > max_response_time:
            print(f"[Performance] Warning: {path} response time ({response_time:.0f}ms) exceeds PRD target (10000ms)")
    
    def get_model_stats(self) -> dict:
        """Get AI model performance statistics"""
        if not self.model_metrics:
            return {
                'total_requests': 0,
                'avg_response_time': 0,
                'error_rate': 0,
                'by_model': {}
            }
        
        # Group by model type
        by_model: dict = {}
        
        for metric in self.model_metrics:
            model_type = metric['model_type']
            
            if model_type not in by_model:
                by_model[model_type] = {
                    'total': 0,
                    'success': 0,
                    'errors': 0,
                    'response_times': []
                }
            
            by_model[model_type]['total'] += 1
            by_model[model_type]['response_times'].append(metric['response_time'])
            
            if metric['success']:
                by_model[model_type]['success'] += 1
            else:
                by_model[model_type]['errors'] += 1
        
        # Calculate averages
        for model_type in by_model:
            stats = by_model[model_type]
            stats['avg_response_time'] = sum(stats['response_times']) / len(stats['response_times'])
            stats['error_rate'] = stats['errors'] / stats['total']
            del stats['response_times']
        
        total_requests = len(self.model_metrics)
        total_errors = sum(1 for m in self.model_metrics if not m['success'])
        
        return {
            'total_requests': total_requests,
            'total_errors': total_errors,
            'error_rate': total_errors / total_requests if total_requests > 0 else 0,
            'by_model': by_model
        }
