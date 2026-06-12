export type IntentType = 'generate_content' | 'follow_up_leads' | 'query_data' | 'search_model' | 'unknown';

export interface IntentResult {
  intent: IntentType;
  parameters: Record<string, string>;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  originalMessage: string;
}

interface IntentPattern {
  intent: IntentType;
  patterns: RegExp[];
  parameterExtractors: Record<string, RegExp>;
  riskLevel: 'low' | 'medium' | 'high';
}

const intentPatterns: IntentPattern[] = [
  {
    intent: 'generate_content',
    patterns: [
      /写文案/,
      /生成内容/,
      /推广/,
      /营销文案/,
      /种草/,
      /写一篇/,
      /帮我写/,
      /文案/,
      /创作/,
      /生成.*文案/,
      /写.*推广/,
      /写.*宣传/,
      /营销内容/,
    ],
    parameterExtractors: {
      modelName: /(?:春风|贝纳利|QJMOTOR|无极|豪爵|本田|雅马哈|川崎|铃木|KTM|宝马|杜卡迪)\s*(\w+)/,
      style: /(运动激情|科技质感|生活态度)/,
      channel: /(公众号|抖音|小红书|企业微信|微信)/,
    },
    riskLevel: 'low',
  },
  {
    intent: 'follow_up_leads',
    patterns: [
      /跟进线索/,
      /跟进客户/,
      /联系潜客/,
      /跟进.*线索/,
      /联系.*客户/,
      /回访/,
      /跟进.*超时/,
      /待跟进/,
    ],
    parameterExtractors: {
      filter: /(超时|高意向|新|全部)/,
    },
    riskLevel: 'medium',
  },
  {
    intent: 'query_data',
    patterns: [
      /查询/,
      /看看/,
      /数据/,
      /报告/,
      /统计/,
      /分析/,
      /多少/,
      /转化率/,
      /销量/,
    ],
    parameterExtractors: {
      dataType: /(线索|客户|销量|转化率|内容|报告)/,
      timeRange: /(今天|本周|本月|上周|上月)/,
    },
    riskLevel: 'low',
  },
  {
    intent: 'search_model',
    patterns: [
      /查车型/,
      /车型信息/,
      /参数/,
      /配置/,
      /什么车/,
      /哪款/,
      /车型/,
    ],
    parameterExtractors: {
      modelName: /(?:春风|贝纳利|QJMOTOR|无极|豪爵|本田|雅马哈|川崎|铃木|KTM|宝马|杜卡迪)\s*(\w+)/,
      displacement: /(\d+)cc/,
      category: /(街车|跑车|巡航|ADV|踏板|仿赛|拉力)/,
    },
    riskLevel: 'low',
  },
];

export function parseIntent(message: string): IntentResult {
  const normalizedMessage = message.trim();

  let bestMatch: IntentResult = {
    intent: 'unknown',
    parameters: {},
    confidence: 0,
    riskLevel: 'low',
    originalMessage: normalizedMessage,
  };

  for (const pattern of intentPatterns) {
    let matchCount = 0;
    for (const regex of pattern.patterns) {
      if (regex.test(normalizedMessage)) {
        matchCount++;
      }
    }

    if (matchCount === 0) continue;

    const confidence = Math.min(0.5 + matchCount * 0.15, 0.95);
    if (confidence > bestMatch.confidence) {
      const parameters: Record<string, string> = {};

      for (const [paramName, extractor] of Object.entries(pattern.parameterExtractors)) {
        const match = normalizedMessage.match(extractor);
        if (match) {
          parameters[paramName] = match[1];
        }
      }

      bestMatch = {
        intent: pattern.intent,
        parameters,
        confidence,
        riskLevel: pattern.riskLevel,
        originalMessage: normalizedMessage,
      };
    }
  }

  return bestMatch;
}

export function getIntentSuggestions(intent: IntentType): string[] {
  switch (intent) {
    case 'generate_content':
      return [
        '选择车型和风格，我来生成营销文案',
        '可以指定：运动激情/科技质感/生活态度',
        '支持公众号、抖音、小红书、企业微信',
      ];
    case 'follow_up_leads':
      return [
        '查看待跟进线索列表',
        '按优先级排序跟进',
        '生成跟进话术建议',
      ];
    case 'query_data':
      return [
        '查看今日数据概览',
        '生成本周报告',
        '分析转化率趋势',
      ];
    case 'search_model':
      return [
        '查看车型详细参数',
        '对比不同车型',
        '查看车型图片和卖点',
      ];
    default:
      return [
        '试试说"帮我写一篇文案"',
        '或"跟进超时线索"',
        '也可以"查询本周数据"',
      ];
  }
}
