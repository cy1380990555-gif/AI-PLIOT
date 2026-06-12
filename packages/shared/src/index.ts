// ============================================================
// AI-PLIOT 共享类型定义
// 摩托车行业 AI 原生营销服务工作站
// ============================================================

// ---- 通用 ----
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---- 用户与认证 ----
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'admin' | 'editor' | 'viewer';

// ---- 摩托车品牌与车型 ----
export interface MotorcycleBrand {
  id: string;
  name: string;
  logoUrl?: string;
  country: string;
  description?: string;
}

export interface MotorcycleModel {
  id: string;
  brandId: string;
  name: string;
  category: MotorcycleCategory;
  year: number;
  engineCc: number;
  price?: number;
  imageUrl?: string;
  specs?: Record<string, string>;
}

export type MotorcycleCategory =
  | 'sport'
  | 'cruiser'
  | 'adventure'
  | 'naked'
  | 'touring'
  | 'scooter'
  | 'off-road'
  | 'electric';

// ---- 营销内容 ----
export interface MarketingCampaign {
  id: string;
  title: string;
  description?: string;
  status: CampaignStatus;
  type: CampaignType;
  targetAudience?: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';
export type CampaignType = 'social' | 'email' | 'content' | 'ad' | 'event' | 'influencer';

export interface ContentAsset {
  id: string;
  campaignId: string;
  type: ContentAssetType;
  title: string;
  body?: string;
  imageUrl?: string;
  aiGenerated: boolean;
  createdAt: string;
}

export type ContentAssetType = 'copy' | 'image' | 'video' | 'carousel' | 'story';

// ---- AI 相关 ----
export interface AiGenerationRequest {
  prompt: string;
  type: ContentAssetType;
  brandId?: string;
  modelId?: string;
  tone?: 'professional' | 'casual' | 'enthusiastic' | 'luxury';
  language?: string;
}

export interface AiGenerationResult {
  id: string;
  content: string;
  type: ContentAssetType;
  model: string;
  tokensUsed: number;
  createdAt: string;
}

// ---- 健康检查 ----
export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'error';
  timestamp: string;
  service: string;
  version: string;
}
