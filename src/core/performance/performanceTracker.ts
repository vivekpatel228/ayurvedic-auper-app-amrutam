/**
 * Lightweight Performance Monitoring Abstraction
 * Tracks screen render durations, API latency, and sync queue durations.
 */

import { logger } from '../logging/logger';
import { getConfig } from '../config/env';

export interface PerformanceMetric {
  name: string;
  durationMs: number;
  category: 'screen' | 'api' | 'sync' | 'render';
  timestamp: number;
  metadata?: Record<string, unknown>;
}

class PerformanceTracker {
  private metrics: PerformanceMetric[] = [];
  private activeTraces: Map<string, number> = new Map();
  private maxStoredMetrics = 100;

  public startTrace(traceKey: string): void {
    if (!getConfig().enablePerformanceMonitoring) return;
    this.activeTraces.set(traceKey, Date.now());
  }

  public stopTrace(
    traceKey: string,
    category: PerformanceMetric['category'] = 'render',
    metadata?: Record<string, unknown>
  ): number | null {
    if (!getConfig().enablePerformanceMonitoring) return null;
    const startTime = this.activeTraces.get(traceKey);
    if (!startTime) return null;

    this.activeTraces.delete(traceKey);
    const durationMs = Date.now() - startTime;

    const metric: PerformanceMetric = {
      name: traceKey,
      durationMs,
      category,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.unshift(metric);
    if (this.metrics.length > this.maxStoredMetrics) {
      this.metrics.pop();
    }

    if (durationMs > 1000) {
      logger.warn(`Performance warning: "${traceKey}" took ${durationMs}ms`, { category, ...metadata });
    } else {
      logger.debug(`Performance trace: "${traceKey}" took ${durationMs}ms`, { category });
    }

    return durationMs;
  }

  public getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  public getAverageDuration(category?: PerformanceMetric['category']): number {
    const relevant = category ? this.metrics.filter((m) => m.category === category) : this.metrics;
    if (relevant.length === 0) return 0;
    const sum = relevant.reduce((acc, curr) => acc + curr.durationMs, 0);
    return Math.round(sum / relevant.length);
  }

  public clearMetrics(): void {
    this.metrics = [];
    this.activeTraces.clear();
  }
}

export const performanceTracker = new PerformanceTracker();
