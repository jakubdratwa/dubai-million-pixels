"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/SimpleAuthProvider"
import { useRouter } from "next/navigation"
import { Field } from "@/types"
import { FieldEditor } from "@/components/FieldEditor"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [fields, setFields] = useState<Field[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedField, setSelectedField] = useState<Field | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    } else if (user) {
      loadUserFields()
    }
  }, [user, authLoading, router])

  const loadUserFields = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/user/fields")
      if (response.ok) {
        const data = await response.json()
        setFields(data)
        if (data.length > 0 && !selectedField) {
          setSelectedField(data[0])
        }
      }
    } catch (error) {
      console.error("Error loading user fields:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Ładowanie...</p>
        </div>
      </div>
    )
  }

  if (fields.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">📍</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
            Nie masz jeszcze żadnych pól
          </h1>
          <p className="text-gray-600 mb-6">
            Wróć do mapy i kup swoje pierwsze pole w Dubaju!
          </p>
          <Link href="/">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Przejdź do mapy
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Panel zarządzania polami
          </h1>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Powrót do mapy
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Field list */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border p-4 sticky top-20">
              <h2 className="font-semibold mb-4 text-gray-900">
                Twoje pola ({fields.length})
              </h2>
              <div className="space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto">
                {fields.map((field) => (
                  <button
                    key={field.id}
                    onClick={() => setSelectedField(field)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      selectedField?.id === field.id
                        ? "bg-blue-50 border-blue-300 shadow-sm"
                        : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <p className="font-medium text-gray-900 truncate">
                      {field.customName || `Pole #${field.id}`}
                    </p>
                    {field.description && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                        {field.description}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Pole #{field.id}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Field editor */}
          <div className="lg:col-span-2">
            {selectedField && (
              <FieldEditor
                key={selectedField.id}
                field={selectedField}
                onUpdate={loadUserFields}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
