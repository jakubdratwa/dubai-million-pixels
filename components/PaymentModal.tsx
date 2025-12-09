"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"
import { Loader2 } from "lucide-react"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  selectedFields: number[]
  onSuccess: () => void
}

export function PaymentModal({
  isOpen,
  onClose,
  selectedFields,
  onSuccess,
}: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false)

  const totalAmount = selectedFields.length * 100 // $100 per field

  const handlePayment = async () => {
    setIsProcessing(true)

    try {
      // TODO: Integrate with Stripe in production
      // For now, simulate payment
      const response = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fieldIds: selectedFields }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || "Wystąpił błąd podczas płatności")
        return
      }

      toast.success("Płatność przebiegła pomyślnie!")
      onSuccess()
    } catch (error) {
      toast.error("Wystąpił błąd podczas płatności")
      console.error(error)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Potwierdź zakup</DialogTitle>
          <DialogDescription>
            Dokonujesz zakupu pól na mapie Dubaju
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Liczba pól:</span>
              <span className="font-semibold">{selectedFields.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Cena za pole:</span>
              <span className="font-semibold">$100.00</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between text-lg">
                <span className="font-semibold">Suma:</span>
                <span className="font-bold text-blue-600">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 To jest symulacja płatności. W przyszłości zostanie
              zintegrowana z rzeczywistym systemem płatności (Stripe).
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Anuluj
          </Button>
          <Button onClick={handlePayment} disabled={isProcessing}>
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Przetwarzanie...
              </>
            ) : (
              "Symuluj płatność"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

