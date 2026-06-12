import { prisma } from '../db';

/**
 * 发布工作流服务
 * 处理内容排期、发布执行、指标获取和取消发布
 */

export async function schedulePublish(
  contentId: string,
  channels: Array<'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK'>,
  scheduledAt: Date
) {
  // 创建发布任务
  const tasks = await Promise.all(
    channels.map((channel) =>
      prisma.publishTask.create({
        data: {
          contentId,
          channel,
          status: 'PENDING',
          publishedAt: scheduledAt,
        },
      })
    )
  );

  // 更新内容状态为已通过（排期发布的前提）
  await prisma.content.update({
    where: { id: contentId },
    data: { status: 'APPROVED' },
  });

  return tasks;
}

export async function executePublish(publishTaskId: string) {
  const task = await prisma.publishTask.findUnique({
    where: { id: publishTaskId },
  });

  if (!task) {
    throw new Error('发布任务不存在');
  }

  if (task.status === 'PUBLISHED') {
    throw new Error('该任务已发布');
  }

  // 模拟发布过程：更新任务状态
  const updatedTask = await prisma.publishTask.update({
    where: { id: publishTaskId },
    data: {
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metrics: {
        views: Math.floor(Math.random() * 10000) + 500,
        likes: Math.floor(Math.random() * 500) + 10,
        comments: Math.floor(Math.random() * 100) + 5,
        shares: Math.floor(Math.random() * 50) + 2,
      },
    },
  });

  // 检查该内容的全部发布任务是否都已完成
  const allTasks = await prisma.publishTask.findMany({
    where: { contentId: task.contentId },
  });
  const allPublished = allTasks.every((t) => t.status === 'PUBLISHED');

  if (allPublished) {
    await prisma.content.update({
      where: { id: task.contentId },
      data: { status: 'PUBLISHED' },
    });
  }

  return updatedTask;
}

export async function getPublishMetrics(publishTaskId: string) {
  const task = await prisma.publishTask.findUnique({
    where: { id: publishTaskId },
  });

  if (!task) {
    throw new Error('发布任务不存在');
  }

  // 如果已发布，返回真实指标（或模拟指标）
  if (task.status === 'PUBLISHED') {
    return task.metrics as Record<string, number>;
  }

  // 未发布则返回空指标
  return {
    views: 0,
    likes: 0,
    comments: 0,
    shares: 0,
  };
}

export async function cancelPublish(publishTaskId: string) {
  const task = await prisma.publishTask.findUnique({
    where: { id: publishTaskId },
  });

  if (!task) {
    throw new Error('发布任务不存在');
  }

  if (task.status === 'PUBLISHED') {
    throw new Error('已发布的任务无法取消');
  }

  // 删除待发布的任务
  await prisma.publishTask.delete({
    where: { id: publishTaskId },
  });

  // 检查该内容是否还有其他发布任务
  const remainingTasks = await prisma.publishTask.findMany({
    where: { contentId: task.contentId },
  });

  // 如果没有其他任务，将内容状态回退为已通过
  if (remainingTasks.length === 0) {
    await prisma.content.update({
      where: { id: task.contentId },
      data: { status: 'APPROVED' },
    });
  }

  return { success: true };
}
