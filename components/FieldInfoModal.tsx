"use client"

import { Field } from "@/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ExternalLink, Edit } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "./ui/button"
import { useAuth } from "./SimpleAuthProvider"

interface FieldInfoModalProps {
  field: Field | null
  isOpen: boolean
  onClose: () => void
}

export function FieldInfoModal({ field, isOpen, onClose }: FieldInfoModalProps) {
  const { user } = useAuth()
  
  if (!field) return null

  const isOwner = user && field.ownerId === user.id

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {field.customName || `Pole #${field.id}`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {field.imageUrl && (
            <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={field.imageUrl}
                alt={field.customName || `Pole #${field.id}`}
                fill
                className="object-cover"
              />
            </div>
          )}

          {field.description && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-1">
                Opis
              </h4>
              <p className="text-gray-900">{field.description}</p>
            </div>
          )}

          {field.websiteLink && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-1">
                Strona internetowa
              </h4>
              <a
                href={field.websiteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
              >
                {field.websiteLink}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          {!field.customName && !field.description && !field.websiteLink && !field.imageUrl && (
            <div className="text-center text-gray-500 py-8">
              {isOwner ? (
                <div>
                  <p className="mb-4">Nie dodałeś jeszcze żadnych informacji do tego pola</p>
                  <Link href="/dashboard" onClick={onClose}>
                    <Button>
                      <Edit className="h-4 w-4 mr-2" />
                      Przejdź do edycji
                    </Button>
                  </Link>
                </div>
              ) : (
                "Właściciel nie dodał jeszcze żadnych informacji do tego pola"
              )}
            </div>
          )}

          {isOwner && (field.customName || field.description || field.websiteLink || field.imageUrl) && (
            <div className="pt-4 border-t">
              <Link href="/dashboard" onClick={onClose}>
                <Button className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  Edytuj to pole
                </Button>
              </Link>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

