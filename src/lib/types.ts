export type InquiryStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'archived';

export interface CustomerTelemetry {
  sessionId: string;
  ipMasked: string;
  geo: {
    city?: string;
    region?: string;
    country?: string;
    latitude?: string;
    longitude?: string;
  };
  timezone?: string;
  language?: string;
  userAgent: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
  viewport?: string;
  referrer?: string;
  landingUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  viewedServices: string[];
  timeOnSiteSec: number;
}

export interface EmailDeliveryResult {
  sent: boolean;
  provider: 'resend' | 'smtp' | 'none';
  recipient: string;
  customerAckSent: boolean;
  webhookSent: boolean;
  error?: string;
  timestamp: string;
}

export interface CustomerInquiry {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: InquiryStatus;
  name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
  notes: string;
  telemetry: CustomerTelemetry;
  emailDelivery: EmailDeliveryResult;
}

export interface LiveVisitor {
  sessionId: string;
  firstSeenAt: string;
  lastSeenAt: string;
  currentView: string;
  currentServiceTitle?: string;
  viewedServices: string[];
  ipMasked: string;
  geo: {
    city?: string;
    region?: string;
    country?: string;
  };
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
  viewport?: string;
  timezone?: string;
  referrer?: string;
  utmSource?: string;
  timeOnSiteSec: number;
}
