const API_BASE_URL = 'http://localhost:9696/telegram/api';

export interface TelegramUser {
  _: 'user';
  id: number;
  first_name: string;
  last_name: string;
  usernames?: {
    active_usernames?: string[];
  };
  phone_number: string;
  status?: any;
  accent_color_id?: number;
  background_custom_emoji_id?: string;
  profile_accent_color_id?: number;
  profile_background_custom_emoji_id?: string;
  is_contact?: boolean;
  is_mutual_contact?: boolean;
  is_close_friend?: boolean;
  is_premium?: boolean;
  is_support?: boolean;
  has_active_stories?: boolean;
  has_unread_active_stories?: boolean;
  restricts_new_chats?: boolean;
  paid_message_star_count?: number;
  have_access?: boolean;
  type?: any;
  language_code?: string;
  added_to_attachment_menu?: boolean;
}

export interface TelegramMessage {
  _: 'message';
  id: number;
  sender_id: any;
  chat_id: number;
  is_outgoing: boolean;
  is_pinned: boolean;
  is_from_offline: boolean;
  can_be_saved: boolean;
  has_timestamped_media: boolean;
  is_channel_post: boolean;
  is_paid_star_suggested_post: boolean;
  is_paid_ton_suggested_post: boolean;
  contains_unread_mention: boolean;
  date: number;
  edit_date: number;
  unread_reactions: any[];
  self_destruct_in: number;
  auto_delete_in: number;
  via_bot_user_id: number;
  sender_business_bot_user_id: number;
  sender_boost_count: number;
  paid_message_star_count: number;
  author_signature: string;
  media_album_id: string;
  effect_id: string;
  content: any;
}

export const telegramApi = {
  async getAllGroupMembers(): Promise<TelegramUser[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/get-all-group-members`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log({"get-all-group-members": data});
      return data;
    } catch (error) {
      console.error('Error fetching group members:', error);
      throw error;
    }
  },

  async getGroupMessages(): Promise<TelegramMessage[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/get-chat-history`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log({"get-chat-history": data});
      return data;
    } catch (error) {
      console.error('Error fetching chat history:', error);
      throw error;
    }
  },

  async sendMessage(accountId: number, chatId: number, text: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId,
          chatId,
          text,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },
};
