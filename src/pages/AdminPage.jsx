import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/context/AuthContext"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

function AdminPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [checkingRole, setCheckingRole] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [orders, setOrders] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      navigate("/auth")
      return
    }

    supabase
      .from("profiles")
      .select("role")
      .eq("user_id", user.id)
      .single()
      .then(({ data, error }) => {
        if (error || data?.role !== "사장") {
          navigate("/")
          return
        }
        setAuthorized(true)
        setCheckingRole(false)
      })
  }, [authLoading, user, navigate])

  useEffect(() => {
    if (!authorized) return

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
      })
  }, [authorized])

  async function handleComplete(id) {
    const { error } = await supabase.from("orders").update({ status: "완료" }).eq("id", id)

    if (error) {
      setError(error.message)
      return
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === id ? { ...order, status: "완료" } : order))
    )
  }

  async function handleDelete(id) {
    const { error } = await supabase.from("orders").delete().eq("id", id)

    if (error) {
      setError(error.message)
      return
    }

    setOrders((prev) => prev.filter((order) => order.id !== id))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate("/")
  }

  if (authLoading || checkingRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">확인 중...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-semibold text-primary">전체 주문 관리</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Link to="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              주문 페이지로
            </Link>
            <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
              로그아웃
            </Button>
          </div>
        </div>

        {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>주문자</TableHead>
                <TableHead>픽업 시간</TableHead>
                <TableHead>품목</TableHead>
                <TableHead>금액</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>시각</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {order.user_id.slice(0, 8)}
                  </TableCell>
                  <TableCell>{order.pickup_time}</TableCell>
                  <TableCell>{order.items}</TableCell>
                  <TableCell>{order.total_price.toLocaleString()}원</TableCell>
                  <TableCell>
                    <Badge variant={order.status === "완료" ? "default" : "secondary"}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(order.created_at).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={order.status === "완료"}
                        onClick={() => handleComplete(order.id)}
                      >
                        완료
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger
                          render={<Button type="button" variant="destructive" size="sm" />}
                        >
                          삭제
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>주문을 삭제할까요?</AlertDialogTitle>
                            <AlertDialogDescription>
                              삭제하면 되돌릴 수 없습니다.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>취소</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(order.id)}>
                              삭제
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {orders.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">주문 내역이 없습니다</p>
        )}
      </div>
    </div>
  )
}

export default AdminPage
