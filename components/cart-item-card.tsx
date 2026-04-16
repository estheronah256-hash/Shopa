'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Plus, Minus, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { CartItem, Product, Store } from '@/lib/types'

type CartItemWithProduct = CartItem & {
  product: Product & { store: Store }
}

interface CartItemCardProps {
  item: CartItemWithProduct
}

export function CartItemCard({ item }: CartItemCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [quantity, setQuantity] = useState(item.quantity)

  const updateQuantity = async (newQuantity: number) => {
    if (newQuantity < 1) return
    
    setLoading(true)
    setQuantity(newQuantity)
    
    const supabase = createClient()
    
    await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', item.id)
    
    router.refresh()
    setLoading(false)
  }

  const removeItem = async () => {
    setLoading(true)
    
    const supabase = createClient()
    
    await supabase
      .from('cart_items')
      .delete()
      .eq('id', item.id)
    
    router.refresh()
  }

  const itemTotal = item.product.price * quantity

  return (
    <div className="flex gap-4">
      <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
        {item.product.image_url && (
          <Image
            src={item.product.image_url}
            alt={item.product.name}
            width={80}
            height={80}
            className="object-cover h-full w-full"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-foreground line-clamp-1">{item.product.name}</h3>
        <p className="text-sm text-muted-foreground">${item.product.price.toFixed(2)} each</p>
        
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center border border-border rounded-lg">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-r-none"
                onClick={() => updateQuantity(quantity - 1)}
                disabled={loading || quantity <= 1}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm font-medium">
                {loading ? <Loader2 className="h-3 w-3 animate-spin mx-auto" /> : quantity}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-l-none"
                onClick={() => updateQuantity(quantity + 1)}
                disabled={loading}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={removeItem}
              disabled={loading}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <span className="font-semibold text-foreground">${itemTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
