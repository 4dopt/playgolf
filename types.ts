export interface Club {
  id: string;
  business_name: string;
  slug: string;
  passslot_template_id: string;
  passslot_api_key: string;
}

export interface Member {
  id: string;
  club_id: string;
  full_name: string;
  email: string;
  passslot_id: string;
  created_at: string;
  tier: 'Bronze' | 'Silver' | 'Gold';
}

export interface NotificationLog {
  id: string;
  club_id: string;
  message_body: string;
  sent_at: string;
  recipient_count: number;
}

export type View = 'dashboard' | 'members' | 'notifications' | 'schema';
