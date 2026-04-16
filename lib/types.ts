export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  avatar_url: string | null
  role: 'customer' | 'shopper' | 'admin'
  address: string | null
  city: string | null
  created_at: string
}

export interface Store {
  id: string
  name: string
  description: string | null
  image_url: string | null
  category: string | null
  address: string | null
  city: string | null
  rating: number
  is_active: boolean
  created_at: string
}

export interface Product {
  id: string
  store_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  category: string | null
  in_stock: boolean
  created_at: string
  store?: Store
}

export interface Shopper {
  id: string
  bio: string | null
  rating: number
  total_orders: number
  is_available: boolean
  hourly_rate: number | null
  verified: boolean
  created_at: string
  profile?: Profile
}

export interface Order {
  id: string
  customer_id: string
  shopper_id: string | null
  store_id: string
  status: 'pending' | 'accepted' | 'shopping' | 'delivering' | 'completed' | 'cancelled'
  delivery_address: string
  delivery_notes: string | null
  subtotal: number
  delivery_fee: number
  total: number
  created_at: string
  updated_at: string
  store?: Store
  shopper?: Shopper & { profile?: Profile }
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price: number
  created_at: string
  product?: Product
}

export interface Review {
  id: string
  order_id: string
  customer_id: string
  shopper_id: string
  rating: number
  comment: string | null
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  created_at: string
  product?: Product
}
