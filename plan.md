## app description
the idea of the app is to manage telegram group chats. 
The main app ui will be buid from 
	- side pannel with group chat participants
	- main window with the chat history
	- bottom text input with "send" option

by clicking on each participant the app will change the context to the user
it will allow to send message from their account by sending fetch request to the server
with the account id. in the backend we are using const tdl = require('tdl') to manage 
the telegram api.

i dont want to use redux at the moment so only use the tools we already have in the project. 

make a file for handle all api requests at the moment we have this as sample: 
fetch('http://localhost:9696/telegram/api/get-all-group-members')
[
    {
      _: 'user',
      id: 8586487222,
      first_name: 'Anontmous',
      last_name: '',
      usernames: [Object],
      phone_number: '972527385333',
      status: [Object],
      accent_color_id: 1,
      background_custom_emoji_id: '0',
      profile_accent_color_id: -1,
      profile_background_custom_emoji_id: '0',
      is_contact: false,
      is_mutual_contact: false,
      is_close_friend: false,
      is_premium: false,
      is_support: false,
      has_active_stories: false,
      has_unread_active_stories: false,
      restricts_new_chats: false,
      paid_message_star_count: 0,
      have_access: true,
      type: [Object],
      language_code: '',
      added_to_attachment_menu: false
    },
    {
      _: 'user',
      id: 417065111,
      first_name: 'or',
      last_name: 'or',
      usernames: [Object],
      phone_number: '',
      status: [Object],
      accent_color_id: 2,
      background_custom_emoji_id: '0',
      profile_accent_color_id: -1,
      profile_background_custom_emoji_id: '0',
      is_contact: false,
      is_mutual_contact: false,
      is_close_friend: false,
      is_premium: false,
      is_support: false,
      has_active_stories: false,
      has_unread_active_stories: false,
      restricts_new_chats: false,
      paid_message_star_count: 0,
      have_access: true,
      type: [Object],
      language_code: '',
      added_to_attachment_menu: false
    }
  ]
}
]



fetch('http://localhost:9696/telegram/api/get-all-group-members')
[
    {
      _: 'message',
      id: 264241152,
      sender_id: [Object],
      chat_id: -5075813946,
      is_outgoing: false,
      is_pinned: false,
      is_from_offline: false,
      can_be_saved: true,
      has_timestamped_media: true,
      is_channel_post: false,
      is_paid_star_suggested_post: false,
      is_paid_ton_suggested_post: false,
      contains_unread_mention: false,
      date: 1763897803,
      edit_date: 0,
      unread_reactions: [],
      self_destruct_in: 0,
      auto_delete_in: 0,
      via_bot_user_id: 0,
      sender_business_bot_user_id: 0,
      sender_boost_count: 0,
      paid_message_star_count: 0,
      author_signature: '',
      media_album_id: '0',
      effect_id: '0',
      content: {
      	text: "text"
    },
    {
      _: 'message',
      id: 263192576,
      sender_id: [Object],
      chat_id: -5075813946,
      is_outgoing: true,
      is_pinned: false,
      is_from_offline: false,
      can_be_saved: true,
      has_timestamped_media: true,
      is_channel_post: false,
      is_paid_star_suggested_post: false,
      is_paid_ton_suggested_post: false,
      contains_unread_mention: false,
      date: 1763897796,
      edit_date: 0,
      unread_reactions: [],
      self_destruct_in: 0,
      auto_delete_in: 0,
      via_bot_user_id: 0,
      sender_business_bot_user_id: 0,
      sender_boost_count: 0,
      paid_message_star_count: 0,
      author_signature: '',
      media_album_id: '0',
      effect_id: '0',
      content: [Object]
    }
]
