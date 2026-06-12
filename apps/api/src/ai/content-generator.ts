import { prisma } from '../db';

export type ContentStyle = '运动激情' | '科技质感' | '生活态度';
export type ContentChannel = 'WECHAT_MP' | 'DOUYIN' | 'XIAOHONGSHU' | 'WECHAT_WORK';

export interface ContentGeneratorInput {
  modelId: string;
  style: ContentStyle;
  channel: ContentChannel;
  keywords: string[];
}

export interface ContentVersion {
  version: 'A' | 'B' | 'C';
  title: string;
  body: string;
  tags: string[];
}

export interface ContentGeneratorOutput {
  modelId: string;
  modelName: string;
  style: ContentStyle;
  channel: ContentChannel;
  versions: ContentVersion[];
  generatedAt: string;
}

const channelNames: Record<ContentChannel, string> = {
  WECHAT_MP: '微信公众号',
  DOUYIN: '抖音',
  XIAOHONGSHU: '小红书',
  WECHAT_WORK: '企业微信',
};

// 运动激情模板
const sportTemplates: Record<ContentChannel, { title: string; bodies: [string, string, string] }> = {
  WECHAT_MP: {
    title: '{modelName} — 听见心跳，感受自由',
    bodies: [
      '当{displacement}cc的引擎在脚下苏醒，每一次拧动油门都是与风的对话。\n\n{modelName}，{feature1}，{feature2}，{feature3}。\n\n这不是一台摩托车，这是一种态度——拒绝平庸，永远向前。\n\n{brandName}，让每一次出发都值得期待。',
      '你听，那是{displacement}cc引擎的低吼。\n\n{modelName}用{feature1}告诉你什么叫真正的驾驶快感。{feature2}让你在弯道中如鱼得水，{feature3}则让每一次加速都心跳加速。\n\n生活不止眼前的苟且，还有{modelName}和远方。',
      '有人说，骑摩托车是为了自由。我说，骑{modelName}是为了证明自由是有速度的。\n\n{displacement}cc的澎湃动力，{feature1}的精准操控，{feature2}的极致安全，{feature3}的视觉冲击——当你跨上它的那一刻，你就懂了。\n\n{brandName}，为热爱而生。',
    ],
  },
  DOUYIN: {
    title: '{modelName} | {displacement}cc的肾上腺素',
    bodies: [
      '[0-3秒] 引擎启动特写，低沉声浪\n[3-6秒] 第一人称骑行，穿城而过\n[6-10秒] 弯道压弯 + {feature1}特写\n[10-15秒] 夕阳下直线加速 + 品牌Slogan\n\nBGM：热血燃向音乐\n文案：{displacement}cc的心跳，你听到了吗？',
      '[0-2秒] 油门拧动，声浪炸裂\n[2-5秒] 骑手视角，风在耳边\n[5-9秒] {feature2}展示 + 速度表特写\n[9-15秒] 多角度骑行混剪\n\nBGM：节奏感电子乐\n文案：骑上{modelName}，整个城市都是你的赛道',
      '[0-3秒] 停车场，{modelName}静态特写\n[3-7秒] 骑手跨上车，启动引擎\n[7-12秒] {feature3}细节 + 骑行画面\n[12-15秒] 品牌Logo + Slogan\n\nBGM：潮流说唱\n文案：{modelName}，{feature1}，不服来战',
    ],
  },
  XIAOHONGSHU: {
    title: '骑上{modelName}，整条街都是我的T台 🔥',
    bodies: [
      '姐妹们！今天必须安利这台{modelName}！\n\n🔥 {displacement}cc的引擎声，比任何BGM都上头\n🔥 {feature1}，骑起来超有安全感\n🔥 {feature2}，颜值在线拍照超出片\n🔥 {feature3}，每个细节都在线\n\n骑上它，你就是路上最飒的崽！\n\n#{brandName} #{modelName} #机车女孩 #骑行日常',
      '谁说骑摩托不优雅？\n\n{modelName}告诉你什么叫又飒又美！\n\n✨ {feature1} — 新手也能轻松驾驭\n✨ {feature2} — 安全感拉满\n✨ {feature3} — 细节控狂喜\n\n{displacement}cc刚刚好，城市通勤+周末跑山都能hold住\n\n#{modelName} #机车推荐 #女生骑行 #踏板摩托',
      '骑{modelName}的第100天，依然心动 💕\n\n从选车到提车到现在的日常骑行，{modelName}从来没让我失望过。\n\n{feature1}让每天通勤变成享受\n{feature2}让我在山路上信心十足\n{feature3}让每次停车都有人围观\n\n{displacement}cc，不多不少，刚刚好。\n\n#{brandName}#{modelName} #机车生活 #骑行日记',
    ],
  },
  WECHAT_WORK: {
    title: '【{brandName}{modelName}】运动基因，天生不凡',
    bodies: [
      '尊敬的客户，\n\n{brandName}{modelName}，{displacement}cc运动基因，为您而来。\n\n核心亮点：\n• {feature1}\n• {feature2}\n• {feature3}\n\n欢迎到店试驾体验，感受{displacement}cc的澎湃动力。',
      '您好！\n\n{modelName}现已到店，{displacement}cc引擎+{feature1}，打造极致运动体验。\n\n产品亮点：\n✓ {feature2}\n✓ {feature3}\n✓ 指导价{price}元起\n\n预约试驾请回复1，了解更多请回复2。',
      '【{brandName}新车推荐】\n\n{modelName} — {displacement}cc运动新标杆\n\n▸ {feature1}\n▸ {feature2}\n▸ {feature3}\n\n限时试驾礼遇，详情咨询您的专属顾问。',
    ],
  },
};

// 科技质感模板
const techTemplates: Record<ContentChannel, { title: string; bodies: [string, string, string] }> = {
  WECHAT_MP: {
    title: '{modelName} — 科技重塑驾驭',
    bodies: [
      '当{displacement}cc遇上智能科技，{modelName}重新定义了人机交互的边界。\n\n{feature1}，让每一次操控都精准无误；{feature2}，用数据守护每一程安全；{feature3}，将未来感融入每一个细节。\n\n{brandName}，用科技让骑行更聪明。',
      '在{modelName}上，你能感受到的不仅是{displacement}cc的动力，更是科技带来的从容。\n\n{feature1}让复杂路况变得简单，{feature2}让安全不再依赖直觉，{feature3}让科技感触手可及。\n\n这不是未来，这是{modelName}。',
      '{displacement}cc引擎只是开始，{modelName}真正的实力在于看不见的地方。\n\n{feature1}，毫秒级响应；{feature2}，全天候守护；{feature3}，每一处都是工程美学的体现。\n\n{brandName}，以科技之名，致敬每一位理性骑士。',
    ],
  },
  DOUYIN: {
    title: '{modelName} | 科技感拉满的{displacement}cc',
    bodies: [
      '[0-3秒] 仪表盘点亮特写，{feature1}界面展示\n[3-7秒] 骑行中智能功能演示\n[7-12秒] {feature2}工作原理动画\n[12-15秒] 全车科技细节混剪 + Slogan\n\nBGM：科技感电子音\n文案：{modelName}，比你更懂你的{displacement}cc',
      '[0-2秒] 手机连接{modelName}，功能激活\n[2-6秒] {feature3}细节展示\n[6-10秒] 骑行中科技辅助画面\n[10-15秒] 品牌Logo + 核心卖点\n\nBGM：未来感配乐\n文案：{displacement}cc的智慧之选',
      '[0-4秒] {modelName}外观360°展示\n[4-8秒] {feature1} + {feature2}功能演示\n[8-12秒] 骑行画面 + 数据可视化\n[12-15秒] Slogan\n\nBGM：科技节奏\n文案：{brandName}{modelName}，科技驭风行',
    ],
  },
  XIAOHONGSHU: {
    title: '{modelName}的科技感，我真的会谢 😎',
    bodies: [
      '被{modelName}的科技配置圈粉了！\n\n💡 {feature1} — 堪比汽车级的智能体验\n💡 {feature2} — 安全感直接拉满\n💡 {feature3} — 朋友看了都说高级\n\n{displacement}cc + 满配科技，这个价位真的绝了\n\n#{brandName} #{modelName} #科技摩托 #智能骑行',
      '从汽车转骑摩托，{modelName}让我无缝衔接！\n\n{feature1}跟汽车一样智能\n{feature2}比我想象的还安全\n{feature3}科技感不输新势力\n\n{displacement}cc动力够用，科技配置超用，通勤+跑山都OK\n\n#{modelName} #科技控 #摩托车推荐',
      '骑了三个月{modelName}，说说科技配置的真实体验\n\n{feature1} 👍 日常使用频率很高\n{feature2} 👍 关键时刻真的靠谱\n{feature3} 👍 仪式感满满\n\n{displacement}cc排量，科技满配，性价比之王实锤\n\n#{brandName}#{modelName} #真实测评 #机车科技',
    ],
  },
  WECHAT_WORK: {
    title: '【{brandName}{modelName}】科技配置，智领未来',
    bodies: [
      '尊敬的客户，\n\n{brandName}{modelName}，{displacement}cc+智能科技，为您打造全新骑行体验。\n\n科技亮点：\n• {feature1}\n• {feature2}\n• {feature3}\n\n欢迎到店体验智能骑行新方式。',
      '您好！\n\n{modelName}搭载前沿科技配置，{displacement}cc引擎配合{feature1}，让骑行更智能、更安全。\n\n核心科技：\n✓ {feature2}\n✓ {feature3}\n✓ 指导价{price}元起\n\n预约试驾请回复1。',
      '【{brandName}科技旗舰】\n\n{modelName} — {displacement}cc智慧之选\n\n▸ {feature1}\n▸ {feature2}\n▸ {feature3}\n\n科技赋能，驾驭未来。详询专属顾问。',
    ],
  },
};

// 生活态度模板
const lifestyleTemplates: Record<ContentChannel, { title: string; bodies: [string, string, string] }> = {
  WECHAT_MP: {
    title: '{modelName} — 生活，本该如此自在',
    bodies: [
      '清晨，骑上{modelName}穿过城市的薄雾。{displacement}cc的引擎声不吵不闹，刚刚好。\n\n{feature1}让通勤变成一种享受，{feature2}让周末的短途旅行轻装上阵，{feature3}让每一次停车都有人回头。\n\n生活不需要太多，一台{modelName}，刚刚好。',
      '下班后，最期待的不是到家，而是骑{modelName}回家的那段路。\n\n{displacement}cc的动力随叫随到，{feature1}让每一次骑行都舒适从容，{feature2}让安全感如影随形，{feature3}让平凡的日子有了仪式感。\n\n{brandName}，陪伴你的每一段日常。',
      '有人说，摩托车是奢侈品。我说，{modelName}是生活必需品。\n\n{displacement}cc，不多不少，城市刚刚好。{feature1}，让每天多一份从容；{feature2}，让每次出行多一份安心；{feature3}，让平凡生活多一份期待。\n\n{brandName}{modelName}，懂生活的你的选择。',
    ],
  },
  DOUYIN: {
    title: '{modelName} | {displacement}cc的日常小确幸',
    bodies: [
      '[0-3秒] 清晨阳光，骑{modelName}出门\n[3-7秒] 通勤路上，城市街景\n[7-11秒] 周末郊游，{feature1}特写\n[11-15秒] 夕阳归家 + 品牌Slogan\n\nBGM：轻快民谣\n文案：{modelName}，让每一天都值得出发',
      '[0-2秒] 咖啡店门口，{modelName}停车\n[2-6秒] 骑行日常Vlog风格\n[6-10秒] {feature2} + {feature3}展示\n[10-15秒] 生活感收尾 + Slogan\n\nBGM：治愈系配乐\n文案：有{modelName}的日子，都是好日子',
      '[0-4秒] 准备出发，装备展示\n[4-8秒] {displacement}cc骑行，风景如画\n[8-12秒] {feature1}体验分享\n[12-15秒] 到达目的地 + 品牌Logo\n\nBGM：清新吉他\n文案：{brandName}{modelName}，生活就是一场旅行',
    ],
  },
  XIAOHONGSHU: {
    title: '有了{modelName}，通勤都变成享受了 ☀️',
    bodies: [
      '自从换了{modelName}，每天上班都不赖床了！\n\n🛵 {displacement}cc，城市通勤黄金排量\n🛵 {feature1}，堵车也不累\n🛵 {feature2}，安全感满满\n🛵 {feature3}，颜值在线\n\n工作日通勤+周末兜风，一台车全搞定！\n\n#{brandName} #{modelName} #通勤摩托 #生活日常',
      '周末骑行日记 | {modelName}带我去看日落 🌅\n\n{feature1}让长途也不累\n{feature2}让我安心享受风景\n{feature3}让每张照片都好看\n\n{displacement}cc，说走就走的底气\n\n生活不止工作，还有{modelName}和远方\n\n#{modelName} #周末骑行 #机车生活',
      '骑{modelName}的第365天，写点真心话\n\n一年前选择{modelName}，是因为{displacement}cc够日常\n现在离不开它，是因为{feature1}、{feature2}、{feature3}\n\n它不只是交通工具，更是生活的一部分\n\n#{brandName}#{modelName} #骑行一年 #真实感受',
    ],
  },
  WECHAT_WORK: {
    title: '【{brandName}{modelName}】品质生活，从骑行开始',
    bodies: [
      '尊敬的客户，\n\n{brandName}{modelName}，{displacement}cc品质之选，让日常出行更从容。\n\n生活亮点：\n• {feature1}\n• {feature2}\n• {feature3}\n\n欢迎到店体验，开启品质骑行生活。',
      '您好！\n\n{modelName}，{displacement}cc城市生活好伙伴。{feature1}，让通勤更轻松。\n\n产品特色：\n✓ {feature2}\n✓ {feature3}\n✓ 指导价{price}元起\n\n预约试驾请回复1，了解更多请回复2。',
      '【{brandName}生活之选】\n\n{modelName} — {displacement}cc品质日常\n\n▸ {feature1}\n▸ {feature2}\n▸ {feature3}\n\n懂生活，选{modelName}。详询专属顾问。',
    ],
  },
};

const styleTemplates: Record<ContentStyle, Record<ContentChannel, { title: string; bodies: [string, string, string] }>> = {
  '运动激情': sportTemplates,
  '科技质感': techTemplates,
  '生活态度': lifestyleTemplates,
};

function fillTemplate(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}

function generateTags(
  modelName: string,
  brandName: string,
  style: ContentStyle,
  channel: ContentChannel,
  keywords: string[],
  features: string[],
): string[] {
  const baseTags = [brandName, modelName];
  const styleTags: Record<ContentStyle, string[]> = {
    '运动激情': ['运动摩托', '速度与激情'],
    '科技质感': ['智能摩托', '科技配置'],
    '生活态度': ['骑行生活', '日常通勤'],
  };
  const channelTags: Record<ContentChannel, string[]> = {
    WECHAT_MP: ['摩托车推荐'],
    DOUYIN: ['机车', '摩托'],
    XIAOHONGSHU: ['机车女孩', '摩托车种草'],
    WECHAT_WORK: [],
  };

  const featureTag = features.length > 0 ? [features[0]] : [];
  return [...new Set([...baseTags, ...styleTags[style], ...channelTags[channel], ...featureTag, ...keywords])].slice(0, 8);
}

export async function generateContent(input: ContentGeneratorInput): Promise<ContentGeneratorOutput> {
  const motorcycle = await prisma.motorcycleModel.findUnique({
    where: { id: input.modelId },
  });

  if (!motorcycle) {
    throw new Error(`Motorcycle model not found: ${input.modelId}`);
  }

  const templates = styleTemplates[input.style]?.[input.channel];
  if (!templates) {
    throw new Error(`No templates found for style=${input.style}, channel=${input.channel}`);
  }

  const features = motorcycle.features.length > 0
    ? motorcycle.features
    : ['品质可靠', '动力充沛', '操控灵活'];

  const price = motorcycle.price
    ? `${(Number(motorcycle.price) / 10000).toFixed(2)}万`
    : '详询';

  const vars: Record<string, string> = {
    modelName: motorcycle.modelName,
    brandName: motorcycle.brandName,
    displacement: String(motorcycle.displacement),
    price,
    feature1: features[0] || '卓越性能',
    feature2: features[1] || '品质可靠',
    feature3: features[2] || '操控灵活',
  };

  const versions: ContentVersion[] = [
    {
      version: 'A',
      title: fillTemplate(templates.title, vars),
      body: fillTemplate(templates.bodies[0], vars),
      tags: generateTags(motorcycle.modelName, motorcycle.brandName, input.style, input.channel, input.keywords, features),
    },
    {
      version: 'B',
      title: fillTemplate(templates.title, vars),
      body: fillTemplate(templates.bodies[1], vars),
      tags: generateTags(motorcycle.modelName, motorcycle.brandName, input.style, input.channel, input.keywords, features),
    },
    {
      version: 'C',
      title: fillTemplate(templates.title, vars),
      body: fillTemplate(templates.bodies[2], vars),
      tags: generateTags(motorcycle.modelName, motorcycle.brandName, input.style, input.channel, input.keywords, features),
    },
  ];

  return {
    modelId: input.modelId,
    modelName: `${motorcycle.brandName} ${motorcycle.modelName}`,
    style: input.style,
    channel: input.channel,
    versions,
    generatedAt: new Date().toISOString(),
  };
}
