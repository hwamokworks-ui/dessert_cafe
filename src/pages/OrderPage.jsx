import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { menu } from "@/data/menu"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import MenuCard from "@/components/MenuCard"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function OrderPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState([]) // { id, quantity }[]
  const [pickupTime, setPickupTime] = useState("")
  const [orderMessage, setOrderMessage] = useState("")
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    if (!user) {
      setIsOwner(false)
      return
    }

    supabase
      .from("profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        setIsOwner(data?.role === "사장")
      })
  }, [user])

  function addToCart(id) {
    setCart((prev) => {
      const existing = prev.find((line) => line.id === id)
      if (existing) {
        return prev.map((line) =>
          line.id === id ? { ...line, quantity: line.quantity + 1 } : line
        )
      }
      return [...prev, { id, quantity: 1 }]
    })
  }

  function changeQuantity(id, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.id === id ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    )
  }

  async function handleSubmit() {
    if (!user) {
      navigate("/auth")
      return
    }
    if (pickupTime.trim() === "") {
      setOrderMessage("픽업 희망 시간을 입력해주세요")
      return
    }

    const items = cart
      .map((line) => {
        const item = menu.find((m) => m.id === line.id)
        return `${item.name} x${line.quantity}`
      })
      .join(", ")

    const { error } = await supabase.from("orders").insert({
      user_id: user.id,
      pickup_time: pickupTime,
      items,
      total_price: totalPrice,
    })

    if (error) {
      setOrderMessage(error.message)
      return
    }

    setOrderMessage("주문이 접수되었습니다")
    setCart([])
    setPickupTime("")
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  const totalCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const totalPrice = cart.reduce((sum, line) => {
    const item = menu.find((m) => m.id === line.id)
    return sum + item.price * line.quantity
  }, 0)

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-primary-foreground/10 bg-primary">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <span className="font-heading text-lg text-primary-foreground">
            핫한 디저트 가게 <span className="font-semibold">오늘의 주문</span>
          </span>
          <div className="flex items-center gap-4">
            <Badge variant="secondary">장바구니 {totalCount}개</Badge>
            <nav className="flex items-center gap-2">
              {user ? (
                <>
                  <span className="text-sm text-primary-foreground/80">{user.email}</span>
                  <Link
                    to="/my"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    )}
                  >
                    내 주문
                  </Link>
                  {isOwner && (
                    <Link
                      to="/admin"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                      )}
                    >
                      관리자 페이지
                    </Link>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={handleLogout}
                  >
                    로그아웃
                  </Button>
                </>
              ) : (
                <Link
                  to="/auth"
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" }),
                    "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  )}
                >
                  로그인
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[1fr_320px] lg:gap-8 lg:px-8">
        <section>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {menu.map((item) => (
              <MenuCard key={item.id} item={item} onAdd={() => addToCart(item.id)} />
            ))}
          </div>
        </section>

        <section>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-lg text-primary">주문서</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {cart.length === 0 ? (
                <p className="text-sm text-muted-foreground">담은 품목: 없음</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {cart.map((line) => {
                    const item = menu.find((m) => m.id === line.id)
                    return (
                      <li key={line.id} className="flex items-center justify-between gap-2">
                        <span className="text-sm">
                          {item.name} x {line.quantity}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => changeQuantity(line.id, -1)}
                          >
                            -
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            onClick={() => changeQuantity(line.id, 1)}
                          >
                            +
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}

              <div className="flex items-center justify-between border-t border-border pt-4 text-base font-semibold">
                <span>합계</span>
                <span className="text-primary">{totalPrice.toLocaleString()}원</span>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="pickup-time">픽업 희망 시간</Label>
                <Input
                  id="pickup-time"
                  type="text"
                  placeholder="예: 오후 3시"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                />
              </div>

              <Button type="button" disabled={cart.length === 0} onClick={handleSubmit}>
                {user ? "주문하기" : "로그인하고 주문하기"}
              </Button>

              {orderMessage && (
                <p className="text-sm text-muted-foreground">{orderMessage}</p>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}

export default OrderPage
