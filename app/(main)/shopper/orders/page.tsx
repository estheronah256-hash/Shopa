import { createClient } from '@/lib/supabase/server'
import { Package, Clock, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ShopperOrderCard } from '@/components/shopper-order-card'
import type { Order, Store, Profile } from '@/lib/types'

export const metadata = {
  title: 'Available Orders - Shopa',
  description: 'Browse and accept available orders',
}

type OrderWithDetails = Order & {
  store: Store
  customer: Profile
}

export default async function AvailableOrdersPage() {
  const supabase = await createClient()

  const { data: pendingOrders } = await supabase
    .from('orders')
    .select('*, store:stores(*), customer:profiles!orders_customer_id_fkey(*)')
    .eq('status', 'pending')
    .is('shopper_id', null)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Available Orders</h1>
        <p className="text-muted-foreground">
          Browse pending orders and accept ones you can fulfill
        </p>
      </div>

      {pendingOrders && pendingOrders.length > 0 ? (
        <div className="space-y-4">
          {(pendingOrders as OrderWithDetails[]).map((order) => (
            <ShopperOrderCard key={order.id} order={order} showAccept />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              No orders available
            </h2>
            <p className="text-muted-foreground">
              Check back later for new orders to accept
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
