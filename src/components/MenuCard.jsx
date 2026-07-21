import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

function MenuCard({ item, onAdd }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <CardTitle className="text-lg text-primary">{item.name}</CardTitle>
        <p className="text-sm text-muted-foreground">{item.description}</p>
        <p className="text-base font-semibold text-foreground">
          {item.price.toLocaleString()}원
        </p>
      </CardContent>
      <CardFooter className="border-t-0 bg-transparent px-4">
        <Button type="button" onClick={onAdd} className="w-full">
          담기
        </Button>
      </CardFooter>
    </Card>
  )
}

export default MenuCard
