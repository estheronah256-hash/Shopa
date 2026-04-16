import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { Search, Star, MapPin } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Store, Product } from '@/lib/types'

export const metadata = {
  title: 'Search - Shopa',
  description: 'Search for stores and products on Shopa',
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params = await searchParams
  const query = params.q || ''
  const supabase = await createClient()

  let stores: Store[] = []
  let products: (Product & { store: Store })[] = []

  if (query) {
    const { data: storeResults } = await supabase
      .from('stores')
      .select('*')
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .limit(10)

    const { data: productResults } = await supabase
      .from('products')
      .select('*, store:stores(*)')
      .eq('in_stock', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`)
      .limit(20)

    stores = (storeResults as Store[]) || []
    products = (productResults as (Product & { store: Store })[]) || []
  }

  const totalResults = stores.length + products.length

  return (
    <div className="container px-4 py-8">
      <div className="max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-4 text-center">Search</h1>
        <form className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            placeholder="Search stores, products, categories..."
            defaultValue={query}
            className="pl-12 h-12 text-lg"
            autoFocus
          />
        </form>
      </div>

      {query && (
        <div className="mb-6">
          <p className="text-muted-foreground">
            {totalResults} result{totalResults !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
          </p>
        </div>
      )}

      {query && totalResults > 0 && (
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="all">All ({totalResults})</TabsTrigger>
            <TabsTrigger value="stores">Stores ({stores.length})</TabsTrigger>
            <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-8">
            {stores.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-4">Stores</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stores.slice(0, 3).map((store) => (
                    <StoreCard key={store.id} store={store} />
                  ))}
                </div>
              </div>
            )}

            {products.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-4">Products</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products.slice(0, 8).map((product) => (
                    <ProductSearchCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="stores">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="products">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductSearchCard key={product.id} product={product} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}

      {query && totalResults === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            No results found for &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-muted-foreground">
            Try searching for something else or browse our stores
          </p>
        </div>
      )}

      {!query && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Start typing to search for stores and products
          </p>
        </div>
      )}
    </div>
  )
}

function StoreCard({ store }: { store: Store }) {
  return (
    <Link href={`/stores/${store.id}`}>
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
          <Badge className="absolute top-2 right-2 bg-card/90 text-foreground">
            {store.category}
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
            {store.name}
          </h3>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="font-medium">{store.rating}</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{store.city}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function ProductSearchCard({ product }: { product: Product & { store: Store } }) {
  return (
    <Link href={`/stores/${product.store_id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all group h-full">
        <div className="aspect-square relative bg-muted">
          {product.image_url && (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
        </div>
        <CardContent className="p-3">
          <p className="text-xs text-muted-foreground mb-1">
            {product.store?.name}
          </p>
          <h3 className="font-medium text-foreground text-sm line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-primary font-semibold mt-1">
            ${product.price.toFixed(2)}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
