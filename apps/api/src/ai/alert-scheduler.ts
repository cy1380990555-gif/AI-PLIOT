import { alertEngine } from './alert-engine';
import { prisma } from '../db';

interface SchedulerConfig {
  intervalMinutes: number;
  enabled: boolean;
}

const defaultConfig: SchedulerConfig = {
  intervalMinutes: Number(process.env.ALERT_SCHEDULER_INTERVAL_MINUTES) || 5,
  enabled: process.env.ALERT_SCHEDULER_ENABLED !== 'false',
};

class AlertScheduler {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isRunning = false;
  private config: SchedulerConfig;

  constructor(config: SchedulerConfig = defaultConfig) {
    this.config = config;
  }

  /**
   * 启动调度器
   */
  start(): void {
    if (this.intervalId) {
      console.log('[AlertScheduler] 调度器已在运行');
      return;
    }

    if (!this.config.enabled) {
      console.log('[AlertScheduler] 调度器已禁用');
      return;
    }

    console.log(`[AlertScheduler] 启动预警调度器，间隔 ${this.config.intervalMinutes} 分钟`);

    // 立即执行一次
    this.evaluateAllTenants();

    // 定时执行
    this.intervalId = setInterval(
      () => this.evaluateAllTenants(),
      this.config.intervalMinutes * 60 * 1000,
    );
  }

  /**
   * 停止调度器
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('[AlertScheduler] 调度器已停止');
    }
  }

  /**
   * 对所有租户评估预警规则
   */
  private async evaluateAllTenants(): Promise<void> {
    if (this.isRunning) {
      console.log('[AlertScheduler] 上一轮评估尚未完成，跳过本轮');
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      // 获取所有活跃租户
      const tenants = await prisma.tenant.findMany({
        where: { deletedAt: null },
        select: { id: true, name: true },
      });

      console.log(`[AlertScheduler] 开始评估 ${tenants.length} 个租户的预警规则`);

      let totalAlerts = 0;

      for (const tenant of tenants) {
        try {
          const alerts = await alertEngine.evaluateRules(tenant.id);
          totalAlerts += alerts.length;

          if (alerts.length > 0) {
            console.log(
              `[AlertScheduler] 租户「${tenant.name}」(${tenant.id}) 生成 ${alerts.length} 条预警`,
            );
          }
        } catch (error) {
          console.error(
            `[AlertScheduler] 租户「${tenant.name}」(${tenant.id}) 评估失败:`,
            error,
          );
        }
      }

      const duration = Date.now() - startTime;
      console.log(
        `[AlertScheduler] 评估完成，共生成 ${totalAlerts} 条预警，耗时 ${duration}ms`,
      );
    } catch (error) {
      console.error('[AlertScheduler] 评估过程出错:', error);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * 手动触发指定租户的预警评估
   */
  async evaluateTenant(tenantId: string): Promise<number> {
    const alerts = await alertEngine.evaluateRules(tenantId);
    console.log(
      `[AlertScheduler] 手动触发租户 ${tenantId} 评估，生成 ${alerts.length} 条预警`,
    );
    return alerts.length;
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<SchedulerConfig>): void {
    this.config = { ...this.config, ...config };

    // 如果正在运行且间隔改变，重启
    if (this.intervalId && config.intervalMinutes) {
      this.stop();
      this.start();
    }
  }

  /**
   * 获取调度器状态
   */
  getStatus(): { isRunning: boolean; config: SchedulerConfig } {
    return {
      isRunning: this.isRunning,
      config: this.config,
    };
  }
}

// 单例
export const alertScheduler = new AlertScheduler();
