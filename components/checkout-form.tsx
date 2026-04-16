'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MapPin, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/client'
import type { CartItem, Product, Store, Profile } from '@/lib/types'

type CartItemWithProduct = CartItem & {
  product: Product & { store: Store }
}

interface CheckoutFormProps {
  profile: Profile | null
  itemsByStore: Record<string, { store: Store; items: CartItemWithProduct[] }>
  subtotal: number
  deliveryFee: number
  total: number
  userId: string
}

export function CheckoutForm({
  profile,
  itemsByStore,
  subtotal,
  deliveryFee,
  total,
  userId,
}: CheckoutFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState(profile?.address || '')
  const [city, setCity] = useState(profile?.city || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!address || !city || !phone) {
      setError('Please fill in all required fields')
      setLoading(false)
      return
    }

    const supabase = createClient()

    try {
      // Create orders for each store
      for (const [storeId, { items }] of Object.entries(itemsByStore)) {
        const storeSubtotal = items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        )
        const storeTotal = storeSubtotal + deliveryFee

        // Create order
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            customer_id: userId,
            store_id: storeId,
            delivery_address: `${address}, ${city}`,
            delivery_notes: notes || null,
            subtotal: storeSubtotal,
            delivery_fee: deliveryFee,
            total: storeTotal,
            status: 'pending',
          })
          .select()
          .single()

        if (orderError) throw orderError

        // Create order items
        const orderItems = items.map((item) => ({
          order_id: order.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.product.price,
        }))

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems)

        if (itemsError) throw itemsError

        // Remove items from cart
        const cartItemIds = items.map((item) => item.id)
        await supabase.from('cart_items').delete().in('id', cartItemIds)
      }

      // Update user profile with address if not set
      if (!profile?.address || !profile?.phone) {
        await supabase
          .from('profiles')
          .update({
            address,
            city,
            phone,
          })
          .eq('id', userId)
      }

      router.push('/dashboard?order=success')
      router.refresh()
    } catch (err) {
      console.error('Checkout error:', err)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Delivery Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    type="text"
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Street Address *</Label>
                <Input
                  id="address"
                  type="text"
                  placeholder="123 Main Street, Apt 4B"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Delivery Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special instructions for delivery..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(itemsByStore).map(([storeId, { store, items }]) => (
                <div key={storeId}>
                  <h3 className="font-medium text-foreground mb-3">
                    <Link
                      href={`/stores/${storeId}`}
                      className="hover:text-primary transition-colors"
                    >
                      {store?.name || 'Store'}
                    </Link>
                  </h3>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          {item.product.image_url && (
                            <Image
                              src={item.product.image_url}
                              alt={item.product.name}
                              width={48}
                              height={48}
                              className="object-cover h-full w-full"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground line-clamp-1">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity} x ${item.product.price.toFixed(2)}
                          </p>
                        </div>
                        <span className="text-sm font-medium">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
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
              <p className="text-xs text-muted-foreground">
                A shopper will be assigned to your order. You can track your order in your dashboard.
              </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  `Place Order - $${total.toFixed(2)}`
                )}
              </Button>
              <Button type="button" variant="outline" className="w-full" asChild>
                <Link href="/cart">Back to Cart</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </form>
  )
}
