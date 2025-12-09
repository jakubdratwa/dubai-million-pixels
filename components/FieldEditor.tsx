"use client"

import { useState } from "react"
import { Field } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import { Loader2, Upload } from "lucide-react"
import Image from "next/image"

interface FieldEditorProps {
  field: Field
  onUpdate: () => void
}

export function FieldEditor({ field, onUpdate }: FieldEditorProps) {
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
        toast.error(data.error || "Nie udało się zaktualizować pola")
        return
      }

      toast.success("Pole zostało zaktualizowane")
      onUpdate()
    } catch (error) {
      toast.error("Wystąpił błąd podczas aktualizacji")
      console.error(error)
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

      toast.success("✅ Obrazek przesłany! Wracam do mapy...", { duration: 2000 })
      
      // Redirect to map after upload
      setTimeout(() => {
        window.location.href = "/"
      }, 1500)
    } catch (error) {
      toast.error("Wystąpił błąd podczas przesyłania obrazka")
      console.error(error)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold mb-4">
        Edytuj pole #{field.id}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="customName">Nazwa pola (opcjonalnie)</Label>
          <Input
            id="customName"
            value={formData.customName}
            onChange={(e) =>
              setFormData({ ...formData, customName: e.target.value })
            }
            placeholder="Moja nazwa"
            maxLength={100}
          />
        </div>

        <div>
          <Label htmlFor="websiteLink">Link do strony (opcjonalnie)</Label>
          <Input
            id="websiteLink"
            type="url"
            value={formData.websiteLink}
            onChange={(e) =>
              setFormData({ ...formData, websiteLink: e.target.value })
            }
            placeholder="https://example.com"
          />
        </div>

        <div>
          <Label htmlFor="description">
            Opis (opcjonalnie, max 100 znaków)
          </Label>
          <Input
            id="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="Krótki opis..."
            maxLength={100}
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.description.length}/100 znaków
          </p>
        </div>

        <div>
          <Label htmlFor="image">Obrazek tła (opcjonalnie)</Label>
          {field.imageUrl && (
            <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden mb-2">
              <Image
                src={field.imageUrl}
                alt="Field image"
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="cursor-pointer"
            />
            {isUploading && (
              <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            JPG, PNG lub WebP, max 5MB
          </p>
        </div>

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Zapisywanie...
            </>
          ) : (
            "Zapisz zmiany"
          )}
        </Button>
      </form>
    </div>
  )
}

