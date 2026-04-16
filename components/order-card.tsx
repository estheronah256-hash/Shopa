'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Clock, CheckCircle, XCircle, ShoppingCart, Truck, Package, MapPin, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Order, Store, Shopper, Profile } from '@/lib/types'

type OrderWithDetails = Order & {
  store: Store
  shopper: (Shopper & { profile: Profile }) | null
}

interface OrderCardProps {
  order: OrderWithDetails
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  accepted: {
    label: 'Accepted',
    icon: CheckCircle,
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
  shopping: {
    label: 'Shopping',
    icon: ShoppingCart,
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  },
  delivering: {
    label: 'On the way',
    icon: Truck,
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle,
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
}

export function OrderCard({ order }: OrderCardProps) {
  const status = statusConfig[order.status]
  const StatusIcon = status.icon
  const timeAgo = formatDistanceToNow(new Date(order.created_at), { addSuffix: true })

  const shopperInitials = order.shopper?.profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() || '?'

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Order Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Link
                href={`/stores/${order.store_id}`}
                className="font-semibold text-foreground hover:text-primary transition-colors"
              >
                {order.store?.name || 'Store'}
              </Link>
              <Badge className={status.color}>
                <StatusIcon className="h-3 w-3 mr-1" />
                {status.label}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Package className="h-4 w-4" />
                Order #{order.id.slice(0, 8)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {timeAgo}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {order.delivery_address}
              </span>
            </div>
          </div>

          {/* Shopper Info */}
          {order.shopper && (
            <div className="flex items-center gap-3 px-4 py-2 bg-muted rounded-lg">
              <Avatar className="h-10 w-10">
                <AvatarImage src={order.shopper.profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {shopperInitials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {order.shopper.profile?.full_name || 'Shopper'}
                </p>
                <p className="text-xs text-muted-foreground">Your Shopper</p>
              </div>
            </div>
          )}

          {!order.shopper && order.status === 'pending' && (
            <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg">
              <User className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Finding a shopper...
              </span>
            </div>
          )}

          {/* Total */}
          <div className="text-right">
            <p className="text-lg font-bold text-primary">${order.total.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>

        {/* Progress Bar for Active Orders */}
        {['pending', 'accepted', 'shopping', 'delivering'].includes(order.status) && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              {['pending', 'accepted', 'shopping', 'delivering', 'completed'].map((step, index) => {
                const stepStatuses = ['pending', 'accepted', 'shopping', 'delivering', 'completed']
                const currentIndex = stepStatuses.indexOf(order.status)
                const isCompleted = index < currentIndex
                const isCurrent = step === order.status

                return (
                  <div key={step} className="flex items-center flex-1">
                    <div
                      className={`h-3 w-3 rounded-full ${
                        isCompleted || isCurrent
                          ? 'bg-primary'
                          : 'bg-muted'
                      }`}
                    />
                    {index < 4 && (
                      <div
                        className={`h-0.5 flex-1 ${
                          isCompleted ? 'bg-primary' : 'bg-muted'
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
            <div className="flex justify-between mt-1 text-xs text-muted-foreground">
              <span>Placed</span>
              <span>Accepted</span>
              <span>Shopping</span>
              <span>Delivering</span>
              <span>Done</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
