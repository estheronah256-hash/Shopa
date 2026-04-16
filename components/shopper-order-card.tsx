'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { 
  MapPin, 
  Phone, 
  Store, 
  Clock, 
  DollarSign, 
  CheckCircle,
  ShoppingCart,
  Truck,
  Loader2,
  MessageSquare
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import type { Order, Store as StoreType, Profile } from '@/lib/types'

type OrderWithDetails = Order & {
  store: StoreType
  customer: Profile
}

interface ShopperOrderCardProps {
  order: OrderWithDetails
  showAccept?: boolean
}

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Accepted', color: 'bg-blue-100 text-blue-800' },
  shopping: { label: 'Shopping', color: 'bg-purple-100 text-purple-800' },
  delivering: { label: 'Delivering', color: 'bg-orange-100 text-orange-800' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
}

const nextStatus: Record<string, string> = {
  accepted: 'shopping',
  shopping: 'delivering',
  delivering: 'completed',
}

const nextStatusLabel: Record<string, string> = {
  accepted: 'Start Shopping',
  shopping: 'Start Delivery',
  delivering: 'Complete Order',
}

export function ShopperOrderCard({ order, showAccept = false }: ShopperOrderCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const timeAgo = formatDistanceToNow(new Date(order.created_at), { addSuffix: true })
  const status = statusConfig[order.status]

  const handleAcceptOrder = async () => {
    setLoading(true)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()

    await supabase
      .from('orders')
      .update({ 
        shopper_id: user?.id, 
        status: 'accepted',
        updated_at: new Date().toISOString()
      })
      .eq('id', order.id)

    router.refresh()
    setLoading(false)
  }

  const handleUpdateStatus = async () => {
    setLoading(true)
    const supabase = createClient()

    const newStatus = nextStatus[order.status]
    
    const updateData: { status: string; updated_at: string } = {
      status: newStatus,
      updated_at: new Date().toISOString()
    }

    await supabase.from('orders').update(updateData).eq('id', order.id)

    // If completing the order, increment shopper's total_orders
    if (newStatus === 'completed') {
      const { data: { user } } = await supabase.auth.getUser()
      
      await supabase.rpc('increment_shopper_orders', { shopper_id: user?.id })
    }

    router.refresh()
    setLoading(false)
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-start gap-6">
          {/* Order Info */}
          <div className="flex-1 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">
                    Order #{order.id.slice(0, 8)}
                  </h3>
                  <Badge className={status.color}>{status.label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {timeAgo}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">
                  ${order.total.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-1 justify-end">
                  <DollarSign className="h-3 w-3" />
                  Earn ${order.delivery_fee.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Store Info */}
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <Store className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">{order.store?.name}</p>
                <p className="text-sm text-muted-foreground">{order.store?.address}</p>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Deliver to:</p>
                  <p className="text-sm text-muted-foreground">{order.delivery_address}</p>
                </div>
              </div>

              {order.customer?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">{order.customer.phone}</p>
                </div>
              )}

              {order.delivery_notes && (
                <div className="flex items-start gap-2">
                  <MessageSquare className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Notes:</p>
                    <p className="text-sm text-muted-foreground">{order.delivery_notes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 lg:w-48">
            {showAccept && order.status === 'pending' && (
              <Button onClick={handleAcceptOrder} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Accept Order
                  </>
                )}
              </Button>
            )}

            {!showAccept && nextStatus[order.status] && (
              <Button onClick={handleUpdateStatus} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    {order.status === 'accepted' && <ShoppingCart className="h-4 w-4 mr-2" />}
                    {order.status === 'shopping' && <Truck className="h-4 w-4 mr-2" />}
                    {order.status === 'delivering' && <CheckCircle className="h-4 w-4 mr-2" />}
                    {nextStatusLabel[order.status]}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
