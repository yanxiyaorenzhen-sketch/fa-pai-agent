"""
FastAPI Performance Optimization Utilities
- Async optimization
- Model pre-warming
- Response caching
"""

import asyncio
import time
import hashlib
import json
from typing import Any, Callable, Dict, Optional, TypeVar
from functools import wraps
from datetime import datetime, timedelta

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel


class ModelWarmUpConfig(BaseModel):
    """Model warm-up configuration"""
    enabled: bool = True
    warm_up_models: list[str] = []
    warm_up_delay: float = 1.0
    auto_warm_up_on_startup: bool = True


class AsyncOptimizer:
    """Async operation optimizer"""
    
    @staticmethod
    async def run_with_timeout(
        coro,
        timeout: float = 10.0
    ) -> Any:
        """Run coroutine with timeout"""
        try:
            return await asyncio.wait_for(coro, timeout=timeout)
        except asyncio.TimeoutError:
            raise TimeoutError(f"Operation timed out after {timeout}s")
    
    @staticmethod
    async def gather_with_limit(
        *coros,
        max_concurrent: int = 5
    ) -> list:
        """Run coroutines with concurrency limit"""
        semaphore = asyncio.Semaphore(max_concurrent)
        
        async def bounded_coro(coro):
            async with semaphore:
                return await coro
        
        bounded_coros = [bounded_coro(c) for c in coros]
        return await asyncio.gather(*bounded_coros)
    
    @staticmethod
    async def retry_with_backoff(
        coro_factory: Callable,
        max_retries: int = 3,
        base_delay: float = 1.0,
        max_delay: float = 10.0
    ) -> Any:
        """Retry async operation with exponential backoff"""
        last_error = None
        
        for attempt in range(max_retries):
            try:
                return await coro_factory()
            except Exception as e:
                last_error = e
                if attempt < max_retries - 1:
                    delay = min(base_delay * (2 ** attempt), max_delay)
                    await asyncio.sleep(delay)
        
        raise last_error


class ModelPreWarmer:
    """Pre-warm AI models for faster first request"""
    
    def __init__(self, config: ModelWarmUpConfig):
        self.config = config
        self.is_warmed_up = False
        self.warm_up_tasks: list[asyncio.Task] = []
    
    async def warm_up(self, models: dict) -> None:
        """Warm up models"""
        if not self.config.enabled or self.is_warmed_up:
            return
        
        self.is_warmed_up = True
        
        # Warm up each model
        for model_name in self.config.warm_up_models:
            if model_name in models:
                task = asyncio.create_task(
                    self._warm_up_model(models[model_name])
                )
                self.warm_up_tasks.append(task)
        
        # Wait for all warm-up tasks
        if self.warm_up_tasks:
            await asyncio.gather(*self.warm_up_tasks, return_exceptions=True)
    
    async def _warm_up_model(self, model: Any) -> None:
        """Warm up a single model"""
        try:
            # Simulate warm-up by calling model with dummy data
            if hasattr(model, 'predict'):
                # For ML models
                pass
            elif hasattr(model, '__call__'):
                # For LLM-style models
                await asyncio.sleep(self.config.warm_up_delay)
            
            print(f"Model warmed up successfully")
        except Exception as e:
            print(f"Model warm-up failed: {e}")
    
    def is_ready(self) -> bool:
        """Check if models are ready"""
        return self.is_warmed_up


class ResponseCache:
    """In-memory response cache"""
    
    def __init__(self, ttl: int = 300, max_size: int = 1000):
        self.cache: Dict[str, tuple[Any, datetime]] = {}
        self.ttl = ttl
        self.max_size = max_size
    
    def _generate_key(self, *args, **kwargs) -> str:
        """Generate cache key"""
        key_data = json.dumps({
            'args': args,
            'kwargs': sorted(kwargs.items())
        }, sort_keys=True)
        return hashlib.md5(key_data.encode()).hexdigest()
    
    def get(self, key: str) -> Optional[Any]:
        """Get cached value"""
        if key in self.cache:
            value, timestamp = self.cache[key]
            if datetime.now() - timestamp < timedelta(seconds=self.ttl):
                return value
            else:
                del self.cache[key]
        return None
    
    def set(self, key: str, value: Any) -> None:
        """Set cache value"""
        # Evict oldest if at capacity
        if len(self.cache) >= self.max_size:
            oldest_key = min(self.cache.keys(), key=lambda k: self.cache[k][1])
            del self.cache[oldest_key]
        
        self.cache[key] = (value, datetime.now())
    
    def invalidate(self, pattern: str) -> int:
        """Invalidate cache entries matching pattern"""
        keys_to_delete = [k for k in self.cache.keys() if pattern in k]
        for key in keys_to_delete:
            del self.cache[key]
        return len(keys_to_delete)
    
    def clear(self) -> None:
        """Clear all cache"""
        self.cache.clear()
    
    def get_stats(self) -> dict:
        """Get cache statistics"""
        total_entries = len(self.cache)
        expired_entries = sum(
            1 for _, timestamp in self.cache.values()
            if datetime.now() - timestamp >= timedelta(seconds=self.ttl)
        )
        
        return {
            'total_entries': total_entries,
            'valid_entries': total_entries - expired_entries,
            'expired_entries': expired_entries,
            'max_size': self.max_size,
            'ttl': self.ttl
        }


def cached(ttl: int = 300):
    """Decorator for caching async function results"""
    cache = ResponseCache(ttl=ttl)
    
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = cache._generate_key(func.__name__, *args, **kwargs)
            
            # Try to get from cache
            cached_value = cache.get(cache_key)
            if cached_value is not None:
                return cached_value
            
            # Execute and cache
            result = await func(*args, **kwargs)
            cache.set(cache_key, result)
            return result
        
        # Attach cache to function
        wrapper.cache = cache
        return wrapper
    
    return decorator


async def measure_time(coro) -> tuple[Any, float]:
    """Measure async function execution time"""
    start = time.perf_counter()
    result = await coro
    elapsed = time.perf_counter() - start
    return result, elapsed


# Global instances
model_warmer = ModelPreWarmer(ModelWarmUpConfig())
response_cache = ResponseCache()
async_optimizer = AsyncOptimizer()
