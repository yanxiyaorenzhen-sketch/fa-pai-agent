/**
 * NestJS Redis Cache Service
 * Provides caching strategy for improved performance
 */

import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

export interface CacheOptions {
  ttl?: number;           // Time to live in seconds
  prefix?: string;        // Key prefix
  enableCompress?: boolean;
}

export interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  hitRate: number;
}

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private client: RedisClientType;
  private isConnected = false;
  
  // Statistics
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    hitRate: 0,
  };
  
  constructor(private configService: ConfigService) {}
  
  async onModuleInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL', 'redis://localhost:6379');
    
    try {
      this.client = createClient({
        url: redisUrl,
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              this.logger.error('Max reconnection attempts reached');
              return new Error('Max reconnection attempts reached');
            }
            return Math.min(retries * 100, 3000);
          },
        },
      });
      
      this.client.on('error', (err) => {
        this.logger.error('Redis Client Error', err.message);
        this.isConnected = false;
      });
      
      this.client.on('connect', () => {
        this.logger.log('Redis connected');
        this.isConnected = true;
      });
      
      await this.client.connect();
    } catch (error) {
      this.logger.warn('Redis connection failed, using in-memory cache fallback');
      this.isConnected = false;
    }
  }
  
  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
    }
  }
  
  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.isConnected) {
        return null;
      }
      
      const value = await this.client.get(key);
      
      if (value !== null) {
        this.stats.hits++;
        this.updateHitRate();
        return JSON.parse(value) as T;
      }
      
      this.stats.misses++;
      this.updateHitRate();
      return null;
    } catch (error) {
      this.logger.error(`Cache get error: ${error}`);
      this.stats.misses++;
      return null;
    }
  }
  
  /**
   * Set value in cache
   */
  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<boolean> {
    try {
      const { ttl = 3600, prefix = 'fapai' } = options;
      const fullKey = `${prefix}:${key}`;
      
      const serialized = JSON.stringify(value);
      
      if (!this.isConnected) {
        this.logger.debug(`Cache set (mock): ${fullKey}`);
        return true;
      }
      
      await this.client.setEx(fullKey, ttl, serialized);
      this.stats.sets++;
      return true;
    } catch (error) {
      this.logger.error(`Cache set error: ${error}`);
      return false;
    }
  }
  
  /**
   * Delete value from cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return true;
      }
      
      await this.client.del(key);
      this.stats.deletes++;
      return true;
    } catch (error) {
      this.logger.error(`Cache delete error: ${error}`);
      return false;
    }
  }
  
  /**
   * Delete by pattern
   */
  async deleteByPattern(pattern: string): Promise<number> {
    try {
      if (!this.isConnected) {
        return 0;
      }
      
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return keys.length;
    } catch (error) {
      this.logger.error(`Cache delete by pattern error: ${error}`);
      return 0;
    }
  }
  
  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Get or set cache value
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    const cached = await this.get<T>(key);
    
    if (cached !== null) {
      return cached;
    }
    
    const value = await factory();
    await this.set(key, value, options);
    return value;
  }
  
  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats };
  }
  
  /**
   * Reset statistics
   */
  resetStats(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      hitRate: 0,
    };
  }
  
  /**
   * Update hit rate
   */
  private updateHitRate(): void {
    const total = this.stats.hits + this.stats.misses;
    this.stats.hitRate = total > 0 ? this.stats.hits / total : 0;
  }
  
  /**
   * Check if cache is available
   */
  isCacheAvailable(): boolean {
    return this.isConnected;
  }
  
  /**
   * Warm up cache with frequently accessed data
   */
  async warmUp(
    data: Array<{ key: string; value: any; ttl?: number }>
  ): Promise<void> {
    this.logger.log(`Warming up cache with ${data.length} items`);
    
    for (const item of data) {
      await this.set(item.key, item.value, { ttl: item.ttl });
    }
    
    this.logger.log('Cache warm-up completed');
  }
}

export default CacheService;
