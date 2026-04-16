'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Plus, Minus, ShoppingCart, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Product } from '@/lib/types'

interface ProductCardProps {
  product: Product
  storeId: string
}

export function ProductCard({ product, storeId }: ProductCardProps) {
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)

  const handleAddToCart = async () => {
    setLoading(true)
    const supabase = createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      router.push('/auth/login')
      return
    }

    // Use upsert to handle both insert and update
    const { error } = await supabase
      .from('cart_items')
      .upsert(
        {
          user_id: user.id,
          product_id: product.id,
          quantity: quantity,
        },
        {
          onConflict: 'user_id,product_id',
        }
      )

    if (error) {
      console.error('Error adding to cart:', error)
    } else {
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
      router.refresh()
    }
    
    setLoading(false)
    setQuantity(1)
  }

  return (
    <Card className="overflow-hidden group h-full flex flex-col">
      <div className="aspect-square relative bg-muted">
        {product.image_url && (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        {!product.in_stock && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <span className="text-sm font-medium text-muted-foreground">Out of Stock</span>
          </div>
        )}
      </div>
      <CardContent className="p-3 flex flex-col flex-1">
        <h3 className="font-medium text-foreground text-sm line-clamp-2 mb-1">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
            {product.description}
          </p>
        )}
        <div className="mt-auto">
          <p className="text-primary font-semibold mb-2">
            ${product.price.toFixed(2)}
          </p>
          
          {product.in_stock && (
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-r-none"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-l-none"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
              <Button
                size="sm"
                className="flex-1 h-8"
                onClick={handleAddToCart}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : added ? (
                  'Added!'
                ) : (
                  <>
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    Add
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
