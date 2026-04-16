import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ShoppingCart, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { CartItemCard } from '@/components/cart-item-card'
import type { CartItem, Product, Store } from '@/lib/types'

export const metadata = {
  title: 'Cart - Shopa',
  description: 'Review your shopping cart',
}

type CartItemWithProduct = CartItem & {
  product: Product & { store: Store }
}

export default async function CartPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: cartItems } = await supabase
    .from('cart_items')
    .select('*, product:products(*, store:stores(*))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const items = (cartItems as CartItemWithProduct[]) || []
  
  // Group items by store
  const itemsByStore = items.reduce((acc, item) => {
    const storeId = item.product.store_id
    const storeName = item.product.store?.name || 'Unknown Store'
    if (!acc[storeId]) {
      acc[storeId] = { store: item.product.store, items: [] }
    }
    acc[storeId].items.push(item)
    return acc
  }, {} as Record<string, { store: Store; items: CartItemWithProduct[] }>)

  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  const deliveryFee = items.length > 0 ? 5.00 : 0
  const total = subtotal + deliveryFee

  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Your Cart</h1>

      {items.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">
              Start shopping to add items to your cart
            </p>
            <Button asChild>
              <Link href="/stores">Browse Stores</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(itemsByStore).map(([storeId, { store, items: storeItems }]) => (
              <Card key={storeId}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    <Link 
                      href={`/stores/${storeId}`} 
                      className="hover:text-primary transition-colors"
                    >
                      {store?.name || 'Store'}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {storeItems.map((item) => (
                    <CartItemCard key={item.id} item={item} />
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)
                  </span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="font-medium">${deliveryFee.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-lg text-primary">${total.toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" size="lg" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
