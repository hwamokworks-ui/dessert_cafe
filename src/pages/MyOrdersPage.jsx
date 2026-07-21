import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/context/AuthContext"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"

function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      navigate("/auth")
      return
    }

    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
        } else {
          setOrders(data)
        }
        setLoading(false)
      })
  }, [authLoading, user, navigate])

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-semibold text-primary">내 주문</h2>
          <Link to="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
            주문 페이지로
          </Link>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">주문 내역이 없습니다</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {orders.map((order) => (
              <li key={order.id}>
                <Card>
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {order.items}
                      </span>
                      <Badge variant={order.status === "완료" ? "default" : "secondary"}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{new Date(order.created_at).toLocaleString()}</span>
                      <span className="font-semibold text-primary">
                        {order.total_price.toLocaleString()}원
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default MyOrdersPage
