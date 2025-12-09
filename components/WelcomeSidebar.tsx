"use client"

import { useAuth } from "./SimpleAuthProvider"
import { useEffect, useState } from "react"
import { Field } from "@/types"
import Link from "next/link"
import { Package } from "lucide-react"
import { QuickFieldEdit } from "./QuickFieldEdit"

export function WelcomeSidebar() {
  const { user, isLoading: authLoading } = useAuth()
  const [fields, setFields] = useState<Field[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (user) {
      loadUserFields()
    }
  }, [user])

  const loadUserFields = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/user/fields")
      if (response.ok) {
        const data = await response.json()
        setFields(data)
      }
    } catch (error) {
      console.error("Error loading user fields:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <aside className="w-80 bg-gradient-to-b from-blue-50 to-white border-r border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </aside>
    )
  }

  if (!user || fields.length === 0) {
    return null
  }

  return (
    <aside className="w-80 bg-gradient-to-b from-blue-50 to-white border-r border-gray-200 p-6 overflow-y-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Package className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">
            Twoje pola
          </h2>
        </div>
        <div className="bg-blue-100 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-blue-900 font-semibold">
            🎉 Gratulujemy, zostałeś nowym właścicielem kawałka Dubaju!
          </p>
        </div>
        <p className="text-sm text-gray-600">
          Posiadasz obecnie <span className="font-bold text-blue-600">{fields.length}</span>{" "}
          {fields.length === 1 ? "pole" : "pól"}
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Twoje zakupy
        </h3>
        {fields.map((field) => (
          <QuickFieldEdit
            key={field.id}
            field={field}
            onUpdate={loadUserFields}
          />
        ))}
      </div>

      <Link href="/dashboard">
        <button className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
          Zarządzaj polami
        </button>
      </Link>
    </aside>
  )
}

