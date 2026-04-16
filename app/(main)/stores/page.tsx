import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { Star, MapPin, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Store } from '@/lib/types'

export const metadata = {
  title: 'Stores - Shopa',
  description: 'Browse grocery stores and shopping malls near you',
}

export default async function StoresPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('stores')
    .select('*')
    .eq('is_active', true)
    .order('rating', { ascending: false })

  if (params.category) {
    query = query.eq('category', params.category)
  }

  const { data: stores } = await query

  const categories = ['All', 'Grocery', 'Mall', 'Convenience']

  return (
    <div className="container px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Browse Stores</h1>
        <p className="text-muted-foreground">
          Find your favorite stores and start shopping
        </p>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        {categories.map((category) => {
          const isActive = category === 'All' 
            ? !params.category 
            : params.category === category
          
          return (
            <Button
              key={category}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              asChild
            >
              <Link
                href={
                  category === 'All' 
                    ? '/stores' 
                    : `/stores?category=${category}`
                }
              >
                {category}
              </Link>
            </Button>
          )
        })}
      </div>

      {/* Stores Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {(stores as Store[])?.map((store) => (
          <Link key={store.id} href={`/stores/${store.id}`}>
            <Card className="overflow-hidden hover:shadow-lg transition-all group h-full">
              <div className="aspect-video relative bg-muted">
                {store.image_url && (
                  <Image
                    src={store.image_url}
                    alt={store.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <Badge className="absolute top-3 right-3 bg-card/90 text-foreground">
                  {store.category}
                </Badge>
              </div>
              <CardContent className="p-5">
                <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                  {store.name}
                </h2>
                <p className="text-muted-foreground line-clamp-2 mb-4">
                  {store.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-medium text-foreground">{store.rating}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{store.city}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {(!stores || stores.length === 0) && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No stores found</p>
        </div>
      )}
    </div>
  )
}
