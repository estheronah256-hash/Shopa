import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckoutForm } from '@/components/checkout-form'
import type { CartItem, Product, Store, Profile } from '@/lib/types'

export const metadata = {
  title: 'Checkout - Shopa',
  description: 'Complete your order',
}

type CartItemWithProduct = CartItem & {
  product: Product & { store: Store }
}

export default async function CheckoutPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: cartItems } = await supabase
    .from('cart_items')
    .select('*, product:products(*, store:stores(*))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const items = (cartItems as CartItemWithProduct[]) || []

  if (items.length === 0) {
    redirect('/cart')
  }

  // Group items by store
  const itemsByStore = items.reduce((acc, item) => {
    const storeId = item.product.store_id
    if (!acc[storeId]) {
      acc[storeId] = { store: item.product.store, items: [] }
    }
    acc[storeId].items.push(item)
    return acc
  }, {} as Record<string, { store: Store; items: CartItemWithProduct[] }>)

  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  const deliveryFee = 5.00
  const total = subtotal + deliveryFee

  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Checkout</h1>

      <CheckoutForm 
        profile={profile as Profile}
        itemsByStore={itemsByStore}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        total={total}
        userId={user.id}
      />
    </div>
  )
}
