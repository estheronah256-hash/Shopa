import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, Star, ShoppingBag, Truck, Users, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Store, Product } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: stores } = await supabase
    .from('stores')
    .select('*')
    .eq('is_active', true)
    .order('rating', { ascending: false })
    .limit(4)

  const { data: featuredProducts } = await supabase
    .from('products')
    .select('*, store:stores(*)')
    .eq('in_stock', true)
    .order('created_at', { ascending: false })
    .limit(8)

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/20 py-12 md:py-20">
        <div className="container px-4">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-4">
              Personal Shopping Made Easy
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-4 text-balance">
              Your personal shopper, just a tap away
            </h1>
            <p className="text-lg text-muted-foreground mb-8 text-pretty">
              Book trusted shoppers to pick up groceries, mall items, and more. 
              Delivered fresh to your doorstep.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/stores">
                  Start Shopping
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/shoppers">Find a Shopper</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 border-b border-border">
        <div className="container px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: ShoppingBag, title: 'Wide Selection', desc: 'Groceries & mall items' },
              { icon: Users, title: 'Verified Shoppers', desc: 'Trusted & rated' },
              { icon: Truck, title: 'Fast Delivery', desc: 'Same-day available' },
              { icon: Clock, title: 'Real-time Updates', desc: 'Track your order' },
            ].map((feature) => (
              <div key={feature.title} className="flex flex-col items-center text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Stores */}
      <section className="py-12">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Popular Stores</h2>
              <p className="text-muted-foreground">Shop from top-rated stores near you</p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/stores">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(stores as Store[])?.map((store) => (
              <Link key={store.id} href={`/stores/${store.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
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
                    <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                      {store.description}
                    </p>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      <span className="font-medium">{store.rating}</span>
                      <span className="text-muted-foreground">• {store.city}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-muted/50">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Featured Products</h2>
              <p className="text-muted-foreground">Fresh picks from our stores</p>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/stores">
                Browse All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {(featuredProducts as (Product & { store: Store })[])?.map((product) => (
              <Link key={product.id} href={`/stores/${product.store_id}?product=${product.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow group h-full">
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
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
            Ready to become a Shopper?
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto text-pretty">
            Earn money on your schedule by helping others with their shopping. 
            Join our community of trusted shoppers today.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/auth/sign-up">
              Start Earning
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
