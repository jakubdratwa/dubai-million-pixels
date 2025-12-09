"use client"

import { useState } from "react"
import { Field } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import { Loader2, ChevronDown, ChevronUp } from "lucide-react"

interface QuickFieldEditProps {
  field: Field
  onUpdate: () => void
}

export function QuickFieldEdit({ field, onUpdate }: QuickFieldEditProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState({
    customName: field.customName || "",
    websiteLink: field.websiteLink || "",
    description: field.description || "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(`/api/fields/${field.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || "Nie udało się zaktualizować")
        return
      }

      toast.success("✅ Zapisano!")
      onUpdate()
      setIsExpanded(false)
    } catch (error) {
      toast.error("Błąd podczas aktualizacji")
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fetch(`/api/fields/${field.id}/upload-image`, {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || "Nie udało się przesłać obrazka")
        return
      }

      toast.success("✅ Obrazek przesłany! Przeładowuję mapę...", { duration: 2000 })
      
      // Wait a bit for the toast, then reload
      setTimeout(() => {
        window.location.href = "/"
      }, 1500)
    } catch (error) {
      toast.error("Błąd podczas przesyłania obrazka")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="text-left flex-1">
          <p className="font-semibold text-gray-900">
            {field.customName || `Pole #${field.id}`}
          </p>
          {field.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-1">
              {field.description}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">Pole #{field.id}</p>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 text-gray-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="p-4 border-t bg-gray-50">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor={`name-${field.id}`} className="text-xs">
                Nazwa
              </Label>
              <Input
                id={`name-${field.id}`}
                value={formData.customName}
                onChange={(e) =>
                  setFormData({ ...formData, customName: e.target.value })
                }
                placeholder="Moja nazwa"
                className="text-sm"
              />
            </div>

            <div>
              <Label htmlFor={`link-${field.id}`} className="text-xs">
                Link
              </Label>
              <Input
                id={`link-${field.id}`}
                type="url"
                value={formData.websiteLink}
                onChange={(e) =>
                  setFormData({ ...formData, websiteLink: e.target.value })
                }
                placeholder="https://example.com"
                className="text-sm"
              />
            </div>

            <div>
              <Label htmlFor={`desc-${field.id}`} className="text-xs">
                Opis (max 100)
              </Label>
              <Input
                id={`desc-${field.id}`}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Krótki opis..."
                maxLength={100}
                className="text-sm"
              />
            </div>

            <div>
              <Label htmlFor={`img-${field.id}`} className="text-xs">
                Obrazek
              </Label>
              <Input
                id={`img-${field.id}`}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUploading}
                className="text-sm cursor-pointer"
              />
              {isUploading && (
                <p className="text-xs text-blue-600 mt-1">
                  <Loader2 className="h-3 w-3 inline animate-spin mr-1" />
                  Przesyłanie...
                </p>
              )}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full" size="sm">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                  Zapisywanie...
                </>
              ) : (
                "Zapisz"
              )}
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}

