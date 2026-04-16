import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Star, MapPin, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from '@/components/product-card'
import type { Store, Product } from '@/lib/types'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: store } = await supabase
    .from('stores')
    .select('name, description')
    .eq('id', id)
    .single()

  if (!store) {
    return { title: 'Store Not Found - Shopa' }
  }

  return {
    title: `${store.name} - Shopa`,
    description: store.description,
  }
}

export default async function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('id', id)
    .single()

  if (!store) {
    notFound()
  }

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', id)
    .eq('in_stock', true)
    .order('category', { ascending: true })

  // Group products by category
  const productsByCategory = (products as Product[])?.reduce((acc, product) => {
    const category = product.category || 'Other'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(product)
    return acc
  }, {} as Record<string, Product[]>) || {}

  const typedStore = store as Store

  return (
    <div>
      {/* Store Header */}
      <div className="relative">
        <div className="h-48 md:h-64 relative bg-muted">
          {typedStore.image_url && (
            <Image
              src={typedStore.image_url}
              alt={typedStore.name}
              fill
              className="object-cover"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        </div>
        
        <div className="container px-4">
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 left-4"
            asChild
          >
            <Link href="/stores">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>

          <div className="relative -mt-16 pb-6">
            <div className="bg-card rounded-lg p-6 shadow-lg">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{typedStore.category}</Badge>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      <span className="font-medium">{typedStore.rating}</span>
                    </div>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                    {typedStore.name}
                  </h1>
                  <p className="text-muted-foreground mb-2">{typedStore.description}</p>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{typedStore.address}, {typedStore.city}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="container px-4 py-8">
        {Object.entries(productsByCategory).length > 0 ? (
          Object.entries(productsByCategory).map(([category, categoryProducts]) => (
            <div key={category} className="mb-10">
              <h2 className="text-xl font-semibold text-foreground mb-4">{category}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {categoryProducts.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    storeId={typedStore.id}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No products available</p>
          </div>
        )}
      </div>
    </div>
  )
}
