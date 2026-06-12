import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始种子数据...');

  // 1. 创建 Demo 租户
  const tenant = await prisma.tenant.upsert({
    where: { id: 'demo-tenant-001' },
    update: {},
    create: {
      id: 'demo-tenant-001',
      name: '春风动力旗舰店',
      type: 'BRAND',
      logo: 'https://example.com/logo.png',
      contactPhone: '400-888-8888',
      address: '浙江省杭州市余杭区',
      settings: {
        workingHours: '09:00-18:00',
        followUpInterval: 24,
        aiEnabled: true,
      },
    },
  });

  console.log(`创建租户: ${tenant.name}`);

  // 2. 创建 Demo 用户
  const user = await prisma.user.upsert({
    where: { id: 'demo-user-001' },
    update: {},
    create: {
      id: 'demo-user-001',
      tenantId: tenant.id,
      name: '张经理',
      email: 'zhang@demo.com',
      phone: '13800138000',
      role: 'DEALER_MANAGER',
      status: 'ACTIVE',
    },
  });

  const salesUser = await prisma.user.upsert({
    where: { id: 'demo-user-002' },
    update: {},
    create: {
      id: 'demo-user-002',
      tenantId: tenant.id,
      name: '小李',
      email: 'li@demo.com',
      phone: '13900139000',
      role: 'SALES',
      status: 'ACTIVE',
    },
  });

  const marketingUser = await prisma.user.upsert({
    where: { id: 'demo-user-003' },
    update: {},
    create: {
      id: 'demo-user-003',
      tenantId: tenant.id,
      name: '王市场',
      email: 'wang@demo.com',
      phone: '13700137000',
      role: 'MARKETING',
      status: 'ACTIVE',
    },
  });

  console.log(`创建用户: ${user.name}, ${salesUser.name}, ${marketingUser.name}`);

  // 3. 创建摩托车车型数据
  const motorcycleModels = [
    {
      brandName: '春风',
      modelName: '450SR',
      category: '仿赛',
      displacement: 450,
      price: 33580,
      features: ['270°曲轴引擎', 'Brembo制动系统', 'TFT全彩仪表', '双通道ABS', '滑动离合器'],
      specs: {
        engine: '双缸水冷四冲程',
        maxPower: '37kW/9500rpm',
        maxTorque: '39N·m/7600rpm',
        weight: 179,
        fuelTank: 14,
        seatHeight: 795,
        frontSuspension: '倒置前叉',
        rearSuspension: '中置后减震',
        frontBrake: '双盘Brembo',
        rearBrake: '单盘',
        tireFront: '110/70 ZR17',
        tireRear: '150/60 ZR17',
      },
    },
    {
      brandName: '春风',
      modelName: '250SR',
      category: '仿赛',
      displacement: 250,
      price: 19980,
      features: ['单缸水冷引擎', '滑动离合', 'TFT彩屏', '轻量化车身', 'LED灯组'],
      specs: {
        engine: '单缸水冷四冲程',
        maxPower: '20.5kW/9750rpm',
        maxTorque: '22N·m/7500rpm',
        weight: 157,
        fuelTank: 12,
        seatHeight: 780,
        frontSuspension: '倒置前叉',
        rearSuspension: '中置后减震',
        frontBrake: '单盘',
        rearBrake: '单盘',
        tireFront: '110/70 R17',
        tireRear: '140/60 R17',
      },
    },
    {
      brandName: '贝纳利',
      modelName: '502C',
      category: '巡航',
      displacement: 500,
      price: 34800,
      features: ['双缸水冷引擎', '贝尔塔造型', '17L大油箱', '780mm低座高', '皮带传动'],
      specs: {
        engine: '双缸水冷四冲程',
        maxPower: '35kW/8500rpm',
        maxTorque: '45N·m/5000rpm',
        weight: 206,
        fuelTank: 17,
        seatHeight: 780,
        frontSuspension: '正置前叉',
        rearSuspension: '双筒减震',
        frontBrake: '单盘',
        rearBrake: '单盘',
        tireFront: '120/80 R16',
        tireRear: '160/80 R16',
      },
    },
    {
      brandName: 'QJMOTOR',
      modelName: '赛600',
      category: '仿赛',
      displacement: 600,
      price: 43999,
      features: ['四缸引擎', '钢管编织车架', 'Marzocchi减震', 'Brembo卡钳', '快速换挡'],
      specs: {
        engine: '四缸水冷四冲程',
        maxPower: '65kW/11500rpm',
        maxTorque: '56N·m/9500rpm',
        weight: 206,
        fuelTank: 15,
        seatHeight: 810,
        frontSuspension: 'Marzocchi倒置前叉',
        rearSuspension: 'Marzocchi中置后减震',
        frontBrake: '双盘Brembo',
        rearBrake: '单盘Brembo',
        tireFront: '120/70 ZR17',
        tireRear: '180/55 ZR17',
      },
    },
    {
      brandName: '无极',
      modelName: '300AC',
      category: '街车',
      displacement: 300,
      price: 18980,
      features: ['单缸水冷引擎', '复古造型', '全LED灯组', '轻巧灵活', '低油耗'],
      specs: {
        engine: '单缸水冷四冲程',
        maxPower: '21kW/9000rpm',
        maxTorque: '23N·m/7000rpm',
        weight: 148,
        fuelTank: 13,
        seatHeight: 790,
        frontSuspension: '倒置前叉',
        rearSuspension: '双筒减震',
        frontBrake: '单盘',
        rearBrake: '单盘',
        tireFront: '110/70 R17',
        tireRear: '150/60 R17',
      },
    },
    {
      brandName: '豪爵',
      modelName: 'UHR150',
      category: '踏板',
      displacement: 150,
      price: 15980,
      features: ['水冷两气门引擎', 'CBS联动刹车', '大储物空间', '低油耗', '静音启动'],
      specs: {
        engine: '单缸水冷两气门',
        maxPower: '10.6kW/8500rpm',
        maxTorque: '14N·m/6500rpm',
        weight: 132,
        fuelTank: 8,
        seatHeight: 740,
        frontSuspension: '正置前叉',
        rearSuspension: '双筒减震',
        frontBrake: '单盘CBS',
        rearBrake: '鼓刹CBS',
        tireFront: '90/90 R14',
        tireRear: '100/90 R14',
      },
    },
  ];

  for (const model of motorcycleModels) {
    await prisma.motorcycleModel.upsert({
      where: {
        brandName_modelName: {
          brandName: model.brandName,
          modelName: model.modelName,
        },
      },
      update: {},
      create: model,
    });
  }

  console.log(`创建 ${motorcycleModels.length} 个摩托车车型`);

  // 4. 创建 Demo 客户
  const customers = [
    {
      name: '张伟',
      phone: '13612345678',
      email: 'zhangwei@example.com',
      gender: 'MALE',
      age: 28,
      source: 'DOUYIN',
      tags: ['运动型', '高意向'],
      notes: '关注450SR，有试驾意向',
    },
    {
      name: '李娜',
      phone: '13723456789',
      email: 'lina@example.com',
      gender: 'FEMALE',
      age: 25,
      source: 'XIAOHONGSHU',
      tags: ['颜值控', '通勤需求'],
      notes: '关注踏板车型，通勤用',
    },
    {
      name: '王强',
      phone: '13834567890',
      email: 'wangqiang@example.com',
      gender: 'MALE',
      age: 35,
      source: 'OFFLINE',
      tags: ['资深骑友', '换车需求'],
      notes: '目前骑250cc，想升级',
    },
    {
      name: '陈静',
      phone: '13945678901',
      email: 'chenjing@example.com',
      gender: 'FEMALE',
      age: 30,
      source: 'WECHAT',
      tags: ['新手', '安全优先'],
      notes: '新手入门，关注低座高车型',
    },
  ];

  const createdCustomers = [];
  for (const customer of customers) {
    const created = await prisma.customer.create({
      data: {
        ...customer,
        tenantId: tenant.id,
      },
    });
    createdCustomers.push(created);
  }

  console.log(`创建 ${createdCustomers.length} 个客户`);

  // 5. 创建 Demo 线索
  const leads = [
    {
      customerId: createdCustomers[0].id,
      assigneeId: salesUser.id,
      status: 'QUALIFIED',
      score: 85,
      source: '抖音留资',
      intentionLevel: 4,
      lastContactedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      nextFollowUpAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    },
    {
      customerId: createdCustomers[1].id,
      assigneeId: salesUser.id,
      status: 'NEW',
      score: 62,
      source: '小红书咨询',
      intentionLevel: 3,
    },
    {
      customerId: createdCustomers[2].id,
      assigneeId: salesUser.id,
      status: 'CONTACTED',
      score: 75,
      source: '到店咨询',
      intentionLevel: 4,
      lastContactedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      nextFollowUpAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 已超时
    },
    {
      customerId: createdCustomers[3].id,
      status: 'NEW',
      score: 45,
      source: '微信咨询',
      intentionLevel: 2,
    },
  ];

  for (const lead of leads) {
    await prisma.lead.create({
      data: {
        ...lead,
        tenantId: tenant.id,
      },
    });
  }

  console.log(`创建 ${leads.length} 个线索`);

  // 6. 创建 Demo 内容
  const contents = [
    {
      title: '春风450SR新品上市种草文案',
      type: 'COPYWRITING',
      body: '🛵 姐妹们！终于找到通勤神器了！\n\n这辆仿赛真的绝了，450cc的引擎声浪太上头了\n\n✨ 颜值在线：270°曲轴引擎，声浪绝了\n✨ 安全满分：Brembo制动+双通道ABS\n✨ 科技感：TFT全彩仪表\n\n上班不堵车，周末还能跑山，真的爱了！\n\n#春风450SR #仿赛摩托 #机车女孩',
      style: '运动激情',
      tags: ['春风', '450SR', '仿赛', '新车上市'],
      status: 'PUBLISHED',
      aiGenerated: true,
    },
    {
      title: '618大促抖音短视频脚本',
      type: 'COPYWRITING',
      body: '[0-3秒] 引擎启动特写，低沉声浪\n[3-6秒] 第一人称骑行，穿城而过\n[6-10秒] 弯道压弯 + Brembo制动特写\n[10-15秒] 夕阳下直线加速 + 品牌Slogan\n\nBGM：热血燃向音乐\n文案：450cc的心跳，你听到了吗？',
      style: '运动激情',
      tags: ['618', '短视频', '抖音'],
      status: 'REVIEWING',
      aiGenerated: true,
    },
    {
      title: '豪爵UHR150通勤攻略',
      type: 'ARTICLE',
      body: '豪爵UHR150，城市通勤的黄金选择。\n\n150cc水冷引擎，低油耗高效率；CBS联动刹车，新手也能安心骑行；大储物空间，日常通勤无压力。\n\n生活不需要太多，一台UHR150，刚刚好。',
      style: '生活态度',
      tags: ['豪爵', 'UHR150', '通勤', '踏板'],
      status: 'DRAFT',
      aiGenerated: true,
    },
  ];

  for (const content of contents) {
    await prisma.content.create({
      data: {
        ...content,
        tenantId: tenant.id,
      },
    });
  }

  console.log(`创建 ${contents.length} 个内容`);

  // 7. 创建 Demo AI 事件
  const aiEvents = [
    {
      type: 'ALERT',
      priority: 'URGENT',
      title: '高意向线索超时未跟进',
      body: '客户「王强」已超过24小时未跟进，意向评级4级，来源：到店咨询，意向车型：赛600',
      actionType: 'FOLLOW_UP',
      actionPayload: { leadId: 'lead-003', action: 'call' },
      relatedType: 'Lead',
      status: 'PENDING',
    },
    {
      type: 'SUGGESTION',
      priority: 'MEDIUM',
      title: '内容发布建议',
      body: '今日是夏至节气，建议发布节气相关营销内容，预计互动率提升30%',
      actionType: 'GENERATE_CONTENT',
      actionPayload: { style: '生活态度', channel: 'XIAOHONGSHU' },
      relatedType: 'Content',
      status: 'PENDING',
    },
    {
      type: 'ALERT',
      priority: 'HIGH',
      title: '本周线索转化率下降',
      body: '本周线索转化率为12.3%，较上周下降3.2%，建议关注线索跟进时效',
      actionType: 'VIEW_REPORT',
      relatedType: 'Report',
      status: 'PENDING',
    },
  ];

  for (const event of aiEvents) {
    await prisma.aiEvent.create({
      data: {
        ...event,
        tenantId: tenant.id,
        userId: user.id,
      },
    });
  }

  console.log(`创建 ${aiEvents.length} 个AI事件`);

  console.log('种子数据创建完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
