import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Star, Shield, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Shopper, Profile } from '@/lib/types'

export const metadata = {
  title: 'Shoppers - Shopa',
  description: 'Find trusted personal shoppers near you',
}

type ShopperWithProfile = Shopper & {
  profile: Profile
}

export default async function ShoppersPage() {
  const supabase = await createClient()

  const { data: shoppers } = await supabase
    .from('shoppers')
    .select('*, profile:profiles(*)')
    .eq('is_available', true)
    .order('rating', { ascending: false })

  return (
    <div className="container px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Our Shoppers</h1>
        <p className="text-muted-foreground">
          Trusted personal shoppers ready to help with your orders
        </p>
      </div>

      {/* Info Banner */}
      <Card className="mb-8 bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-foreground mb-2">
                How Shopper Booking Works
              </h2>
              <p className="text-muted-foreground">
                When you place an order, an available shopper in your area will be 
                automatically assigned. You can also request a specific shopper for 
                your future orders.
              </p>
            </div>
            <Button asChild>
              <Link href="/stores">Start Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Shoppers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {(shoppers as ShopperWithProfile[])?.map((shopper) => (
          <ShopperCard key={shopper.id} shopper={shopper} />
        ))}
      </div>

      {(!shoppers || shoppers.length === 0) && (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">
              No shoppers available at the moment
            </p>
            <p className="text-sm text-muted-foreground">
              Check back later or{' '}
              <Link href="/auth/sign-up" className="text-primary hover:underline">
                become a shopper
              </Link>{' '}
              yourself!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ShopperCard({ shopper }: { shopper: ShopperWithProfile }) {
  const initials = shopper.profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() || '?'

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={shopper.profile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-lg">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground truncate">
                {shopper.profile?.full_name || 'Shopper'}
              </h3>
              {shopper.verified && (
                <Badge variant="secondary" className="gap-1">
                  <Shield className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span className="font-medium">{shopper.rating.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Package className="h-4 w-4" />
                <span>{shopper.total_orders} orders</span>
              </div>
            </div>
          </div>
        </div>

        {shopper.bio && (
          <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
            {shopper.bio}
          </p>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
          <div>
            {shopper.hourly_rate && (
              <p className="text-sm">
                <span className="text-muted-foreground">Rate: </span>
                <span className="font-medium text-foreground">
                  ${shopper.hourly_rate}/hr
                </span>
              </p>
            )}
          </div>
          <Badge
            variant={shopper.is_available ? 'default' : 'secondary'}
            className={shopper.is_available ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            {shopper.is_available ? 'Available' : 'Busy'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
