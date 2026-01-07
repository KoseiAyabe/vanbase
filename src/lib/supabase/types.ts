export type Post = {
  id: string;
  category: string;
  slug: string;
  title: string;
  status: string;
  area: string;
  money: number;
  hour: number | null;
  description: string;
  expires_at: string;
  is_hidden: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type PostImage = {
  id: string;
  post_id: string;
  sort_order: number | null;
  path: string;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
  created_at: string;
};

export type RentDetails = {
  post_id: string;
  room_type: string;
  address_rough: string;
  access: string | null;
  deposit: number | null;
  available_from: string | null;
  move_in_conditions: string[] | null;
  amenities: string[] | null;
  extra_note: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_line_id: string | null;
};

export type RentPostRecord = Post & {
  post_images?: PostImage[] | null;
  rent_details?: RentDetails | null;
};