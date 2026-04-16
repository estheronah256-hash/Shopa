import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { OrderCard } from '@/components/order-card'
import type { Order, Store, Shopper, Profile } from '@/lib/types'

export const metadata = {
  title: 'My Orders - Shopa',
  description: 'View and track your orders',
}

type OrderWithDetails = Order & {
  store: Store
  shopper: (Shopper & { profile: Profile }) | null
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('*, store:stores(*), shopper:shoppers(*, profile:profiles(*))')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  const typedOrders = (orders as OrderWithDetails[]) || []

  // Group orders by status
  const activeOrders = typedOrders.filter(
    (o) => ['pending', 'accepted', 'shopping', 'delivering'].includes(o.status)
  )
  const completedOrders = typedOrders.filter((o) => o.status === 'completed')
  const cancelledOrders = typedOrders.filter((o) => o.status === 'cancelled')

  const stats = [
    { label: 'Active Orders', value: activeOrders.length, icon: Clock, color: 'text-blue-500' },
    { label: 'Completed', value: completedOrders.length, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Total Orders', value: typedOrders.length, icon: Package, color: 'text-primary' },
  ]

  return (
    <div className="container px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your orders</p>
        </div>
        <Button asChild>
          <Link href="/stores">
            <ShoppingBag className="mr-2 h-4 w-4" />
            Shop Now
          </Link>
        </Button>
      </div>

      {params.order === 'success' && (
        <Alert className="mb-6 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Your order has been placed successfully! A shopper will be assigned shortly.
          </AlertDescription>
        </Alert>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Orders */}
      {activeOrders.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Truck className="h-5 w-5 text-primary" />
            Active Orders
          </h2>
          <div className="grid gap-4">
            {activeOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      )}

      {/* Past Orders */}
      {(completedOrders.length > 0 || cancelledOrders.length > 0) && (
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-muted-foreground" />
            Past Orders
          </h2>
          <div className="grid gap-4">
            {[...completedOrders, ...cancelledOrders].map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {typedOrders.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">
              Start shopping to place your first order
            </p>
            <Button asChild>
              <Link href="/stores">
                Browse Stores
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
