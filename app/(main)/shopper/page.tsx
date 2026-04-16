import { createClient } from '@/lib/supabase/server'
import { Package, DollarSign, Star, Clock, CheckCircle, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ShopperAvailabilityToggle } from '@/components/shopper-availability-toggle'
import { ShopperOrderCard } from '@/components/shopper-order-card'
import type { Order, Store, Profile, Shopper } from '@/lib/types'

export const metadata = {
  title: 'Shopper Dashboard - Shopa',
  description: 'Manage your shopper account',
}

type OrderWithDetails = Order & {
  store: Store
  customer: Profile
}

export default async function ShopperDashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: shopper } = await supabase
    .from('shoppers')
    .select('*')
    .eq('id', user?.id)
    .single()

  const { data: activeOrders } = await supabase
    .from('orders')
    .select('*, store:stores(*), customer:profiles!orders_customer_id_fkey(*)')
    .eq('shopper_id', user?.id)
    .in('status', ['accepted', 'shopping', 'delivering'])
    .order('created_at', { ascending: false })

  const { data: completedOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('shopper_id', user?.id)
    .eq('status', 'completed')

  const totalEarnings = (completedOrders || []).reduce(
    (sum, order) => sum + (order.delivery_fee || 5),
    0
  )

  const stats = [
    {
      label: 'Total Earnings',
      value: `$${totalEarnings.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-500',
    },
    {
      label: 'Completed Orders',
      value: shopper?.total_orders || 0,
      icon: CheckCircle,
      color: 'text-blue-500',
    },
    {
      label: 'Rating',
      value: shopper?.rating?.toFixed(1) || '5.0',
      icon: Star,
      color: 'text-yellow-500',
    },
    {
      label: 'Active Orders',
      value: activeOrders?.length || 0,
      icon: Package,
      color: 'text-primary',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, Shopper!</p>
        </div>
        <ShopperAvailabilityToggle 
          shopperId={user?.id || ''} 
          initialAvailable={shopper?.is_available || false} 
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Orders */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Active Orders
        </h2>
        {activeOrders && activeOrders.length > 0 ? (
          <div className="space-y-4">
            {(activeOrders as OrderWithDetails[]).map((order) => (
              <ShopperOrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No active orders</p>
              <p className="text-sm text-muted-foreground mt-1">
                Check available orders to pick up new ones
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
